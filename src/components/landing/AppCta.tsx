import { Check, Files, Radar, Smartphone, Globe } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { config } from '@/lib/config'

const ticks = [
  'Aynı hesap, web ile senkron geçmiş',
  'Kamera ile görsel, cihazda belge metni çıkarma',
  'Token bazlı günlük hak ve kota halkası',
]

export function AppCta() {
  return (
    <section className="py-24 md:py-28">
      <div className="container-content">
        <div className="relative overflow-hidden rounded-[32px] border border-white/[0.08] bg-[color:var(--color-surface)] noise">
          <div
            className="absolute inset-0 opacity-[0.6]"
            aria-hidden
            style={{
              background:
                'radial-gradient(60% 80% at 80% 0%, rgba(16,185,129,0.18) 0%, transparent 60%), radial-gradient(50% 80% at 0% 100%, rgba(99,102,241,0.18) 0%, transparent 60%)',
            }}
          />
          <div className="relative grid items-center gap-10 p-8 md:grid-cols-2 md:p-14">
            <div>
              <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-fg-dim">Her yerde Marul AI</p>
              <h2 className="mt-3 text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-[-0.025em]">
                Cebinizdeki yapay zeka asistanı.
              </h2>
              <p className="mt-4 max-w-md text-[15.5px] leading-relaxed text-fg-muted">
                Android uygulamamızla aynı hesabınız, aynı sohbet geçmişiniz; bildirimler, hızlı paylaşım menüsü ve
                Plus satın alma uygulamada hazır.
              </p>
              <ul className="mt-6 space-y-2.5">
                {ticks.map((t) => (
                  <li key={t} className="flex items-center gap-2.5 text-[14px] text-fg-muted">
                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[color:var(--color-brand)]/15 text-[color:var(--color-brand-hover)]">
                      <Check className="h-3 w-3" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href={config.playStoreUrl} target="_blank" rel="noreferrer">
                  <Button size="lg" leftIcon={<Smartphone className="h-4 w-4" />}>
                    Android için indir
                  </Button>
                </a>
                <Link to="/sohbet">
                  <Button size="lg" variant="outline" leftIcon={<Globe className="h-4 w-4" />}>
                    Tarayıcıda kullan
                  </Button>
                </Link>
              </div>
            </div>

            <div className="relative flex items-center justify-center md:justify-end">
              <span
                className="absolute right-[62%] top-6 z-10 hidden items-center gap-1.5 rounded-full border border-white/10 bg-black/70 px-3 py-1.5 text-[11px] font-medium text-fg shadow-lg backdrop-blur md:inline-flex"
                aria-hidden="true"
              >
                <Files className="h-3.5 w-3.5 text-[color:var(--color-brand-hover)]" />
                Görsel + belge
              </span>
              <span
                className="absolute bottom-16 right-[58%] z-10 hidden items-center gap-1.5 rounded-full border border-white/10 bg-black/70 px-3 py-1.5 text-[11px] font-medium text-fg shadow-lg backdrop-blur md:inline-flex"
                aria-hidden="true"
              >
                <Radar className="h-3.5 w-3.5 text-[color:var(--color-brand-hover)]" />
                Agent modu
              </span>

              <div className="relative w-[250px] rotate-2 rounded-[38px] border border-white/[0.12] bg-black shadow-[0_40px_90px_-24px_rgba(0,0,0,0.85)] transition-transform duration-500 hover:rotate-0">
                <div className="absolute left-1/2 top-2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-white/[0.06]" aria-hidden="true" />
                <div className="flex aspect-[9/19] flex-col overflow-hidden rounded-[38px] bg-[color:var(--color-bg)] px-3 pb-3 pt-10">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-fg-muted">Yeni sohbet</span>
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[9.5px] text-fg-muted">
                      Qwen 3.8 Flash Next
                    </span>
                  </div>
                  <div className="mt-5 flex flex-col gap-2.5 text-[11px]">
                    <div className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-white/[0.07] px-3 py-2 text-fg">
                      Bu ekran görüntüsündeki tabloyu özetler misin?
                    </div>
                    <div className="max-w-[92%] rounded-2xl rounded-bl-md bg-[color:var(--color-surface-2)] px-3 py-2 leading-relaxed text-fg-muted">
                      Tabii. Tablo üç dönemde de büyümeyi gösteriyor; en güçlü kalem hizmet gelirleri…
                    </div>
                  </div>
                  <div className="mt-auto flex items-center gap-2 rounded-full border border-white/[0.09] bg-[color:var(--color-surface)] px-3 py-2">
                    <span className="flex-1 text-[10.5px] text-fg-dim">Marul AI’ye sorun…</span>
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[color:var(--color-brand)] text-[9px] font-bold text-black">↑</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
