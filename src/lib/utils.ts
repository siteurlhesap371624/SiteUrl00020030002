import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatRelativeTime(input: string | number | Date): string {
  const date = new Date(input)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.round(diffMs / 60000)
  const diffHour = Math.round(diffMin / 60)
  const diffDay = Math.round(diffHour / 24)

  if (diffMin < 1) return 'şimdi'
  if (diffMin < 60) return `${diffMin} dk önce`
  if (diffHour < 24) return `${diffHour} sa önce`
  if (diffDay < 7) return `${diffDay} gün önce`

  return date.toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  })
}

export function getInitials(name?: string | null): string {
  if (!name) return 'M'
  const parts = name.trim().split(/\s+/).slice(0, 2)
  return parts.map((p) => p.charAt(0).toUpperCase()).join('') || 'M'
}

export function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms))
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export function isValidEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim())
}

export function clamp(n: number, min: number, max: number) {
  return Math.min(Math.max(n, min), max)
}

export function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).then(
      () => true,
      () => false,
    )
  }
  return Promise.resolve(false)
}

export function isMobile(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia('(max-width: 768px)').matches
}

export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback
  try {
    return JSON.parse(value) as T
  } catch {
    return fallback
  }
}

export function safeRedirectPath(value: string | null | undefined, fallback = '/sohbet'): string {
  if (!value || typeof value !== 'string') return fallback
  if (value.includes('\\')) return fallback
  if (Array.from(value).some((c) => c.charCodeAt(0) <= 32)) return fallback
  if (!value.startsWith('/') || value.startsWith('//')) return fallback
  return value
}

export function stripMarkdown(input: string): string {
  if (!input) return ''
  return input
    .replace(/```[^\n`]*\n?([\s\S]*?)```/g, ' $1 ')
    .replace(/~~~[^\n]*\n?([\s\S]*?)~~~/g, ' $1 ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^[ \t]{0,3}#{1,6}[ \t]+/gm, '')
    .replace(/^[ \t]{0,3}>[ \t]?/gm, '')
    .replace(/^[ \t]*[-*+][ \t]+/gm, '')
    .replace(/^[ \t]*\d+\.[ \t]+/gm, '')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/[|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// Lightweight token estimate for live reasoning text (providers only report
// exact reasoningTokens at the end). Uses Unicode word segments so the UI
// speaks in tokens, never raw character counts.
export function estimateTokenCount(text: string): number {
  if (!text) return 0
  const SegmenterCtor = (Intl as unknown as { Segmenter?: new (locale: string, opts: { granularity: string }) => { segment: (value: string) => Iterable<{ segment: string }> } }).Segmenter
  let count = 0
  if (typeof SegmenterCtor === 'function') {
    try {
      const segmenter = new SegmenterCtor('tr-TR', { granularity: 'word' })
      for (const part of segmenter.segment(text)) {
        const value = part.segment
        if (!value.trim()) continue
        if (/^[\p{P}\p{S}]$/u.test(value.trim())) count += 1
        else count += Math.max(1, Math.ceil(Array.from(value).length / 3.5))
      }
      return count
    } catch {
      // fall through to the word heuristic below
    }
  }
  for (const word of text.split(/\s+/).filter(Boolean)) {
    count += Math.max(1, Math.ceil(Array.from(word).length / 3.5))
  }
  return count
}

export function formatTokenCount(value: number): string {
  return Math.max(0, Math.round(value)).toLocaleString('tr-TR')
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(bytes < 10240 ? 1 : 0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// Humanized countdown like "3 saat 12 dakika sonra" for quota resets.
export function formatResetCountdown(resetsAt: string | null | undefined, nowMs = Date.now()): string {
  if (!resetsAt) return ''
  const delta = Date.parse(resetsAt) - nowMs
  if (!Number.isFinite(delta)) return ''
  if (delta <= 0) return 'şimdi yenileniyor'
  const totalMinutes = Math.ceil(delta / 60_000)
  const days = Math.floor(totalMinutes / (60 * 24))
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
  const minutes = totalMinutes % 60
  const parts: string[] = []
  if (days > 0) parts.push(`${days} gün`)
  if (hours > 0) parts.push(`${hours} saat`)
  if (minutes > 0 || parts.length === 0) parts.push(`${minutes} dakika`)
  return `${parts.join(' ')} sonra yenilenecek`
}

export function formatResetAt(resetsAt: string | null | undefined): string {
  if (!resetsAt) return ''
  const date = new Date(resetsAt)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('tr-TR', {
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Istanbul',
  })
}

export const DELETE_CONFIRM_PHRASE = 'HESABIMI SIL'

export function isDeleteConfirmation(value: string): boolean {
  return value.trim().toLocaleUpperCase('tr').replace(/İ/g, 'I') === DELETE_CONFIRM_PHRASE
}
