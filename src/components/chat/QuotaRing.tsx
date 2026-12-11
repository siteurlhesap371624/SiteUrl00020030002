import { useEffect, useState } from 'react'
import { Sparkles, X } from 'lucide-react'
import type { QuotaStatus } from '@/lib/api'
import { formatResetAt, formatResetCountdown } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface QuotaRingProps {
  quota: QuotaStatus | null
  onOpenSubscription?: () => void
}

function ringColor(percent: number): string {
  if (percent >= 95) return '#f43f5e'
  if (percent >= 80) return '#f59e0b'
  return '#10b981'
}

function quotaRows(quota: QuotaStatus) {
  const fmt = (n: number) => n.toLocaleString('tr-TR')
  return [
    { label: 'Günlük token', used: quota.used.outputTokens, limit: quota.limits.outputTokens, text: `${fmt(quota.used.outputTokens)} / ${fmt(quota.limits.outputTokens)}` },
    { label: 'Agent görevi', used: quota.used.agentRuns, limit: quota.limits.agentRuns, text: `${quota.used.agentRuns} / ${quota.limits.agentRuns}` },
    { label: 'Görsel', used: quota.used.images, limit: quota.limits.images, text: `${quota.used.images} / ${quota.limits.images}` },
    { label: 'Belge', used: quota.used.documents, limit: quota.limits.documents, text: `${quota.used.documents} / ${quota.limits.documents}` },
  ]
}

export function QuotaRing({ quota, onOpenSubscription }: QuotaRingProps) {
  const [open, setOpen] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!open) return
    const t = setInterval(() => setNow(Date.now()), 20_000)
    return () => clearInterval(t)
  }, [open])

  const overall = quota?.percent.overall ?? 0
  const color = ringColor(overall)
  const radius = 12
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(100, overall) / 100) * circumference

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={quota ? `Kullanım: yüzde ${overall} doldu. Ayrıntılar için dokunun.` : 'Kullanım ayrıntıları'}
        title="Kullanım hakkınız"
        aria-expanded={open}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white/[0.05]"
      >
        <svg width="30" height="30" viewBox="0 0 30 30" className="-rotate-90" aria-hidden="true">
          <circle cx="15" cy="15" r={radius} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
          <circle
            cx="15"
            cy="15"
            r={radius}
            fill="none"
            stroke={quota ? color : 'rgba(255,255,255,0.25)'}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 0.4s ease' }}
          />
        </svg>
        <span className="absolute text-[9px] font-semibold tabular-nums text-fg">%{overall}</span>
      </button>

      {open ? (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} aria-hidden="true" />
          <div className="absolute right-0 bottom-full z-40 mb-2 w-[19rem] max-w-[calc(100vw-2rem)] rounded-[var(--radius-lg)] border border-[color:var(--color-border-strong)] bg-[color:var(--color-surface-2)] p-4 shadow-[var(--shadow-pop)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[13.5px] font-semibold text-fg">Günlük kullanım hakkınız</p>
                <p className="mt-0.5 text-[12px] text-fg-dim">
                  {quota ? `${quota.plan === 'plus' ? 'Plus' : 'Ücretsiz'} plan · %${overall} kullanıldı` : 'Yükleniyor…'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Kapat"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-fg-dim hover:text-fg hover:bg-white/[0.06]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {quota ? (
              <>
                <div className="mt-3 space-y-2.5">
                  {quotaRows(quota).map((row) => {
                    const pct = row.limit > 0 ? Math.min(100, Math.round((row.used / row.limit) * 100)) : 0
                    return (
                      <div key={row.label}>
                        <div className="flex items-center justify-between text-[12px]">
                          <span className="text-fg-muted">{row.label}</span>
                          <span className="tabular-nums text-fg-dim">{row.text}</span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                          <div
                            className={cn('h-full rounded-full transition-all duration-300')}
                            style={{ width: `${pct}%`, backgroundColor: ringColor(pct) }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
                <p className="mt-3 text-[12px] leading-relaxed text-fg-dim">
                  Hakkınız <span className="text-fg-muted">{formatResetAt(quota.resetsAt)}</span> tarihinde yenilenecek (
                  {formatResetCountdown(quota.resetsAt, now)}).
                </p>
                {!quota.isPremium ? (
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      onOpenSubscription?.()
                    }}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-[var(--radius-md)] bg-[color:var(--color-brand)] px-3 py-2 text-[13px] font-semibold text-black transition-colors hover:bg-[color:var(--color-brand-hover)]"
                  >
                    <Sparkles className="h-4 w-4" />
                    Plus ile 2 kat daha fazla hak
                  </button>
                ) : null}
              </>
            ) : (
              <p className="mt-3 text-[12.5px] text-fg-dim">Kullanım bilgisi yüklenemedi. Sayfayı yenileyip tekrar deneyin.</p>
            )}
          </div>
        </>
      ) : null}
    </div>
  )
}
