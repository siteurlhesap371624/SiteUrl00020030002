import { useEffect, useState } from 'react'
import { m } from 'framer-motion'
import { Check, Copy, FileText, Hash, ImageOff } from 'lucide-react'
import { Logo } from '@/components/ui/Logo'
import { Markdown } from './Markdown'
import { TypingDots } from './TypingDots'
import { AgentTimeline, ArtifactList, FileStream, SourceList, ThinkingPanel } from './AgentPanels'
import { copyToClipboard, formatBytes, getInitials } from '@/lib/utils'
import { useChatStore } from '@/lib/store/chat'
import { useUIStore } from '@/lib/store/ui'
import { STORAGE_KEYS, config } from '@/lib/config'
import type { AttachmentRef, ChatMessage } from '@/lib/api'

interface MessageProps {
  message: ChatMessage
  authorName?: string | null
}

export function Message({ message, authorName }: MessageProps) {
  const [copied, setCopied] = useState(false)
  const rawChatId = useChatStore((s) => s.activeChatId)
  const activeChatId = typeof rawChatId === 'number' ? rawChatId : null
  const isUser = message.role === 'user'

  const handleCopy = async () => {
    const ok = await copyToClipboard(message.content)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }
  }

  if (isUser) {
    return (
      <m.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="flex justify-end"
      >
        <div className="group max-w-[85%] md:max-w-[75%]">
          {message.attachments && message.attachments.length > 0 ? (
            <div className={message.content ? 'mb-1.5' : ''}>
              <UserAttachments attachments={message.attachments} />
            </div>
          ) : null}
          {message.content ? (
            <div className="rounded-2xl rounded-br-md bg-white/[0.06] border border-[color:var(--color-border)] px-4 py-3 text-[14.5px] text-fg whitespace-pre-wrap leading-relaxed">
              {message.content}
            </div>
          ) : null}
          {message.content ? (
            <div className="mt-1 flex items-center justify-end gap-2 pr-1 text-[11px] text-fg-dim opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:text-fg hover:bg-white/[0.04]"
                aria-label="Mesajı kopyala"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copied ? 'Kopyalandı' : 'Kopyala'}
              </button>
              <span>{authorName ?? ''}</span>
            </div>
          ) : null}
        </div>
      </m.div>
    )
  }

  const steps = message.steps ?? []
  const streaming = Boolean(message.streaming)
  const isAgent = Boolean(message.agentMode)
  const hasReasoning = Boolean(message.reasoning && message.reasoning.trim())
  const files = message.files ?? []
  const streamedPaths = new Set(files.map((f) => f.path))
  const otherArtifacts = (message.artifacts ?? []).filter((a) => !streamedPaths.has(a.path))
  const awaitingText = streaming && !message.content
  const timelinePending = awaitingText && isAgent && files.length === 0 && (steps.length > 0 || !hasReasoning)
  const showDots = awaitingText && !isAgent && !hasReasoning && steps.length === 0 && files.length === 0

  return (
    <m.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="flex gap-3"
    >
      <div className="mt-0.5 hidden md:flex h-7 w-7 shrink-0 items-center justify-center">
        <Logo size={28} showText={false} rounded={false} />
      </div>
      <div className="group min-w-0 flex-1">
        <ThinkingPanel text={message.reasoning ?? ''} streaming={streaming} usage={message.usage} />
        <AgentTimeline steps={steps} pending={timelinePending} />
        <FileStream files={message.files ?? []} chatId={activeChatId} />
        {message.content ? <Markdown content={message.content} /> : showDots ? <TypingDots /> : null}
        {streaming && message.content ? (
          <span className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] bg-[color:var(--color-brand-hover)] animate-pulse-dot align-middle" />
        ) : null}
        <SourceList sources={message.sources ?? []} />
        <ArtifactList artifacts={otherArtifacts} chatId={activeChatId} />
        <div className="mt-2 flex items-center gap-3 text-[11px] text-fg-dim">
          {message.usage && message.usage.outputTokens > 0 ? (
            <span
              className="inline-flex items-center gap-1 tabular-nums"
              title={`Girdi: ${message.usage.inputTokens} token · Çıktı: ${message.usage.outputTokens} token${
                message.usage.reasoningTokens ? ` · Düşünme: ${message.usage.reasoningTokens} token` : ''
              }${message.usage.contextMax ? ` · Bağlam: ${message.usage.contextUsed}/${message.usage.contextMax}` : ''}`}
            >
              <Hash className="h-3 w-3" />
              {message.usage.outputTokens.toLocaleString('tr-TR')} token
            </span>
          ) : null}
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:text-fg hover:bg-white/[0.04] opacity-0 group-hover:opacity-100 transition-opacity"
            aria-label="Yanıtı kopyala"
          >
            {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
            {copied ? 'Kopyalandı' : 'Kopyala'}
          </button>
        </div>
      </div>
    </m.div>
  )
}

// Attachments sit ABOVE the bubble as small square tiles — separate from
// the message bubble, never giant previews inside it. Clicking an image
// tile still opens the full-size original.
function UserAttachments({ attachments }: { attachments: AttachmentRef[] }) {
  const images = attachments.filter((a) => a.kind === 'image')
  const docs = attachments.filter((a) => a.kind === 'document')
  return (
    <div className="flex flex-wrap justify-end gap-1.5">
      {images.map((a) => (
        <AttachmentImage key={a.id} item={a} />
      ))}
      {docs.map((a) => (
        <div
          key={a.id}
          className="flex h-16 w-16 flex-col items-center justify-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-1 text-fg-dim"
          title={
            a.expired
              ? 'Belge metni gizlilik süresi dolduğu için artık kullanılamıyor.'
              : `${a.name} · ${formatBytes(a.sizeBytes)}`
          }
        >
          <FileText className="h-4 w-4 shrink-0 text-[color:var(--color-brand-hover)]" />
          <span className="w-full truncate text-center text-[8.5px] leading-tight">{a.name}</span>
          {a.expired ? <span className="text-[8px] leading-none text-fg-faint">süresi doldu</span> : null}
        </div>
      ))}
    </div>
  )
}

function AttachmentImage({ item }: { item: AttachmentRef }) {
  const toast = useUIStore((s) => s.toast)
  const [src, setSrc] = useState<string | null>(item.previewUrl || null)
  const [failed, setFailed] = useState(Boolean(item.expired))

  useEffect(() => {
    if (item.expired || item.previewUrl || item.id <= 0) return
    let alive = true
    let objectUrl: string | null = null
    const token = (() => {
      try {
        return localStorage.getItem(STORAGE_KEYS.token)
      } catch {
        return null
      }
    })()
    fetch(`${config.apiBaseUrl}/chat-attachments/${item.id}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: 'omit',
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('gone')
        const blob = await res.blob()
        objectUrl = URL.createObjectURL(blob)
        if (!alive) {
          URL.revokeObjectURL(objectUrl)
          return
        }
        setSrc(objectUrl)
      })
      .catch(() => {
        if (alive) setFailed(true)
      })
    return () => {
      alive = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [item.id, item.expired, item.previewUrl])

  if (failed || item.expired) {
    return (
      <button
        type="button"
        onClick={() =>
          toast('Bu görsel, gizlilik amacıyla belirlenen sürenin sonunda sunucudan kalıcı olarak silindi; artık görüntülenemiyor.', {
            variant: 'warn',
          })
        }
        title="Görsel artık görüntülenemiyor"
        aria-label="Görsel artık görüntülenemiyor"
        className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-dashed border-white/15 bg-white/[0.03] text-fg-dim transition-colors hover:text-fg-muted"
      >
        <ImageOff className="h-4 w-4" />
      </button>
    )
  }
  if (!src) {
    return <div className="h-16 w-16 shrink-0 animate-pulse rounded-lg border border-white/10 bg-white/[0.04]" aria-hidden="true" />
  }
  return (
    <button
      type="button"
      onClick={() => window.open(src, '_blank', 'noopener')}
      title="Görseli tam boy aç"
      aria-label="Görseli tam boy aç"
      className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 transition-opacity hover:opacity-90"
    >
      <img src={src} alt={item.name} className="h-full w-full object-cover" />
    </button>
  )
}

export function UserAvatar({ name }: { name?: string | null }) {
  return (
    <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[color:var(--color-brand)]/15 text-[color:var(--color-brand-hover)] text-[12px] font-medium">
      {getInitials(name)}
    </div>
  )
}
