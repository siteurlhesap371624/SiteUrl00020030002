interface AppConfig {
  apiBaseUrl: string
  turnstileSiteKey: string
  playStoreUrl: string
  appPackage: string
  siteUrl: string
  huggingFaceUrl: string
  supportEmail: string
  legalEmail: string
  googleClientId: string
  socials: {
    youtube: string
    instagram: string
    twitter: string
  }
}

const env = import.meta.env

export const config: AppConfig = {
  apiBaseUrl:
    (env.VITE_API_BASE_URL as string | undefined) ||
    'https://api.marulai.com.tr',
  turnstileSiteKey:
    (env.VITE_TURNSTILE_SITE_KEY as string | undefined) || '0x4AAAAAACIwky-WL9EDj91G',
  playStoreUrl: 'https://play.google.com/store/apps/details?id=ai.marul.com',
  appPackage: 'ai.marul.com',
  siteUrl: 'https://marulai.com.tr',
  huggingFaceUrl: 'https://huggingface.co/MarulAI',
  supportEmail: 'info@marulai.com.tr',
  legalEmail: 'info@marulai.com.tr',
  googleClientId:
    (env.VITE_GOOGLE_CLIENT_ID as string | undefined) ||
    '129240134676-qbsjbonjd70mpenmoqd441hipsqps82c.apps.googleusercontent.com',
  socials: {
    youtube: 'https://www.youtube.com/@MarulAI_Resmi',
    instagram: 'https://www.instagram.com/marulai.resmi/',
    twitter: 'https://x.com/Marulai_resmi',
  },
}

export const FORUM_PREVIEW =
  import.meta.env.DEV && (env.VITE_FORUM_PREVIEW as string | undefined) === '1'

export function forumImageUrl(id: number): string {
  return `${config.apiBaseUrl}/forum/image/${id}`
}

export const FORUM_CATEGORIES = [
  { id: 'genel', label: 'Genel', adminOnly: false },
  { id: 'sorun', label: 'Sorun', adminOnly: false },
  { id: 'oneri', label: 'Öneri', adminOnly: false },
  { id: 'duyuru', label: 'Duyuru', adminOnly: true },
] as const

export const STORAGE_KEYS = {
  token: 'marul.auth.token',
  user: 'marul.auth.user',
  guestChats: 'marul.guest.chats',
  selectedModel: 'marul.chat.model',
  modelMigration: 'marul.chat.model.migrated',
  selectedMode: 'marul.chat.mode',
  gateToken: 'marul.gate.token',
} as const

export const LIMITS = {
  personalizationMax: 600,
  composerMaxChars: 8000,
} as const

// Display fallbacks mirroring server defaults (config.quotas). The server is
// the source of truth; these are only used before the first quota fetch.
export const PLAN_LIMITS = {
  free: { outputTokens: 64_000, agentRuns: 3, images: 4, documents: 4 },
  plus: { outputTokens: 128_000, agentRuns: 10, images: 8, documents: 8 },
} as const

export const PLUS_FALLBACK_PRICE = '169,99'

export const MODELS = [
  {
    id: 'deepseek',
    name: 'Qwen 3.8 Flash Next',
    tagline: 'Görsel ve belge destekli',
    description:
      'Qwen 3.8 Flash Next modeli. Görsel ve belgeleri anlar, web araması yapar, çok adımlı görevleri yürütür, kod ve tablo dosyaları üretir.',
    badge: 'Yeni',
  },
  {
    id: 'yedikule',
    name: 'Yedikule 1.4',
    tagline: 'Yerli model · düşünme',
    description:
      'Türkçe için sıfırdan eğitilmiş yerli modelimiz. Her yanıtta kısa bir iç plan yapar; çok turlu sohbeti ve bağlam hafızasını destekler. Araç kullanımı sitede kapalıdır.',
    badge: 'Yerli',
  },
] as const

// Qwen3.6 is no longer user-selectable: it only runs in the background as a
// fallback when Qwen 3.8 Flash Next is unreachable. Old preferences/links that
// point at it (or at the retired Ember model selection) map to the primary model.
export const LEGACY_MODEL_ALIASES: Record<string, ModelId> = {
  marul: 'yedikule',
  llama: 'deepseek',
  'llama-3': 'deepseek',
  qwen: 'deepseek',
  ember: 'deepseek',
}

export type ModelId = (typeof MODELS)[number]['id']
export type ChatMode = 'fast' | 'thinking'
