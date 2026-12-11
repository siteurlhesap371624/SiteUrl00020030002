import { create } from 'zustand'
import { STORAGE_KEYS } from '@/lib/config'
import { authApi, onTermsRequired, onUnauthorized, type AuthUser, type LegalState } from '@/lib/api'
import { safeJsonParse } from '@/lib/utils'
import { useForumStore } from '@/lib/store/forum'

interface AuthState {
  user: AuthUser | null
  token: string | null
  isPremium: boolean
  isHydrated: boolean
  isLoading: boolean
  legal: LegalState | null

  hydrate: () => void
  setSession: (token: string, user: AuthUser, isPremium?: boolean, legal?: LegalState | null) => void
  setLegal: (legal: LegalState | null) => void
  refresh: (retried?: boolean) => Promise<void>
  logout: () => Promise<void>
}

function persist(token: string | null, user: AuthUser | null) {
  try {
    if (token) localStorage.setItem(STORAGE_KEYS.token, token)
    else localStorage.removeItem(STORAGE_KEYS.token)

    if (user) localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user))
    else localStorage.removeItem(STORAGE_KEYS.user)
  } catch {
    return
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isPremium: false,
  isHydrated: false,
  isLoading: false,
  legal: null,

  hydrate: () => {
    if (get().isHydrated) return
    try {
      const token = localStorage.getItem(STORAGE_KEYS.token)
      const userJson = localStorage.getItem(STORAGE_KEYS.user)
      const user = safeJsonParse<AuthUser | null>(userJson, null)
      set({ token, user, isHydrated: true })
      if (token) {
        void get().refresh()
      }
    } catch {
      set({ isHydrated: true })
    }
  },

  setSession: (token, user, isPremium = false, legal = null) => {
    persist(token, user)
    set({ token, user, isPremium, legal })
    void get().refresh()
  },

  setLegal: (legal) => set({ legal }),

  refresh: async (retried = false) => {
    const requestToken = get().token
    set({ isLoading: true })
    try {
      const res = await authApi.verifySession()
      if (get().token !== requestToken) return
      if (!res.valid) {
        // Multi-tab renewal race: another tab may have renewed the session
        // (the server blacklists the predecessor token) and stored a fresh
        // token while this tab's verify was in flight. Adopt that token
        // instead of clobbering storage with a logout.
        let stored: string | null = null
        try {
          stored = localStorage.getItem(STORAGE_KEYS.token)
        } catch {
          stored = null
        }
        if (!retried && stored && stored !== requestToken) {
          set({ token: stored })
          await get().refresh(true)
          return
        }
        persist(null, null)
        set({ token: null, user: null, isPremium: false, legal: null })
        useForumStore.getState().reset()
      } else if (res.user) {
        const merged = { ...(get().user ?? {}), ...res.user } as AuthUser
        const token = res.token ?? get().token
        persist(token, merged)
        set({ token, user: merged, isPremium: !!res.isPremium, legal: res.legal ?? get().legal })
      }
    } catch {
      return
    } finally {
      set({ isLoading: false })
    }
  },

  logout: async () => {
    await authApi.logout()
    persist(null, null)
    set({ token: null, user: null, isPremium: false, legal: null })
    useForumStore.getState().reset()
    const { useChatStore } = await import('@/lib/store/chat')
    useChatStore.getState().resetSession()
  },
}))

onTermsRequired(() => {
  void useAuthStore.getState().refresh()
})

onUnauthorized(() => {
  persist(null, null)
  useAuthStore.setState({ token: null, user: null, isPremium: false, legal: null, isHydrated: true })
  useForumStore.getState().reset()
  void import('@/lib/store/chat').then(({ useChatStore }) => useChatStore.getState().resetSession())
})

// Mirror login/logout/renewal across tabs: the storage event fires only in
// OTHER tabs, so adopting the new token here keeps every tab on the same
// session instead of one tab clobbering storage with a stale-token logout.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEYS.token) return
    const state = useAuthStore.getState()
    if (event.newValue === state.token) return
    if (!event.newValue) {
      useAuthStore.setState({ token: null, user: null, isPremium: false, legal: null, isHydrated: true })
      useForumStore.getState().reset()
      void import('@/lib/store/chat').then(({ useChatStore }) => useChatStore.getState().resetSession())
      return
    }
    useAuthStore.setState({ token: event.newValue })
    void state.refresh()
  })
}
