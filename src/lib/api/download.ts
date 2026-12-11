import { config, STORAGE_KEYS } from '@/lib/config'
import { ApiError, MAINTENANCE_MESSAGE, userFacingErrorMessage } from './client'

function readToken(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEYS.token)
  } catch {
    return null
  }
}

function filenameFromHeader(header: string | null, fallback: string): string {
  if (!header) return fallback
  const encoded = /filename\*=UTF-8''([^;]+)/i.exec(header)
  if (encoded) {
    try {
      return decodeURIComponent(encoded[1].trim())
    } catch {
      return fallback
    }
  }
  const plain = /filename="?([^";]+)"?/i.exec(header)
  return plain ? plain[1].trim() : fallback
}

export async function downloadProtectedFile(path: string, fallbackName: string): Promise<void> {
  const token = readToken()
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${config.apiBaseUrl}${path}`, {
      method: 'GET',
      headers,
      mode: 'cors',
      credentials: 'omit',
    })
  } catch (error) {
    throw new ApiError(MAINTENANCE_MESSAGE, 0, null)
  }

  if (!response.ok) {
    let payload: unknown = null
    try {
      payload = await response.json()
    } catch {
      payload = null
    }
    throw new ApiError(userFacingErrorMessage(response.status, payload), response.status, payload)
  }

  const blob = await response.blob()
  const name = filenameFromHeader(response.headers.get('content-disposition'), fallbackName)
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.rel = 'noopener'
  document.body.appendChild(anchor)
  anchor.click()
  document.body.removeChild(anchor)
  setTimeout(() => URL.revokeObjectURL(url), 4000)
}
