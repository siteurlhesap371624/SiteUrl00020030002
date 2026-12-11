import { Gauge, Sparkles } from 'lucide-react'
import { Dialog } from '@/components/ui/Dialog'
import { Button } from '@/components/ui/Button'
import type { LimitHit } from '@/lib/store/chat'
import { formatResetAt, formatResetCountdown } from '@/lib/utils'

interface LimitDialogProps {
  hit: LimitHit | null
  onClose: () => void
  onUpgrade: () => void
}

const TITLES: Record<string, string> = {
  output: 'Günlük kullanım hakkınız doldu',
  agent: 'Günlük agent hakkınız doldu',
  images: 'Görsel hakkınız doldu',
  documents: 'Belge hakkınız doldu',
}

export function LimitDialog({ hit, onClose, onUpgrade }: LimitDialogProps) {
  const quota = hit?.quota ?? null
  const isPremium = Boolean(quota?.isPremium)
  const title = TITLES[hit?.kind || 'output'] || 'Kullanım sınırına ulaştınız'

  return (
    <Dialog
      open={Boolean(hit)}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Kapat
          </Button>
          {!isPremium ? (
            <Button
              size="sm"
              leftIcon={<Sparkles className="h-4 w-4" />}
              onClick={() => {
                onClose()
                onUpgrade()
              }}
            >
              Plus’a yükselt
            </Button>
          ) : null}
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[color:var(--color-warn)]/30 bg-[color:var(--color-warn)]/10 text-[color:var(--color-warn)]">
            <Gauge className="h-5 w-5" />
          </span>
          <p className="text-[13.5px] leading-relaxed text-fg-muted">{hit?.message}</p>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[color:var(--color-border)] bg-[color:var(--color-surface-2)] px-4 py-3 text-[13px] leading-relaxed">
          <p className="text-fg">
            Hakkınız <strong>{formatResetAt(hit?.resetsAt || quota?.resetsAt)}</strong> tarihinde yenilenecek.
          </p>
          <p className="mt-0.5 text-fg-dim">{formatResetCountdown(hit?.resetsAt || quota?.resetsAt)}</p>
          {!isPremium ? (
            <p className="mt-2 text-fg-dim">
              Plus ile günlük hakkınız katlanır; beklemenize gerek kalmadan devam edebilirsiniz.
            </p>
          ) : null}
        </div>
      </div>
    </Dialog>
  )
}
