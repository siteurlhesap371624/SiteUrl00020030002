import { useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { MODELS } from '@/lib/config'
import { useChatStore } from '@/lib/store/chat'
import { cn } from '@/lib/utils'

export function ModelSelector() {
  const model = useChatStore((s) => s.model)
  const setModel = useChatStore((s) => s.setModel)
  const isSending = useChatStore((s) => s.isSending)
  const [open, setOpen] = useState(false)

  const current = MODELS.find((m) => m.id === model) ?? MODELS[0]

  return (
    <div className="relative">
      <button
        type="button"
        disabled={isSending}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        title="Model değiştir"
        className={cn(
          'inline-flex h-9 items-center gap-1.5 rounded-full border border-[color:var(--color-border)] bg-white/[0.03] px-3.5 text-[13.5px] font-medium text-fg transition-colors hover:border-[color:var(--color-border-strong)] hover:bg-white/[0.05]',
          isSending && 'cursor-not-allowed opacity-60',
        )}
      >
        <span className="max-w-[11rem] truncate sm:max-w-none">{current.name}</span>
        <ChevronDown className={cn('h-4 w-4 shrink-0 text-fg-dim transition-transform duration-200', open && 'rotate-180')} />
      </button>

      {open ? (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden="true" />
          <div
            role="menu"
            className="fixed left-1/2 top-[4.25rem] z-50 max-h-[70dvh] w-[min(20rem,calc(100vw-1.5rem))] -translate-x-1/2 overflow-y-auto rounded-[var(--radius-lg)] border border-[color:var(--color-border-strong)] bg-[color:var(--color-surface-2)] p-1.5 shadow-[var(--shadow-pop)] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[20rem] sm:translate-x-0"
          >
            {MODELS.map((m) => {
              const active = m.id === model
              return (
                <button
                  key={m.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setModel(m.id)
                    setOpen(false)
                  }}
                  className={cn(
                    'flex w-full items-start gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-left transition-colors',
                    active ? 'bg-white/[0.06]' : 'hover:bg-white/[0.04]',
                  )}
                >
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="text-[13.5px] font-semibold text-fg">{m.name}</span>
                      <span className="rounded-full border border-[color:var(--color-brand)]/30 bg-[color:var(--color-brand)]/10 px-1.5 py-px text-[10px] font-medium text-[color:var(--color-brand-hover)]">
                        {m.badge}
                      </span>
                    </span>
                    <span className="mt-0.5 block text-[11px] tracking-wide text-fg-dim">{m.tagline}</span>
                    <span className="mt-1 block text-[12px] leading-relaxed text-fg-muted">{m.description}</span>
                  </span>
                  {active ? <Check className="mt-1 h-4 w-4 shrink-0 text-[color:var(--color-brand-hover)]" /> : null}
                </button>
              )
            })}
          </div>
        </>
      ) : null}
    </div>
  )
}
