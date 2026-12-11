import { useEffect, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
  FileType,
  FolderOpen,
  Globe,
  Loader2,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import { cn, estimateTokenCount, formatBytes, formatTokenCount } from '@/lib/utils'
import { workspaceApi } from '@/lib/api'
import { RawFileView } from './Markdown'
import type { AgentArtifact, AgentFile, AgentSource, AgentStep, TokenUsage, WorkspaceListing } from '@/lib/api'

// Reasoning is a plain text row on the black background — no bubble, no
// card. The row itself expands the reasoning text in place. Token counts
// only (exact when the provider reports reasoningTokens, estimated live).
export function ThinkingPanel({
  text,
  streaming,
  usage,
}: {
  text: string
  streaming: boolean
  usage?: TokenUsage | null
}) {
  const [open, setOpen] = useState(false)
  const bodyRef = useRef<HTMLDivElement | null>(null)
  const trimmed = text.trim()

  useEffect(() => {
    if (open && streaming && bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight
    }
  }, [text, open, streaming])

  if (!trimmed) return null

  const exactReasoningTokens = usage?.reasoningTokens && usage.reasoningTokens > 0 ? usage.reasoningTokens : null
  const tokenCount = exactReasoningTokens ?? estimateTokenCount(trimmed)
  const tokenLabel = tokenCount > 0 ? `${exactReasoningTokens ? '' : '~'}${formatTokenCount(tokenCount)} token` : ''

  return (
    <div className="mb-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={streaming ? 'Düşünme devam ediyor, ayrıntıyı göster' : 'Düşünme adımlarını göster'}
        className="flex w-full items-center gap-2 py-1 text-left text-[12.5px] transition-opacity hover:opacity-100"
      >
        <span className={cn('font-medium', streaming ? 'shimmer-text' : 'text-fg-dim')}>
          {streaming ? 'Düşünüyor' : 'Düşünme adımları'}
        </span>
        {tokenLabel ? <span className="text-[11px] tabular-nums text-fg-dim">{tokenLabel}</span> : null}
        <ChevronDown
          className={cn('ml-auto h-3.5 w-3.5 shrink-0 text-fg-dim transition-transform duration-200', open && 'rotate-180')}
        />
      </button>
      {open ? (
        <div
          ref={bodyRef}
          className="mt-1 max-h-64 overflow-y-auto rounded-xl bg-white/[0.025] px-3.5 py-3 text-[12.5px] leading-relaxed text-fg-muted whitespace-pre-wrap"
        >
          {trimmed}
        </div>
      ) : null}
    </div>
  )
}

const STEP_ICONS: Record<string, typeof Globe> = {
  web_arama: Globe,
  derin_arastirma: Globe,
  sayfa_oku: FileText,
  dosya_yaz: FileType,
  dosya_oku: FileType,
  dosya_listele: FileType,
  dosya_sil: FileType,
  tablo_olustur: FileSpreadsheet,
}

const STEP_DONE_LABELS: Record<string, string> = {
  web_arama: 'İnternette aradı',
  derin_arastirma: 'Derinlemesine araştırdı',
  sayfa_oku: 'Sayfayı okudu',
  dosya_yaz: 'Dosya yazdı',
  dosya_oku: 'Dosyayı okudu',
  dosya_listele: 'Klasörü listeledi',
  dosya_sil: 'Dosyayı sildi',
  tablo_olustur: 'Tablo hazırladı',
}

const EXTERNAL_MARKERS = ['<<<HARICI_ICERIK_BASLANGIC>>>', '<<<HARICI_ICERIK_SON>>>']

function stepResult(step: AgentStep): string {
  if (!step.summary) return ''
  let text = step.summary
  for (const marker of EXTERNAL_MARKERS) text = text.split(marker).join(' ')
  const first = text
    .split('\n')
    .map((line) => line.trim())
    .find((line) => line.length > 0)
  if (!first) return ''
  const clean = first.replace(/\s+/g, ' ').replace(/[:.]$/, '')
  if (!clean) return ''
  return clean.length > 110 ? `${clean.slice(0, 109)}…` : clean
}

interface AgentTimelineProps {
  steps: AgentStep[]
  pending?: boolean
}

export function AgentTimeline({ steps, pending = false }: AgentTimelineProps) {
  const [open, setOpen] = useState(false)
  const list = steps ?? []
  const running = list.some((step) => step.status === 'running')
  const showPending = pending && !running
  if (list.length === 0 && !showPending) return null

  const doneCount = list.filter((step) => step.status !== 'running').length
  const active = running || showPending
  const currentStep = list.find((step) => step.status === 'running')
  const summaryLabel = currentStep
    ? currentStep.label
    : showPending
      ? 'Hazırlanıyor'
      : `${list.length} adımda tamamlandı`

  return (
    <div className="mb-2">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 py-1 text-left text-[12px] transition-opacity hover:opacity-100"
      >
        {active ? (
          <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[color:var(--color-brand-hover)]" />
        ) : null}
        <span className={cn('truncate font-medium', active ? 'shimmer-text' : 'text-fg-dim')}>{summaryLabel}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5 text-[11px] tabular-nums text-fg-dim">
          {list.length > 0 ? (
            <span>
              {doneCount}/{list.length}
            </span>
          ) : null}
          <ChevronDown className={cn('h-3.5 w-3.5 transition-transform duration-200', open && 'rotate-180')} />
        </span>
      </button>
      {!open ? null : (
      <ol className="mt-1 space-y-0.5 pl-0.5">
        {list.map((step, index) => {
          const Icon = STEP_ICONS[step.name] ?? Globe
          const isRunning = step.status === 'running'
          const isError = step.status === 'error'
          const isLast = index === list.length - 1 && !showPending
          const label = isRunning ? step.label : STEP_DONE_LABELS[step.name] ?? step.label
          const result = isRunning ? '' : stepResult(step)

          return (
            <li key={step.id} className="flex gap-2.5 py-1">
              <span className="flex w-4 shrink-0 flex-col items-center">
                <span className="mt-[3px] flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                  {isRunning ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-[color:var(--color-brand-hover)]" />
                  ) : isError ? (
                    <TriangleAlert className="h-3.5 w-3.5 text-[color:var(--color-danger)]" />
                  ) : (
                    <Check className="h-3.5 w-3.5 text-[color:var(--color-brand-hover)]" />
                  )}
                </span>
                {!isLast ? <span className="mt-1 w-px flex-1 bg-white/[0.07]" /> : null}
              </span>
              <span className="min-w-0 flex-1 pb-0.5 text-[12.5px]">
                <span className="flex items-center gap-1.5">
                  <Icon className="h-3 w-3 shrink-0 text-fg-dim" />
                  <span className={cn('truncate font-medium', isRunning ? 'text-fg' : 'text-fg-muted')}>{label}</span>
                  {step.durationMs ? (
                    <span className="ml-auto shrink-0 text-[10.5px] tabular-nums text-fg-dim">
                      {(step.durationMs / 1000).toFixed(1)}s
                    </span>
                  ) : null}
                </span>
                {result ? (
                  <span
                    className={cn(
                      'mt-0.5 block truncate text-[11.5px]',
                      isError ? 'text-[color:var(--color-danger)]/80' : 'text-fg-dim',
                    )}
                  >
                    {result}
                  </span>
                ) : null}
              </span>
            </li>
          )
        })}
        {showPending ? (
          <li className="flex gap-2.5 py-1">
            <span className="flex w-4 shrink-0 justify-center">
              <Loader2 className="mt-[3px] h-3.5 w-3.5 animate-spin text-[color:var(--color-brand-hover)]" />
            </span>
            <span className="min-w-0 flex-1 pb-0.5 text-[12.5px]">
              <span className="shimmer-text font-medium">
                {list.length === 0 ? 'Hazırlanıyor' : 'Yanıt hazırlanıyor'}
              </span>
            </span>
          </li>
        ) : null}
      </ol>
      )}
    </div>
  )
}

// Sources live in the message footer: one compact text line under the
// answer, expanding in place. No separate section, card or pill row.
export function SourceList({ sources }: { sources: AgentSource[] }) {
  const [expanded, setExpanded] = useState(false)
  if (!sources || sources.length === 0) return null
  const visible = expanded ? sources : sources.slice(0, 3)

  return (
    <div className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[11.5px] leading-snug text-fg-dim">
      <span className="font-medium text-fg-muted">Kaynaklar</span>
      {visible.map((source) => (
        <a
          key={`${source.index}-${source.url}`}
          href={source.url}
          target="_blank"
          rel="noreferrer noopener"
          title={source.title}
          className="inline-flex max-w-[11rem] items-baseline gap-1 text-fg-dim transition-colors hover:text-fg"
        >
          <span className="shrink-0 tabular-nums">{source.index}</span>
          <span className="truncate">{source.domain || source.title}</span>
        </a>
      ))}
      {sources.length > 3 ? (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="text-fg-dim transition-colors hover:text-fg"
        >
          {expanded ? 'Daha az' : `+${sources.length - 3} daha`}
        </button>
      ) : null}
    </div>
  )
}

const ARTIFACT_ICONS: Record<string, typeof FileText> = {
  xlsx: FileSpreadsheet,
  csv: FileSpreadsheet,
  md: FileText,
  txt: FileText,
}

function artifactKind(path: string): string {
  const dot = path.lastIndexOf('.')
  return dot === -1 ? 'text' : path.slice(dot + 1).toLowerCase()
}

export function ArtifactList({ artifacts, chatId }: { artifacts: AgentArtifact[]; chatId: number | null }) {
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (!artifacts || artifacts.length === 0 || !chatId) return null

  const totalBytes = artifacts.reduce((sum, a) => sum + (a.size ?? 0), 0)

  const run = async (key: string, action: () => Promise<void>) => {
    setBusy(key)
    setError(null)
    try {
      await action()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Dosya indirilemedi.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="mt-3">
      <div className="mb-1 flex items-center justify-between gap-3">
        <p className="text-[12px] text-fg-dim">
          <span className="font-medium text-fg-muted">Üretilen dosyalar</span>
          <span className="tabular-nums"> · {artifacts.length} · {formatBytes(totalBytes)}</span>
        </p>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void run('zip', () => workspaceApi.downloadZip(chatId))}
          className="inline-flex shrink-0 items-center gap-1.5 text-[11.5px] font-medium text-[color:var(--color-brand-hover)] transition-opacity hover:opacity-80 disabled:opacity-60"
        >
          {busy === 'zip' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Download className="h-3 w-3" />}
          {busy === 'zip' ? 'Hazırlanıyor' : 'ZIP indir'}
        </button>
      </div>
      <ul className="space-y-0.5">
        {artifacts.map((artifact) => {
          const kind = artifact.kind ?? artifactKind(artifact.path)
          const Icon = ARTIFACT_ICONS[kind] ?? FileType
          return (
            <li key={artifact.path}>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void run(artifact.path, () => workspaceApi.downloadFile(chatId, artifact.path))}
                className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-[12.5px] text-fg-muted transition-colors hover:bg-white/[0.03] hover:text-fg disabled:opacity-60"
              >
                <Icon className="h-3.5 w-3.5 shrink-0 text-fg-dim" />
                <span className="min-w-0 flex-1 truncate text-[12px]" title={artifact.path}>{artifact.path}</span>
                <span className="shrink-0 text-[11px] tabular-nums text-fg-dim">{formatBytes(artifact.size)}</span>
                {busy === artifact.path ? (
                  <Loader2 className="h-3 w-3 shrink-0 animate-spin text-fg-dim" />
                ) : (
                  <Download className="h-3 w-3 shrink-0 text-fg-dim" />
                )}
              </button>
            </li>
          )
        })}
      </ul>
      {error ? <p className="mt-2 text-[11px] text-[color:var(--color-danger)]">{error}</p> : null}
    </div>
  )
}

interface WorkspacePanelProps {
  listing: WorkspaceListing
  chatId: number
  onRefresh?: () => void
}

export function WorkspacePanel({ listing, chatId, onRefresh }: WorkspacePanelProps) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (!listing || listing.count === 0) return null

  const quota = listing.limits?.maxChatBytes ?? 0
  const usedBytes = listing.diskBytes ?? listing.bytes
  const usedPercent = quota > 0 ? Math.min(100, Math.round((usedBytes / quota) * 100)) : 0

  const run = async (key: string, action: () => Promise<void>) => {
    setBusy(key)
    setError(null)
    try {
      await action()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'İşlem tamamlanamadı.')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-3 pt-2 md:px-6">
      <div>
        <div className="flex items-center gap-2 py-1">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="flex min-w-0 flex-1 items-center gap-2 text-left text-[12px] text-fg-muted transition-opacity hover:opacity-100"
          >
            <FolderOpen className="h-3.5 w-3.5 shrink-0 text-fg-dim" />
            <span className="truncate font-medium">Çalışma klasörü</span>
            <span className="shrink-0 tabular-nums text-fg-dim">
              {listing.count} dosya · {formatBytes(listing.bytes)}
            </span>
            <ChevronDown className={cn('h-3.5 w-3.5 shrink-0 text-fg-dim transition-transform duration-200', open && 'rotate-180')} />
          </button>
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => void run('zip', () => workspaceApi.downloadZip(chatId))}
            className="inline-flex shrink-0 items-center gap-1.5 text-[11.5px] font-medium text-[color:var(--color-brand-hover)] transition-opacity hover:opacity-80 disabled:opacity-60"
          >
            {busy === 'zip' ? <Loader2 className="h-3 w-3 animate-spin" /> : <Download className="h-3 w-3" />}
            ZIP indir
          </button>
        </div>
        {open ? (
          <div>
            <ul className="max-h-56 space-y-0.5 overflow-y-auto py-1">
              {listing.files.map((file) => (
                <li key={file.path} className="flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/[0.03]">
                  <FileType className="h-3.5 w-3.5 shrink-0 text-fg-dim" />
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() => void run(file.path, () => workspaceApi.downloadFile(chatId, file.path))}
                    className="min-w-0 flex-1 truncate text-left text-[12px] text-fg-muted transition-colors hover:text-fg disabled:opacity-60"
                    title={file.path}
                  >
                    {file.path}
                  </button>
                  <span className="shrink-0 text-[11px] tabular-nums text-fg-dim">{formatBytes(file.size)}</span>
                  <button
                    type="button"
                    disabled={busy !== null}
                    onClick={() =>
                      void run(`sil:${file.path}`, async () => {
                        await workspaceApi.remove(chatId, file.path)
                        onRefresh?.()
                      })
                    }
                    aria-label={`${file.path} dosyasını sil`}
                    title="Sil"
                    className="shrink-0 rounded p-1 text-fg-dim transition-colors hover:text-[color:var(--color-danger)] disabled:opacity-60"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
            <p className="px-2 py-1 text-[11px] text-fg-dim">
              Bu klasör sohbete özeldir, kotanın %{usedPercent} kadarı dolu.
            </p>
          </div>
        ) : null}
        {error ? <p className="px-2 py-1 text-[11px] text-[color:var(--color-danger)]">{error}</p> : null}
      </div>
    </div>
  )
}

const LANGUAGE_BY_EXTENSION: Record<string, string> = {
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  jsx: 'javascript',
  ts: 'typescript',
  tsx: 'typescript',
  py: 'python',
  html: 'html',
  htm: 'html',
  vue: 'html',
  svelte: 'html',
  svg: 'xml',
  xml: 'xml',
  css: 'css',
  scss: 'css',
  json: 'json',
  md: 'markdown',
  markdown: 'markdown',
  sh: 'bash',
  bash: 'bash',
  sql: 'sql',
  java: 'java',
  kt: 'kotlin',
  kts: 'kotlin',
  go: 'go',
  rs: 'rust',
  c: 'cpp',
  h: 'cpp',
  cpp: 'cpp',
  hpp: 'cpp',
  cs: 'cpp',
}

function languageOf(path: string): string {
  const name = path.split('/').pop() ?? path
  const dot = name.lastIndexOf('.')
  if (dot <= 0) return 'text'
  return LANGUAGE_BY_EXTENSION[name.slice(dot + 1).toLowerCase()] ?? 'text'
}

function lineCount(text: string): number {
  if (!text) return 0
  return text.split('\n').length
}

function FileCard({ file, chatId }: { file: AgentFile; chatId: number | null }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const writing = file.status === 'writing'
  const failed = file.status === 'error'
  const lines = lineCount(file.content)

  const statusText = writing
    ? `${file.mode === 'append' ? 'Ekleniyor' : 'Yazılıyor'} · ${lines} satır`
    : failed
      ? 'Yazılamadı'
      : `Hazır · ${lines} satır · ${formatBytes(file.size ?? file.content.length)}`

  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl transition-colors',
        writing ? 'bg-[color:var(--color-brand)]/[0.05]' : failed ? 'bg-[color:var(--color-danger)]/[0.05]' : 'bg-white/[0.025]',
      )}
    >
      <div className="flex items-center gap-2 px-3.5 py-2.5">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
        >
          {writing ? (
            <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[color:var(--color-brand-hover)]" />
          ) : failed ? (
            <TriangleAlert className="h-3.5 w-3.5 shrink-0 text-[color:var(--color-danger)]" />
          ) : (
            <Check className="h-3.5 w-3.5 shrink-0 text-[color:var(--color-brand-hover)]" />
          )}
          <span className="min-w-0 flex-1">
            <span className={cn('block truncate text-[12.5px] font-medium', writing ? 'text-fg' : 'text-fg-muted')} title={file.path}>
              {file.path}
            </span>
            <span className={cn('mt-0.5 block truncate text-[11px] tabular-nums text-fg-dim', writing && 'shimmer-text')}>
              {statusText}
            </span>
          </span>
          <ChevronDown
            className={cn('h-3.5 w-3.5 shrink-0 text-fg-dim transition-transform duration-200', open && 'rotate-180')}
          />
        </button>
        {!writing && !failed && chatId ? (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              setBusy(true)
              void workspaceApi.downloadFile(chatId, file.path).finally(() => setBusy(false))
            }}
            aria-label={`${file.path} dosyasını indir`}
            title="İndir"
            className="shrink-0 rounded-md p-1.5 text-fg-dim transition-colors hover:text-fg disabled:opacity-60"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>
      {open ? (
        <div className="bg-black/25">
          <RawFileView code={file.content} language={languageOf(file.path)} />
        </div>
      ) : null}
      {failed && file.error ? <p className="px-3.5 pb-2.5 text-[11px] text-[color:var(--color-danger)]">{file.error}</p> : null}
    </div>
  )
}

export function FileStream({ files, chatId }: { files: AgentFile[]; chatId: number | null }) {
  if (!files || files.length === 0) return null
  return (
    <div className="mb-2 space-y-2">
      {files.map((file) => (
        <FileCard key={file.id} file={file} chatId={chatId} />
      ))}
    </div>
  )
}
