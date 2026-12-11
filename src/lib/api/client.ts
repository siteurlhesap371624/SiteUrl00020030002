import { config, STORAGE_KEYS } from '@/lib/config'

export class ApiError extends Error {
  status: number
  data: unknown

  constructor(message: string, status: number, data?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

export const MAINTENANCE_MESSAGE =
  'Sunucumuz şu anda bakımda veya geçici olarak ulaşılamıyor. En kısa zamanda tekrar açılacak; lütfen biraz sonra yeniden deneyin.'

const UNSAFE_ERROR_RE = /[{}<>\[\]]|\b(fetch|error|undefined|null|nan|econn|stack|timeout|abort|socket|dns)\b|https?:\/\/|localhost|127\.0\.0\.1/i

function isSafeUserMessage(value: unknown): value is string {
  if (typeof value !== 'string') return false
  const text = value.trim()
  if (!text || text.length > 260) return false
  if (/^[A-Z][A-Z0-9_]{3,}$/.test(text)) return false
  return !UNSAFE_ERROR_RE.test(text)
}

// Single choke point: nothing technical or code-like ever reaches the user.
// Curated Turkish server sentences pass through; everything else is mapped
// to a friendly message (maintenance wording for network/5xx failures).
export function userFacingErrorMessage(status: number, payload: unknown): string {
  const record = payload && typeof payload === 'object' ? (payload as Record<string, unknown>) : null
  if (record?.code === 'TERMS_REQUIRED') {
    return 'Devam etmek için güncel Kullanım Koşulları’nı onaylamanız gerekiyor.'
  }
  if (isSafeUserMessage(record?.message)) return record.message
  if (isSafeUserMessage(record?.error)) return record.error
  if (status === 0 || status >= 500) return MAINTENANCE_MESSAGE
  return errorMessageForStatus(status)
}

type RequestInitJson = Omit<RequestInit, 'body' | 'headers'> & {
  body?: unknown
  headers?: Record<string, string>
  auth?: boolean
  signal?: AbortSignal
}

function readToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.token)
  } catch {
    return null
  }
}

function isApiUrl(url: string): boolean {
  try {
    return new URL(url).origin === new URL(config.apiBaseUrl).origin
  } catch {
    return false
  }
}

function clearAuthLocal() {
  try {
    localStorage.removeItem(STORAGE_KEYS.token)
    localStorage.removeItem(STORAGE_KEYS.user)
  } catch {
    return
  }
}

let termsRequiredHandler: (() => void) | null = null

export function onTermsRequired(handler: () => void) {
  termsRequiredHandler = handler
}

export function notifyTermsRequired(status: number, payload: unknown) {
  if (status !== 403 || !payload || typeof payload !== 'object') return
  if ((payload as { code?: unknown }).code === 'TERMS_REQUIRED') termsRequiredHandler?.()
}

let unauthorizedHandler: (() => void) | null = null

export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler
}

export function notifyUnauthorized(status: number) {
  if (status === 401) unauthorizedHandler?.()
}

export async function request<T = unknown>(
  path: string,
  init: RequestInitJson = {},
): Promise<T> {
  const { body, headers = {}, auth = true, ...rest } = init
  const finalHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...headers,
  }

  if (body !== undefined) {
    finalHeaders['Content-Type'] = 'application/json'
  }

  const url = path.startsWith('http') ? path : `${config.apiBaseUrl}${path}`

  if (auth && isApiUrl(url)) {
    const token = readToken()
    if (token) finalHeaders.Authorization = `Bearer ${token}`
  }

  let res: Response
  try {
    res = await fetch(url, {
      ...rest,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      mode: 'cors',
      credentials: 'omit',
    })
  } catch (err) {
    throw new ApiError(MAINTENANCE_MESSAGE, 0, null)
  }

  const contentType = res.headers.get('content-type') ?? ''
  const isJson = contentType.includes('application/json')
  const payload = isJson ? await res.json().catch(() => null) : await res.text().catch(() => null)

  if (!res.ok) {
    if (res.status === 401 && auth) {
      clearAuthLocal()
      notifyUnauthorized(res.status)
    }
    notifyTermsRequired(res.status, payload)
    throw new ApiError(userFacingErrorMessage(res.status, payload), res.status, payload)
  }

  return payload as T
}

function errorMessageForStatus(status: number): string {
  switch (status) {
    case 400:
      return 'Geçersiz istek.'
    case 401:
      return 'Oturum geçersiz. Lütfen tekrar giriş yapın.'
    case 403:
      return 'Bu işlem için yetkiniz yok.'
    case 404:
      return 'Kaynak bulunamadı.'
    case 429:
      return 'Çok fazla istek gönderdiniz. Lütfen biraz bekleyin.'
    case 500:
    case 502:
    case 503:
    case 504:
      return MAINTENANCE_MESSAGE
    default:
      return 'Bir hata oluştu.'
  }
}

export const api = {
  get: <T>(path: string, init?: RequestInitJson) =>
    request<T>(path, { ...init, method: 'GET' }),
  post: <T>(path: string, body?: unknown, init?: RequestInitJson) =>
    request<T>(path, { ...init, method: 'POST', body }),
  put: <T>(path: string, body?: unknown, init?: RequestInitJson) =>
    request<T>(path, { ...init, method: 'PUT', body }),
  del: <T>(path: string, body?: unknown, init?: RequestInitJson) =>
    request<T>(path, { ...init, method: 'DELETE', body }),
}
