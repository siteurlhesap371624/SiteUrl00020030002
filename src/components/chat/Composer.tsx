import { useEffect, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent } from 'react'
import {
  ArrowUp,
  FileText,
  ImagePlus,
  Loader2,
  Paperclip,
  Plus,
  Radar,
  Square,
  X,
} from 'lucide-react'
import { useChatStore } from '@/lib/store/chat'
import { useAuthStore } from '@/lib/store/auth'
import { useUIStore } from '@/lib/store/ui'
import { LIMITS } from '@/lib/config'
import { cn } from '@/lib/utils'
import { GuestGate } from './GuestGate'
import { QuotaRing } from './QuotaRing'
import {
  DOC_ACCEPT,
  IMAGE_ACCEPT,
  formatBytes,
  prepareAttachmentFile,
  type PreparedAttachment,
} from '@/lib/attachments'

interface ComposerProps {
  disabled?: boolean
  onSent?: () => void
  onOpenSubscription?: () => void
}

function formatTokenAmount(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace('.', ',').replace(',0', '')}B`
  return String(n)
}

const MAX_IMAGES_PER_MESSAGE = 2
const MAX_DOCS_PER_MESSAGE = 2

export function Composer({ disabled, onSent, onOpenSubscription }: ComposerProps) {
  const [value, setValue] = useState('')
  const [prepared, setPrepared] = useState<PreparedAttachment[]>([])
  const [preparing, setPreparing] = useState(0)
  const [attachOpen, setAttachOpen] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const taRef = useRef<HTMLTextAreaElement | null>(null)
  const imageInputRef = useRef<HTMLInputElement | null>(null)
  const docInputRef = useRef<HTMLInputElement | null>(null)

  const isSending = useChatStore((s) => s.isSending)
  const send = useChatStore((s) => s.sendMessage)
  const model = useChatStore((s) => s.model)
  const quota = useChatStore((s) => s.quota)
  const guestQuota = useChatStore((s) => s.guestQuota)
  const guestGateReady = useChatStore((s) => s.guestGateReady)
  const token = useAuthStore((s) => s.token)
  const toast = useUIStore((s) => s.toast)
  const agentMode = useChatStore((s) => s.agentMode)
  const setAgentMode = useChatStore((s) => s.setAgentMode)
  const stopGeneration = useChatStore((s) => s.stopGeneration)

  // Guests may attach too (server allows 1 image + 1 document per day and
  // prompts account creation afterwards); logged-in quotas are higher.
  const supportsAttachments = model !== 'yedikule'
  const supportsAgent = model === 'deepseek'

  useEffect(() => {
    const el = taRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = Math.min(el.scrollHeight, 220) + 'px'
  }, [value])

  // Prevent the browser from navigating when a file is dropped outside the
  // composer.
  useEffect(() => {
    const prevent = (e: Event) => e.preventDefault()
    window.addEventListener('dragover', prevent)
    window.addEventListener('drop', prevent)
    return () => {
      window.removeEventListener('dragover', prevent)
      window.removeEventListener('drop', prevent)
    }
  }, [])

  const addFiles = async (files: FileList | File[]) => {
    const list = Array.from(files)
    if (list.length === 0) return
    if (model === 'yedikule') {
      toast('Yedikule 1.4 görsel ve belge desteklemez. Ek göndermek için DeepSeek V4.1 Flash seçin.', {
        variant: 'warn',
      })
      return
    }
    setAttachOpen(false)
    for (const file of list) {
      setPreparing((n) => n + 1)
      try {
        const item = await prepareAttachmentFile(file)
        setPrepared((prev) => {
          const images = prev.filter((a) => a.kind === 'image').length
          const docs = prev.filter((a) => a.kind === 'document').length
          if (item.kind === 'image' && images >= MAX_IMAGES_PER_MESSAGE) {
            toast('Mesaj başına en fazla 2 görsel ekleyebilirsiniz.', { variant: 'warn' })
            return prev
          }
          if (item.kind === 'document' && docs >= MAX_DOCS_PER_MESSAGE) {
            toast('Mesaj başına en fazla 2 belge ekleyebilirsiniz.', { variant: 'warn' })
            return prev
          }
          return [...prev, item]
        })
      } catch (error) {
        toast(error instanceof Error ? error.message : 'Ek hazırlanamadı.', { variant: 'error' })
      } finally {
        setPreparing((n) => Math.max(0, n - 1))
      }
    }
  }

  const removePrepared = (index: number) => {
    setPrepared((prev) => prev.filter((_, i) => i !== index))
  }

  const canSend =
    !disabled &&
    !isSending &&
    preparing === 0 &&
    value.length <= LIMITS.composerMaxChars &&
    (value.trim().length > 0 || prepared.length > 0)

  const handleSend = async () => {
    if (!canSend) return
    const text = value
    const sending = prepared
    setValue('')
    // Clear staged attachments the moment sending starts so the composer
    // is empty while the answer streams; restore everything only on failure.
    setPrepared([])
    const res = await send(text, sending)
    if (!res.ok) {
      // Only restore the draft when nothing was stored/streamed for this
      // attempt; if a (partial) reply is already in the thread, restoring
      // would invite a duplicate send that spends quota twice.
      if (!res.keptPartial) {
        setValue(text)
        setPrepared(sending)
      }
      if (res.error) toast(res.error, { variant: 'error' })
    } else {
      onSent?.()
    }
  }

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void handleSend()
    }
  }

  const handlePaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const files = e.clipboardData?.files
    if (files && files.length > 0) {
      e.preventDefault()
      void addFiles(files)
    }
  }

  const handleDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer?.files?.length) void addFiles(e.dataTransfer.files)
  }

  return (
    <div className="bg-[linear-gradient(180deg,transparent,#000000_30%)]">
      <div className="mx-auto w-full max-w-3xl px-3 pt-2 pb-3 md:px-6 md:pb-4">
        {!token && !guestGateReady ? <GuestGate /> : null}
        <div
          onDragOver={(e) => {
            e.preventDefault()
            if (e.dataTransfer?.types?.includes('Files')) setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={cn(
            'group relative rounded-[28px] border bg-[color:var(--color-surface)] shadow-[0_12px_40px_-12px_rgba(0,0,0,0.85)] transition-all',
            dragOver
              ? 'border-[color:var(--color-brand)]/60 shadow-[0_0_0_4px_rgba(16,185,129,0.12)]'
              : 'border-white/[0.09] focus-within:border-[color:var(--color-border-bright)] focus-within:shadow-[0_0_0_4px_rgba(16,185,129,0.06)]',
          )}
        >
          {prepared.length > 0 ? (
            <div className="flex flex-wrap gap-2 px-3 pt-3">
              {prepared.map((item, i) =>
                item.kind === 'image' && item.dataUrl ? (
                  <div key={`${item.name}-${i}`} className="group/chip relative">
                    <img
                      src={item.dataUrl}
                      alt={item.name}
                      className="h-16 w-16 rounded-xl border border-white/10 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePrepared(i)}
                      aria-label="Görseli kaldır"
                      className="absolute -top-1.5 -right-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/15 bg-black text-fg-muted transition-colors hover:text-fg"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  <div
                    key={`${item.name}-${i}`}
                    className="group/chip relative inline-flex max-w-full items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] py-2 pr-8 pl-3"
                  >
                    <FileText className="h-4 w-4 shrink-0 text-[color:var(--color-brand-hover)]" />
                    <span className="min-w-0">
                      <span className="block max-w-[12rem] truncate text-[12.5px] text-fg">{item.name}</span>
                      <span className="block text-[11px] text-fg-dim">
                        {formatBytes(item.sizeBytes)}
                        {item.truncated ? ' · metin kısaltıldı' : ''}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => removePrepared(i)}
                      aria-label="Belgeyi kaldır"
                      className="absolute top-1 right-1 inline-flex h-5 w-5 items-center justify-center rounded-full text-fg-dim transition-colors hover:text-fg"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ),
              )}
            </div>
          ) : null}

          {dragOver ? (
            <p className="px-4 pt-3 text-[12.5px] font-medium text-[color:var(--color-brand-hover)]">
              Bırakın — görsel veya belgeyi mesaja ekleyelim.
            </p>
          ) : null}

          <textarea
            ref={taRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKey}
            onPaste={handlePaste}
            disabled={isSending}
            placeholder={
              isSending
                ? agentMode
                  ? 'Görev sürüyor, bitmesini bekleyin veya durdurun...'
                  : 'Yanıt üretiliyor...'
                : "Marul AI'ye mesaj gönder..."
            }
            rows={1}
            maxLength={LIMITS.composerMaxChars}
            className="block w-full resize-none bg-transparent px-4 pt-3.5 pb-2 text-[15px] leading-snug text-fg placeholder:text-fg-dim outline-none disabled:cursor-not-allowed disabled:text-fg-muted"
          />
          <div className="flex items-center justify-between gap-2 px-2 pb-2">
            <div className="flex items-center gap-1.5">
              {supportsAttachments ? (
                <div className="relative">
                  <button
                    type="button"
                    disabled={isSending}
                    onClick={() => setAttachOpen((v) => !v)}
                    aria-label="Ekle"
                    aria-expanded={attachOpen}
                    title="Görsel veya belge ekle"
                    className={cn(
                      'inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors',
                      attachOpen
                        ? 'border-[color:var(--color-brand)]/40 bg-[color:var(--color-brand)]/10 text-[color:var(--color-brand-hover)]'
                        : 'border-[color:var(--color-border)] text-fg-dim hover:border-[color:var(--color-border-strong)] hover:text-fg',
                      isSending && 'cursor-not-allowed opacity-50',
                    )}
                  >
                    <Plus className={cn('h-4.5 w-4.5 transition-transform duration-200', attachOpen && 'rotate-45')} />
                  </button>
                  {attachOpen ? (
                    <>
                      <div className="fixed inset-0 z-30" onClick={() => setAttachOpen(false)} aria-hidden="true" />
                      <div className="absolute bottom-full left-0 z-40 mb-2 w-60 overflow-hidden rounded-[var(--radius-lg)] border border-[color:var(--color-border-strong)] bg-[color:var(--color-surface-2)] p-1.5 shadow-[var(--shadow-pop)]">
                        <button
                          type="button"
                          onClick={() => imageInputRef.current?.click()}
                          className="flex w-full items-start gap-2.5 rounded-[var(--radius-md)] px-3 py-2.5 text-left transition-colors hover:bg-white/[0.05]"
                        >
                          <ImagePlus className="mt-0.5 h-4.5 w-4.5 shrink-0 text-fg-muted" />
                          <span>
                            <span className="block text-[13.5px] font-medium text-fg">Görsel yükle</span>
                            <span className="block text-[11.5px] text-fg-dim">JPEG, PNG, WebP veya GIF</span>
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => docInputRef.current?.click()}
                          className="flex w-full items-start gap-2.5 rounded-[var(--radius-md)] px-3 py-2.5 text-left transition-colors hover:bg-white/[0.05]"
                        >
                          <Paperclip className="mt-0.5 h-4.5 w-4.5 shrink-0 text-fg-muted" />
                          <span>
                            <span className="block text-[13.5px] font-medium text-fg">Belge yükle</span>
                            <span className="block text-[11.5px] text-fg-dim">
                            {token ? 'PDF, DOCX, XLSX, TXT, CSV ve diğerleri' : 'Misafirde günde 1 belge — fazlası için hesap açın'}
                          </span>
                          </span>
                        </button>
                        <p className="px-3 pt-2 pb-1 text-[11px] leading-relaxed text-fg-dim">
                          Dosyaları buraya sürükleyip bırakabilir veya yapıştırabilirsiniz. Belgelerin metni cihazınızda
                          çıkarılır.
                        </p>
                      </div>
                    </>
                  ) : null}
                </div>
              ) : null}

              {supportsAgent ? (
                <button
                  type="button"
                  disabled={isSending}
                  onClick={() => {
                    if (!token) {
                      toast('Agent modu için giriş yapmanız gerekiyor.', { variant: 'warn' })
                      return
                    }
                    setAgentMode(!agentMode)
                  }}
                  title="Agent modu: internette araştırır, kod ve tablo dosyaları üretir"
                  aria-pressed={agentMode && Boolean(token)}
                  className={cn(
                    'inline-flex h-8 items-center gap-1.5 rounded-full border py-0 pr-2.5 pl-3 text-[12px] font-medium tracking-[0.01em] transition-colors duration-200 ease-snappy',
                    agentMode && token
                      ? 'border-[color:var(--color-brand)]/35 bg-[color:var(--color-brand)]/10 text-[color:var(--color-brand-hover)] shadow-[inset_0_1px_0_rgba(16,185,129,0.16),0_0_0_1px_rgba(16,185,129,0.06)]'
                      : 'border-[color:var(--color-border)] text-fg-dim hover:border-[color:var(--color-border-strong)] hover:text-fg-muted',
                  )}
                >
                  <Radar className="h-3.5 w-3.5 shrink-0" />
                  <span>Agent</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'h-1.5 w-1.5 shrink-0 rounded-full transition-opacity duration-200',
                      agentMode && token
                        ? 'bg-[color:var(--color-brand)] opacity-100 shadow-[0_0_6px_rgba(16,185,129,0.55)]'
                        : 'bg-transparent opacity-0',
                    )}
                  />
                </button>
              ) : null}

              {preparing > 0 ? (
                <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-[12px] text-fg-dim">
                  <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" /> ek hazırlanıyor…
                </span>
              ) : null}
            </div>

            {isSending ? (
              <button
                type="button"
                onClick={stopGeneration}
                aria-label="Üretimi durdur"
                title="Durdur"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[color:var(--color-border-strong)] bg-white/[0.05] text-fg-muted transition-colors hover:text-fg"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSend}
                disabled={!canSend}
                aria-label="Gönder"
                className={cn(
                  'inline-flex h-9 w-9 items-center justify-center rounded-full transition-all ease-snappy',
                  canSend
                    ? 'bg-[color:var(--color-brand)] text-black hover:bg-[color:var(--color-brand-hover)] shadow-[0_4px_14px_-4px_rgba(16,185,129,0.6)]'
                    : 'bg-white/[0.05] text-fg-dim',
                )}
              >
                <ArrowUp className="h-4 w-4" />
              </button>
            )}
          </div>

          <input
            ref={imageInputRef}
            type="file"
            accept={IMAGE_ACCEPT}
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) void addFiles(e.target.files)
              e.target.value = ''
            }}
          />
          <input
            ref={docInputRef}
            type="file"
            accept={DOC_ACCEPT}
            multiple
            className="hidden"
            onChange={(e) => {
              if (e.target.files) void addFiles(e.target.files)
              e.target.value = ''
            }}
          />
        </div>

        <div className="mt-2 flex items-center justify-between gap-3 px-1 text-[11.5px] text-fg-dim">
          <span className="truncate">
            {agentMode && supportsAgent
              ? 'Agent modu açık: gerektiğinde internette araştırır, kod ve tablo dosyaları üretir.'
              : 'Marul AI hata yapabilir. Önemli bilgileri doğrulayın.'}
          </span>
          {token ? (
            <QuotaRing quota={quota} onOpenSubscription={onOpenSubscription} />
          ) : (
            <span className="shrink-0 tabular-nums">
              {guestQuota
                ? `${formatTokenAmount(guestQuota.remaining)} token kaldı · misafir`
                : 'Misafir · günlük token hakkı'}
            </span>
          )}
        </div>
        {!token ? (
          <p className="mt-1 px-1 text-[11px] leading-snug text-fg-dim">
            Mesaj göndererek{' '}
            <a href="/sartlar" target="_blank" rel="noopener noreferrer" className="text-fg-muted hover:underline">
              Kullanım Koşulları
            </a>
            ’nı kabul etmiş olursunuz. Mesajlarınız yanıt üretilmesi için seçtiğiniz modele iletilir;{' '}
            <a href="/gizlilik" target="_blank" rel="noopener noreferrer" className="text-fg-muted hover:underline">
              Gizlilik Politikası
            </a>
            .
          </p>
        ) : null}
      </div>
    </div>
  )
}
