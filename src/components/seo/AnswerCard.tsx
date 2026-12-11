import { useState } from 'react'
import { Check, Copy, Zap } from 'lucide-react'
import { copyToClipboard } from '@/lib/utils'
import { cn } from '@/lib/utils'

// AEO answer block: a question and a self-contained short answer that both
// humans and answer engines can lift as-is. The visible text is identical to
// the FAQ/answer data used for JSON-LD, so extraction stays faithful.
export function AnswerCard({ question, answer }: { question: string; answer: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const ok = await copyToClipboard(`${question}\n\n${answer}`)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    }
  }

  return (
    <article className="answer-card relative overflow-hidden rounded-[var(--radius-lg)] border border-[color:var(--color-brand)]/25 bg-[linear-gradient(180deg,rgba(16,185,129,0.07),rgba(16,185,129,0.015))] p-5">
      <span className="absolute left-0 top-0 h-full w-[3px] bg-[color:var(--color-brand)]" aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[color:var(--color-brand-hover)]">
          <Zap className="h-3.5 w-3.5" />
          Kısa cevap
        </p>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Cevabı kopyala"
          title="Cevabı kopyala"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-fg-dim transition-colors hover:bg-white/[0.06] hover:text-fg"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[color:var(--color-brand-hover)]" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
      <h3 className="mt-2 text-[16px] font-semibold tracking-[-0.01em] text-fg">{question}</h3>
      <p className={cn('answer-card__text mt-1.5 text-[14.5px] leading-relaxed text-fg-muted')}>{answer}</p>
    </article>
  )
}
