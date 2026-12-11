export function TypingDots() {
  return (
    <div className="flex items-center gap-2 py-1 text-[13px] text-fg-dim" role="status" aria-label="Düşünüyor">
      <span className="shimmer-text font-medium">Düşünüyor</span>
      <span className="flex items-center gap-1" aria-hidden="true">
        <span className="h-1.5 w-1.5 rounded-full bg-fg-muted animate-typing-dot" style={{ animationDelay: '0ms' }} />
        <span className="h-1.5 w-1.5 rounded-full bg-fg-muted animate-typing-dot" style={{ animationDelay: '120ms' }} />
        <span className="h-1.5 w-1.5 rounded-full bg-fg-muted animate-typing-dot" style={{ animationDelay: '240ms' }} />
      </span>
    </div>
  )
}
