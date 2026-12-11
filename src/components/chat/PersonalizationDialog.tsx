import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Info, LogIn, Plus, Sparkles } from 'lucide-react'
import { Dialog } from '@/components/ui/Dialog'
import { Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { personalizationApi, ApiError } from '@/lib/api'
import { useAuthStore } from '@/lib/store/auth'
import { useUIStore } from '@/lib/store/ui'
import { LIMITS } from '@/lib/config'
import { cn } from '@/lib/utils'

const examples = [
  'Samimi ve doğrudan konuş, gereksiz uzatma.',
  'Profesyonel ton kullan, üst düzey iş yazışmaları için.',
  'Cevapları madde madde ver ve örneklerle açıkla.',
  'Türkçe karakterleri her zaman doğru kullan.',
]

interface PersonalizationDialogProps {
  open: boolean
  onClose: () => void
}

export function PersonalizationDialog({ open, onClose }: PersonalizationDialogProps) {
  const user = useAuthStore((s) => s.user)
  const [value, setValue] = useState('')
  const initialRef = useRef('')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const toast = useUIStore((s) => s.toast)

  const dirty = value !== initialRef.current
  const usage = Math.min(100, Math.round((value.length / LIMITS.personalizationMax) * 100))

  useEffect(() => {
    if (!open) return
    setLoading(true)
    personalizationApi
      .get()
      .then((res) => {
        setValue(res.systemPrompt ?? '')
        initialRef.current = res.systemPrompt ?? ''
      })
      .catch(() => {
        setValue('')
        initialRef.current = ''
      })
      .finally(() => setLoading(false))
  }, [open])

  const handleSave = async () => {
    setSaving(true)
    try {
      await personalizationApi.save(value)
      initialRef.current = value
      toast('Kişiselleştirme kaydedildi', { variant: 'success' })
      onClose()
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Kaydedilemedi'
      toast(msg, { variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  const handleClear = async () => {
    if (!value) {
      onClose()
      return
    }
    setSaving(true)
    try {
      await personalizationApi.clear()
      setValue('')
      initialRef.current = ''
      toast('Kişiselleştirme temizlendi', { variant: 'success' })
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'İşlem başarısız'
      toast(msg, { variant: 'error' })
    } finally {
      setSaving(false)
    }
  }

  if (!user) {
    return (
      <Dialog open={open} onClose={onClose} title="Kişiselleştirme" size="sm">
        <div className="space-y-4 text-center">
          <p className="text-[14px] leading-relaxed text-fg-muted">
            Kişiselleştirme talimatınız hesabınıza kaydedilir ve tüm sohbetlerinizde geçerli olur. Devam etmek için
            giriş yapın.
          </p>
          <Link to="/giris" onClick={onClose} className="block">
            <Button full leftIcon={<LogIn className="h-4 w-4" />}>
              Giriş yap
            </Button>
          </Link>
        </div>
      </Dialog>
    )
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Kişiselleştirme"
      description="Marul AI’nin size nasıl hitap edeceğini ve cevaplarını nasıl şekillendireceğini söyleyin."
      size="lg"
      footer={
        <div className="flex items-center justify-between gap-2">
          <span className={cn('text-[12px] text-fg-dim transition-opacity', dirty ? 'opacity-100' : 'opacity-0')}>
            Kaydedilmemiş değişiklik var
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={handleClear} disabled={loading || saving}>
              Temizle
            </Button>
            <Button onClick={handleSave} loading={saving} disabled={loading || !dirty} leftIcon={<Sparkles className="h-4 w-4" />}>
              Kaydet
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex gap-3 rounded-[var(--radius-lg)] border border-white/[0.07] bg-white/[0.02] p-4">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[color:var(--color-brand)]/12 text-[color:var(--color-brand-hover)]">
            <Info className="h-4 w-4" />
          </span>
          <p className="text-[12.5px] leading-relaxed text-fg-muted">
            Talimatınız yalnızca <strong className="text-fg">ton, format ve odak</strong> belirler; güvenlik ve doğruluk
            kurallarını asla değiştirmez. Qwen 3.8 Flash Next sohbetlerinde uygulanır; Yedikule 1.4 sohbetlerinde etkisi
            yoktur.
          </p>
        </div>

        <div>
          <Textarea
            rows={5}
            maxLength={LIMITS.personalizationMax}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Örneğin: Bana her zaman 'siz' diye hitap et, cevapları kısa tut…"
          />
          <div className="mt-2 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
              <div
                className={cn(
                  'h-full rounded-full transition-all duration-300',
                  usage >= 95 ? 'bg-[color:var(--color-danger)]' : usage >= 75 ? 'bg-[color:var(--color-warn)]' : 'bg-[color:var(--color-brand)]',
                )}
                style={{ width: `${usage}%` }}
              />
            </div>
            <span className="shrink-0 text-[11.5px] tabular-nums text-fg-dim">
              {value.length} / {LIMITS.personalizationMax}
            </span>
          </div>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-fg-dim">Hızlı örnekler</p>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {examples.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => setValue((v) => (v.trim() ? `${v.trim()}\n${e}` : e))}
                className="group flex items-start gap-2 rounded-[var(--radius-md)] border border-white/[0.07] bg-white/[0.02] px-3 py-2.5 text-left text-[12.5px] leading-relaxed text-fg-muted transition-all hover:border-[color:var(--color-brand)]/35 hover:bg-[color:var(--color-brand)]/[0.05] hover:text-fg"
              >
                <Plus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-fg-dim transition-colors group-hover:text-[color:var(--color-brand-hover)]" />
                {e}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Dialog>
  )
}
