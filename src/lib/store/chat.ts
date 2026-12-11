import { create } from 'zustand'
import {
  ApiError,
  userFacingErrorMessage,
  chatApi,
  quotaApi,
  streamRequest,
  workspaceApi,
  type AgentArtifact,
  type AgentFile,
  type AgentSource,
  type AgentStep,
  type AttachmentRef,
  type ChatMessage,
  type ChatSummary,
  type QuotaStatus,
  type WireAttachment,
  type WorkspaceListing,
} from '@/lib/api'
import { MODELS, STORAGE_KEYS, type ChatMode, type ModelId } from '@/lib/config'
import type { PreparedAttachment } from '@/lib/attachments'

export interface LimitHit {
  kind: string
  message: string
  resetsAt: string | null
  quota: QuotaStatus | null
}
import { safeJsonParse } from '@/lib/utils'
import { clearGateToken, readGateToken } from '@/lib/guestGate'
import { useAuthStore } from './auth'

interface GuestChat {
  id: string
  title: string
  messages: ChatMessage[]
  updated_at: string
}

interface ChatState {
  chats: ChatSummary[]
  activeChatId: number | 'new' | null
  messages: ChatMessage[]
  isLoadingChats: boolean
  isLoadingMessages: boolean
  isSending: boolean
  model: ModelId
  modelByChat: Record<string, ModelId>
  mode: ChatMode
  agentMode: boolean
  streamingId: string | null
  workspace: WorkspaceListing | null
  quota: QuotaStatus | null
  limitHit: LimitHit | null

  guestChats: GuestChat[]
  guestActiveId: string | null
  guestQuota: import('@/lib/api').GuestQuotaStatus | null
  guestGateReady: boolean

  hydrate: () => void
  setGuestGateReady: (ready: boolean) => void
  setModel: (model: ModelId) => void
  setMode: (mode: ChatMode) => void
  setAgentMode: (on: boolean) => void
  stopGeneration: () => void

  fetchQuota: () => Promise<void>
  clearLimitHit: () => void
  loadWorkspace: (chatId: number | 'new' | null) => Promise<void>
  loadChats: () => Promise<void>
  selectChat: (id: number | 'new') => Promise<void>
  createNew: () => void
  removeChat: (id: number) => Promise<void>
  renameChat: (id: number, title: string) => Promise<void>
  sendMessage: (
    text: string,
    attachments?: PreparedAttachment[],
  ) => Promise<{ ok: boolean; error?: string; keptPartial?: boolean }>

  selectGuestChat: (id: string) => void
  createGuestChat: () => void
  removeGuestChat: (id: string) => void
  resetGuestQuota: () => void
  resetSession: () => void
}

function persistGuest(chats: GuestChat[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.guestChats, JSON.stringify(chats))
  } catch {
    return
  }
}

function persistModelPrefs(model: ModelId, mode: ChatMode) {
  try {
    localStorage.setItem(STORAGE_KEYS.selectedModel, model)
    localStorage.setItem(STORAGE_KEYS.selectedMode, mode)
  } catch {
    return
  }
}

const DEFAULT_MODEL: ModelId = MODELS[0].id
const DEFAULT_MODE: ChatMode = 'fast'

let abortController: AbortController | null = null
let selectChatSeq = 0

const TOOL_LABELS: Record<string, string> = {
  web_arama: 'İnternette arıyor',
  derin_arastirma: 'Derinlemesine araştırıyor',
  sayfa_oku: 'Sayfayı okuyor',
  dosya_yaz: 'Dosya yazıyor',
  dosya_oku: 'Dosyayı okuyor',
  dosya_listele: 'Klasörü listeliyor',
  dosya_sil: 'Dosyayı siliyor',
  tablo_olustur: 'Tablo hazırlıyor',
}

function toolLabel(name: string): string {
  return TOOL_LABELS[name] ?? name.replace(/_/g, ' ')
}

type SetState = (fn: (s: ChatState) => Partial<ChatState>) => void

function createPatcher(set: SetState, get: () => ChatState, targetClientKey: string) {
  let contentBuffer = ''
  let reasoningBuffer = ''
  let scheduled = false
  const fileBuffers = new Map<string, string>()

  // Patch ONLY the placeholder created for this request. If the user has
  // switched chats, the target is absent from the visible list and updates
  // become no-ops instead of corrupting another chat's last bubble.
  const applyToLast = (mutate: (msg: ChatMessage) => ChatMessage) => {
    set((s) => {
      const idx = s.messages.findIndex((m) => m.clientKey === targetClientKey)
      if (idx < 0) return { messages: s.messages }
      const messages = s.messages.slice()
      messages[idx] = mutate(messages[idx])
      return { messages }
    })
  }

  const flush = () => {
    scheduled = false
    if (!contentBuffer && !reasoningBuffer && fileBuffers.size === 0) return
    const c = contentBuffer
    const r = reasoningBuffer
    const pendingFiles = new Map(fileBuffers)
    contentBuffer = ''
    reasoningBuffer = ''
    fileBuffers.clear()
    applyToLast((m) => {
      const files =
        pendingFiles.size > 0 && m.files
          ? m.files.map((f) => {
              const extra = pendingFiles.get(f.id)
              return extra ? { ...f, content: f.content + extra } : f
            })
          : m.files
      return {
        ...m,
        content: c ? m.content + c : m.content,
        reasoning: r ? (m.reasoning ?? '') + r : m.reasoning,
        files,
      }
    })
  }

  const schedule = () => {
    if (scheduled) return
    scheduled = true
    setTimeout(flush, 45)
  }

  const patch = (partial: Partial<ChatMessage>) => {
    flush()
    applyToLast((m) => ({ ...m, ...partial }))
  }

  patch.appendContent = (text: string) => {
    if (!text) return
    contentBuffer += text
    schedule()
  }

  patch.appendReasoning = (text: string) => {
    if (!text) return
    reasoningBuffer += text
    schedule()
  }

  patch.upsertStep = (step: AgentStep) => {
    flush()
    applyToLast((m) => {
      const steps = (m.steps ?? []).slice()
      const idx = steps.findIndex((s) => s.id === step.id)
      if (idx >= 0) steps[idx] = { ...steps[idx], ...step }
      else steps.push(step)
      return { ...m, steps }
    })
  }

  patch.addSource = (source: AgentSource) => {
    if (!source?.url) return
    flush()
    applyToLast((m) => {
      const sources = m.sources ?? []
      if (sources.some((s) => s.url === source.url)) return m
      return { ...m, sources: [...sources, source] }
    })
  }

  patch.addArtifact = (artifact: AgentArtifact) => {
    if (!artifact?.path) return
    flush()
    applyToLast((m) => {
      const artifacts = (m.artifacts ?? []).filter((a) => a.path !== artifact.path)
      return { ...m, artifacts: [...artifacts, artifact] }
    })
  }

  patch.startFile = (file: AgentFile) => {
    flush()
    applyToLast((m) => {
      const files = (m.files ?? []).filter((f) => f.id !== file.id)
      return { ...m, files: [...files, file] }
    })
  }

  patch.appendFile = (id: string, text: string) => {
    if (!text) return
    fileBuffers.set(id, (fileBuffers.get(id) ?? '') + text)
    schedule()
  }

  patch.finishFile = (id: string, patchData: Partial<AgentFile>) => {
    flush()
    applyToLast((m) => {
      const files = (m.files ?? []).map((f) => (f.id === id ? { ...f, ...patchData } : f))
      return { ...m, files }
    })
  }

  patch.finish = (final: Partial<ChatMessage> & { content?: string }) => {
    flush()
    void get
    applyToLast((m) => ({
      ...m,
      ...final,
      content: final.content !== undefined ? final.content : m.content,
      streaming: false,
    }))
  }

  return patch
}

export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  activeChatId: null,
  messages: [],
  isLoadingChats: false,
  isLoadingMessages: false,
  isSending: false,
  model: DEFAULT_MODEL,
  modelByChat: {},
  mode: DEFAULT_MODE,
  agentMode: false,
  streamingId: null,
  workspace: null,
  quota: null,
  limitHit: null,

  guestChats: [],
  guestActiveId: null,
  guestQuota: null,
  guestGateReady: false,

  hydrate: () => {
    try {
      // Cold start always opens on the default model. The last pick is only
      // remembered per-chat while the app stays open (modelByChat, in-memory).
      const storedMode = (localStorage.getItem(STORAGE_KEYS.selectedMode) as ChatMode | null) ?? DEFAULT_MODE
      const guestChats = safeJsonParse<GuestChat[]>(localStorage.getItem(STORAGE_KEYS.guestChats), [])
      set({
        model: DEFAULT_MODEL,
        mode: storedMode,
        guestChats,
        guestGateReady: readGateToken() !== null,
      })
    } catch {
      return
    }
  },

  setGuestGateReady: (ready) => set({ guestGateReady: ready }),

  setModel: (model) => {
    persistModelPrefs(model, get().mode)
    const key = get().activeChatId === null ? 'new' : String(get().activeChatId)
    set({
      model,
      agentMode: model === 'deepseek' ? get().agentMode : false,
      modelByChat: { ...get().modelByChat, [key]: model },
    })
  },

  fetchQuota: async () => {
    if (!useAuthStore.getState().token) return
    try {
      const quota = await quotaApi.get()
      set({ quota })
    } catch {
      return
    }
  },

  clearLimitHit: () => set({ limitHit: null }),
  setMode: (mode) => {
    persistModelPrefs(get().model, mode)
    set({ mode })
  },

  loadWorkspace: async (chatId) => {
    if (typeof chatId !== 'number' || !useAuthStore.getState().token) {
      set({ workspace: null })
      return
    }
    try {
      const listing = await workspaceApi.list(chatId)
      if (get().activeChatId !== chatId) return
      set({ workspace: listing.count > 0 ? listing : null })
    } catch {
      set({ workspace: null })
    }
  },

  loadChats: async () => {
    if (!useAuthStore.getState().token) return
    set({ isLoadingChats: true })
    try {
      const chats = await chatApi.list()
      set({ chats })
      void get().fetchQuota()
    } catch {
      return
    } finally {
      set({ isLoadingChats: false })
    }
  },

  selectChat: async (id) => {
    const seq = ++selectChatSeq
    if (id === 'new') {
      // A new chat inherits the model picked in this session (no forced reset).
      set({ activeChatId: 'new', messages: [], workspace: null, agentMode: false })
      return
    }
    set({ activeChatId: id, isLoadingMessages: true, messages: [], workspace: null })
    try {
      const messages = await chatApi.messages(id)
      if (seq !== selectChatSeq || get().activeChatId !== id) return
      set({ messages })
      // Restore this chat's remembered model (session memory first, then the
      // model recorded on its messages); other chats keep their own pick.
      let remembered = get().modelByChat[String(id)]
      if (!remembered) {
        for (let i = messages.length - 1; i >= 0; i--) {
          const mm = messages[i].model
          if (mm) {
            remembered = mm === 'yedikule' ? 'yedikule' : 'deepseek'
            break
          }
        }
      }
      if (remembered && remembered !== get().model) get().setModel(remembered)
    } catch {
      if (seq === selectChatSeq && get().activeChatId === id) set({ messages: [] })
    } finally {
      if (seq === selectChatSeq && get().activeChatId === id) set({ isLoadingMessages: false })
    }
    if (seq !== selectChatSeq || get().activeChatId !== id) return
    await get().loadWorkspace(id)
  },

  createNew: () => {
    selectChatSeq++
    // Keep the in-session model selection for the new chat (cold-start reset
    // to the default happens only on a fresh app load, in hydrate()).
    set({ activeChatId: 'new', messages: [], workspace: null, agentMode: false })
  },

  removeChat: async (id) => {
    await chatApi.remove(id)
    set((s) => ({
      chats: s.chats.filter((c) => c.id !== id),
      activeChatId: s.activeChatId === id ? null : s.activeChatId,
      messages: s.activeChatId === id ? [] : s.messages,
      workspace: s.activeChatId === id ? null : s.workspace,
    }))
  },

  renameChat: async (id, title) => {
    await chatApi.rename(id, title)
    set((s) => ({
      chats: s.chats.map((c) => (c.id === id ? { ...c, title } : c)),
    }))
  },

  sendMessage: async (text, preparedAttachments = []) => {
    const trimmed = text.trim()
    if (!trimmed && preparedAttachments.length === 0) return { ok: false, error: 'Mesaj boş olamaz' }
    if (get().isSending) return { ok: false, error: 'Önceki mesaj tamamlanmadı' }

    const token = useAuthStore.getState().token
    const { model, mode } = get()
    const now = new Date().toISOString()
    const optimisticAttachments: AttachmentRef[] = preparedAttachments.map((a, i) => ({
      id: -(i + 1),
      kind: a.kind,
      name: a.name,
      mime: a.mime,
      sizeBytes: a.sizeBytes,
      expired: false,
      previewUrl: a.kind === 'image' ? a.dataUrl : undefined,
    }))
    const wireAttachments: WireAttachment[] = preparedAttachments.map((a) =>
      a.kind === 'image'
        ? { kind: 'image', name: a.name, mime: a.mime, dataUrl: a.dataUrl }
        : { kind: 'document', name: a.name, mime: a.mime, text: a.text },
    )

    if (!token) {
      const gateToken = readGateToken()
      if (!gateToken) {
        set({ guestGateReady: false })
        return { ok: false, error: 'Devam etmek için güvenlik doğrulamasını tamamlayın.' }
      }
      let activeId = get().guestActiveId
      const guestChats = [...get().guestChats]
      if (!activeId) {
        const newChat: GuestChat = {
          id: `g_${Date.now()}`,
          title: trimmed.slice(0, 40),
          messages: [],
          updated_at: now,
        }
        guestChats.unshift(newChat)
        activeId = newChat.id
        set({ guestActiveId: activeId })
      }
      const chat = guestChats.find((c) => c.id === activeId)!
      const history = chat.messages.map((m) => ({ role: m.role, content: m.content }))
      chat.messages.push({
        role: 'user',
        content: trimmed,
        created_at: now,
        attachments: optimisticAttachments.length > 0 ? optimisticAttachments : undefined,
      })
      chat.updated_at = now
      set({ guestChats, messages: [...chat.messages], isSending: true })

      try {
        const res = await chatApi.guest(
          {
            message:
              trimmed ||
              (preparedAttachments.some((a) => a.kind === 'image')
                ? 'Bu görseli inceleyip açıklayabilir misin?'
                : 'Ekli belgeyi inceleyip açıklayabilir misin?'),
            model,
            mode,
            history,
            ...(wireAttachments.length > 0 ? { attachments: wireAttachments } : {}),
          },
          gateToken,
        )
        chat.messages.push({
          role: 'assistant',
          content: res.response,
          created_at: new Date().toISOString(),
          usage: res.usage ?? null,
          reasoning: res.reasoning ?? '',
          model,
        })
        persistGuest(guestChats)
        set({
          guestChats: [...guestChats],
          messages: [...chat.messages],
          guestQuota: res.guestQuota ?? get().guestQuota,
        })
        return { ok: true }
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          clearGateToken()
          chat.messages.pop()
          set({ guestChats: [...guestChats], messages: [...chat.messages], guestGateReady: false })
          return { ok: false, error: 'Devam etmek için güvenlik doğrulamasını yeniden tamamlayın.' }
        }
        if (
          err instanceof ApiError &&
          err.data &&
          typeof err.data === 'object' &&
          ((err.data as { code?: string }).code === 'GUEST_ATTACHMENT_QUOTA_REACHED' ||
            (err.data as { code?: string }).code === 'GUEST_QUOTA_REACHED')
        ) {
          chat.messages.pop()
          persistGuest(guestChats)
          const payload = err.data as { message?: string; guestQuota?: import('@/lib/api').GuestQuotaStatus | null }
          set({
            guestChats: [...guestChats],
            messages: [...chat.messages],
            guestQuota: payload.guestQuota ?? get().guestQuota,
          })
          return {
            ok: false,
            error:
              typeof payload.message === 'string' && payload.message.length > 0
                ? payload.message
                : 'Misafir token hakkınız doldu. Daha fazla hak için ücretsiz hesap oluşturun.',
          }
        }
        const errorMsg = err instanceof Error ? err.message : 'Yanıt alınamadı'
        chat.messages.push({
          role: 'assistant',
          content: `Yanıt alınamadı: ${errorMsg}. Lütfen tekrar deneyin.`,
          created_at: new Date().toISOString(),
        })
        set({ guestChats: [...guestChats], messages: [...chat.messages] })
        // The exchange (user message + error bubble) is already recorded in
        // guest history; restoring the draft would duplicate the question.
        return { ok: false, error: errorMsg, keptPartial: true }
      } finally {
        set({ isSending: false })
      }
    }

    const activeChatId = get().activeChatId === 'new' || !get().activeChatId ? 'new' : get().activeChatId
    const useAgent = get().agentMode && model === 'deepseek'
    const streamKey = `stream-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
    const userKey = `${streamKey}:user`
    const assistantKey = `${streamKey}:assistant`
    const optimisticUser: ChatMessage = {
      role: 'user',
      content: trimmed,
      clientKey: userKey,
      created_at: now,
      attachments: optimisticAttachments.length > 0 ? optimisticAttachments : undefined,
    }
    const placeholder: ChatMessage = {
      role: 'assistant',
      content: '',
      clientKey: assistantKey,
      created_at: new Date().toISOString(),
      model,
      streaming: true,
      reasoning: '',
      sources: [],
      artifacts: [],
      files: [],
      steps: [],
      agentMode: useAgent ? 'agent' : null,
    }

    const controller = new AbortController()
    abortController = controller
    set((s) => ({
      messages: [...s.messages, optimisticUser, placeholder],
      isSending: true,
      streamingId: streamKey,
    }))

    const patch = createPatcher(set, get, assistantKey)
    const clearSendingIfCurrent = () =>
      set((s) => (s.streamingId === streamKey ? { isSending: false, streamingId: null } : {}))
    let resolvedChatId: number | null = typeof activeChatId === 'number' ? activeChatId : null
    let sawTitle: string | null = null
    let failed: string | null = null
    let quotaPayload: { code?: string; kind?: string; message?: string; resetsAt?: string | null; quota?: QuotaStatus | null } | null = null
    let sawArtifact = false
    let terminated = false

    try {
      await streamRequest(
        useAgent ? '/agent/run' : '/chat/stream',
        {
          chatId: activeChatId,
          message: trimmed,
          model,
          mode,
          ...(wireAttachments.length > 0 ? { attachments: wireAttachments } : {}),
        },
        {
          onEvent: (event, data) => {
            switch (event) {
              case 'start':
                if (data?.chatId) resolvedChatId = data.chatId
                if (data?.quotaStatus) set({ quota: data.quotaStatus })
                else if (data?.quota && typeof data.quota === 'object' && 'limits' in data.quota) set({ quota: data.quota })
                patch({ agentMode: data?.mode ?? (useAgent ? 'agent' : null) })
                break
              case 'reasoning':
                patch.appendReasoning(String(data?.text ?? ''))
                break
              case 'delta':
              case 'content':
                patch.appendContent(String(data?.text ?? ''))
                break
              case 'step':
                break
              case 'tool_start':
                patch.upsertStep({
                  id: String(data?.id ?? Math.random()),
                  name: String(data?.name ?? 'arac'),
                  label: toolLabel(String(data?.name ?? '')),
                  status: 'running',
                })
                break
              case 'tool_end':
                patch.upsertStep({
                  id: String(data?.id ?? ''),
                  name: String(data?.name ?? ''),
                  label: toolLabel(String(data?.name ?? '')),
                  status: data?.ok ? 'done' : 'error',
                  summary: data?.summary ? String(data.summary).slice(0, 160) : undefined,
                  durationMs: data?.durationMs,
                })
                break
              case 'source':
                patch.addSource(data)
                break
              case 'artifact':
                sawArtifact = true
                patch.addArtifact(data)
                break
              case 'file_start':
                patch.startFile({
                  id: String(data?.id ?? Math.random()),
                  path: String(data?.path ?? 'dosya'),
                  content: '',
                  status: 'writing',
                  mode: data?.mode === 'append' ? 'append' : 'write',
                })
                break
              case 'file_delta':
                patch.appendFile(String(data?.id ?? ''), String(data?.text ?? ''))
                break
              case 'file_end':
                patch.finishFile(String(data?.id ?? ''), {
                  status: data?.ok ? 'done' : 'error',
                  size: typeof data?.size === 'number' ? data.size : undefined,
                  error: data?.error ? String(data.error) : null,
                })
                break
              case 'notice':
                break
              case 'done':
                terminated = true
                if (data?.chatId) resolvedChatId = data.chatId
                if (data?.quota && typeof data.quota === 'object' && 'limits' in data.quota) set({ quota: data.quota })
                if (data?.newTitle) sawTitle = data.newTitle
                patch.finish({
                  content: typeof data?.text === 'string' && data.text.length > 0 ? data.text : undefined,
                  usage: data?.usage ?? null,
                  id: data?.messageId ?? undefined,
                  stopReason: data?.stopReason,
                  elapsedMs: data?.elapsedMs,
                })
                break
              case 'error':
                terminated = true
                failed = userFacingErrorMessage(500, { error: String(data?.error ?? '') })
                break
              default:
                break
            }
          },
        },
        controller.signal,
      )
    } catch (err) {
      const rawMsg = err instanceof Error ? err.message : 'Mesaj gönderilemedi'
      if (err instanceof ApiError && err.data && typeof err.data === 'object') {
        const d = err.data as { code?: string; kind?: string; message?: string; resetsAt?: string | null; quota?: QuotaStatus | null }
        if (d.code === 'QUOTA_REACHED' || d.code === 'AGENT_QUOTA_REACHED' || d.code === 'ATTACHMENT_QUOTA_REACHED') {
          quotaPayload = d
        }
      }
      failed = rawMsg
    } finally {
      // A stop→send race must not let this request wipe the next one's
      // controller (stopGeneration already nulls the global on purpose).
      if (abortController === controller) abortController = null
    }

    // A stream that ends without a terminal done/error event (connection
    // dropped, server restarted mid-answer) resolves streamRequest normally;
    // without this check it would be reported as a successful empty/partial
    // reply. An intentional stop (aborted signal) is not an error.
    if (!terminated && !quotaPayload && !failed && !controller.signal.aborted) {
      failed = 'Yanıt yarıda kesildi. Lütfen tekrar deneyin.'
    }

    if (quotaPayload) {
      // Rejected before streaming: remove the optimistic pair (nothing was
      // stored server-side) and show the limit dialog instead of a toast.
      set((s) => ({
        messages: s.messages.filter((m) => m.clientKey !== userKey && m.clientKey !== assistantKey),
        ...(s.streamingId === streamKey ? { isSending: false, streamingId: null } : {}),
        quota: quotaPayload?.quota ?? s.quota,
        limitHit: {
          kind: quotaPayload.kind || 'output',
          message:
            quotaPayload.message || 'Günlük kullanım hakkınız doldu. Hakkınız yenilendiğinde tekrar deneyebilirsiniz.',
          resetsAt: quotaPayload.resetsAt || quotaPayload.quota?.resetsAt || null,
          quota: quotaPayload.quota ?? null,
        },
      }))
      return { ok: false }
    }

    const target = get().messages.find((m) => m.clientKey === assistantKey)
    const stillOnOriginChat = get().activeChatId === activeChatId

    if (failed && target && target.role === 'assistant' && !target.content) {
      patch.finish({ content: `Yanıt alınamadı: ${failed}` })
      clearSendingIfCurrent()
      return { ok: false, error: failed }
    }

    patch.finish({})
    clearSendingIfCurrent()
    // Never hijack the chat the user has since selected; the persisted
    // reply will load when they reopen this conversation.
    if (resolvedChatId && (target || stillOnOriginChat)) {
      set((s) => ({
        activeChatId: resolvedChatId,
        modelByChat: { ...s.modelByChat, [String(resolvedChatId)]: s.model },
      }))
    }
    if (sawArtifact && resolvedChatId) await get().loadWorkspace(resolvedChatId)

    if (activeChatId === 'new' || sawTitle) {
      await get().loadChats()
    } else if (resolvedChatId) {
      const id = resolvedChatId
      set((s) => ({
        chats: s.chats.map((c) =>
          c.id === id
            ? { ...c, updated_at: new Date().toISOString(), message_count: (c.message_count ?? 0) + 2 }
            : c,
        ),
      }))
    }

    // keptPartial: an assistant reply (possibly partial) already exists in
    // the thread, so the composer must not restore the draft — resending
    // would duplicate the user message and spend quota twice.
    return failed ? { ok: false, error: failed, keptPartial: Boolean(target?.content) } : { ok: true }
  },

  setAgentMode: (on) => set({ agentMode: on && get().model === 'deepseek' }),

  stopGeneration: () => {
    if (abortController) {
      try {
        abortController.abort()
      } catch {
        void 0
      }
      abortController = null
    }
    set({ isSending: false, streamingId: null })
  },

  selectGuestChat: (id) => {
    const chat = get().guestChats.find((c) => c.id === id)
    if (!chat) return
    set({ guestActiveId: id, messages: [...chat.messages] })
  },

  createGuestChat: () => {
    set({ guestActiveId: null, messages: [] })
  },

  removeGuestChat: (id) => {
    const next = get().guestChats.filter((c) => c.id !== id)
    persistGuest(next)
    set((s) => ({
      guestChats: next,
      guestActiveId: s.guestActiveId === id ? null : s.guestActiveId,
      messages: s.guestActiveId === id ? [] : s.messages,
    }))
  },

  resetGuestQuota: () => {
    persistGuest(get().guestChats)
    set({ guestQuota: null })
  },

  resetSession: () =>
    set({
      chats: [],
      activeChatId: null,
      messages: [],
      workspace: null,
      isLoadingChats: false,
      isLoadingMessages: false,
      isSending: false,
      quota: null,
      limitHit: null,
      guestQuota: null,
      model: DEFAULT_MODEL,
      modelByChat: {},
    }),
}))
