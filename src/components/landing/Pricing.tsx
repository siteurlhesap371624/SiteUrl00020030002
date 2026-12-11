import { Link } from 'react-router-dom'
import { Check, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { config } from '@/lib/config'
import { cn } from '@/lib/utils'

interface Plan {
  name: string
  badge?: string
  price: string
  period: string
  description: string
  ctaLabel: string
  ctaHref: string
  external?: boolean
  highlight?: boolean
  premium?: boolean
  features: string[]
  footnote?: string
}

const plans: Plan[] = [
  {
    name: 'Misafir',
    price: '0',
    period: 'TL',
    description: 'Hesap oluşturmadan denemek için.',
    ctaLabel: 'Hemen dene',
    ctaHref: '/sohbet',
    features: ['Sınırlı misafir soru hakkı', 'Tüm modellere erişim', 'Günde 1 görsel + 1 belge hakkı', 'Konuşma geçmişi cihazınızda'],
    footnote: 'Limit dolunca ücretsiz hesap oluşturun.',
  },
  {
    name: 'Ücretsiz',
    badge: 'Tavsiye edilen',
    price: '0',
    period: 'TL',
    description: 'Her gün yenilenen kullanım hakkıyla günlük işleriniz için.',
    ctaLabel: 'Hesap oluştur',
    ctaHref: '/kayit',
    highlight: true,
    features: [
      'Token bazlı günlük kullanım hakkı',
      'Sınırsız sohbet oluşturma',
      'Konuşma geçmişi senkron',
      'Kişiselleştirme talimatı',
      'Her gün agent görevi çalıştırma',
      'Görsel ve belge ekleme',
      'Web araması ve agent modu',
    ],
  },
  {
    name: 'Plus',
    badge: '2 kat hak',
    price: '169,99',
    period: 'TL / ay',
    description: 'Ücretsiz plandan 2 kat daha fazla günlük kullanım hakkı; yoğun kullanım için.',
    ctaLabel: 'Uygulamada satın al',
    ctaHref: config.playStoreUrl,
    external: true,
    premium: true,
    features: [
      'Ücretsiz plandan 2 kat daha fazla günlük kullanım hakkı',
      'Çok daha fazla agent görevi',
      'Görsel ve belgede artırılmış haklar',
      'Aylık abonelik — istediğiniz an iptal edin',
      'Birebir e-posta desteği',
    ],
    footnote: 'Aylık aboneliktir; Google Play üzerinden yönetilir. Şu an yalnızca Android uygulaması üzerinden satın alınabilir. İptal, dönem sonuna kadar haklarınızı etkilemez.',
  },
]

export function Pricing() {
  return (
    <section id="pricing" className="py-24 md:py-28">
      <div className="container-content">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-[12px] font-semibold tracking-[0.12em] uppercase text-fg-dim">Fiyatlandırma</p>
          <h2 className="mt-3 text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold tracking-[-0.025em]">
            Şeffaf, basit, abartısız.
          </h2>
          <p className="mt-4 text-[15.5px] text-fg-muted leading-relaxed">
            Hiçbir gizli ücret yok. Çoğu kullanıcı ücretsiz planla tüm günü rahatlıkla geçirir.
          </p>
        </Reveal>

        <div className="mt-14 grid auto-rows-fr items-stretch gap-4 lg:grid-cols-3 lg:gap-5">
          {plans.map((p, i) => (
            <Reveal key={p.name} delay={i * 90} className="h-full">
              <div
                className={cn(
                  'relative flex h-full flex-col rounded-[28px] border p-7 transition-all duration-300',
                  p.premium
                    ? 'border-[color:var(--color-brand)]/45 bg-[linear-gradient(180deg,rgba(16,185,129,0.10),rgba(16,185,129,0.015)_55%)] shadow-[0_24px_70px_-24px_rgba(16,185,129,0.35)] lg:-translate-y-2'
                    : p.highlight
                      ? 'border-white/[0.12] bg-[color:var(--color-surface-2)] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.8)]'
                      : 'border-white/[0.07] bg-[color:var(--color-surface)] hover:border-white/[0.12]',
                )}
              >
                {p.badge ? (
                  <span
                    className={cn(
                      'absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10.5px] font-semibold tracking-wide',
                      p.premium
                        ? 'bg-[color:var(--color-brand)] text-black'
                        : 'border border-white/10 bg-[color:var(--color-surface-3)] text-fg',
                    )}
                  >
                    {p.premium ? <Sparkles className="h-3 w-3" /> : null}
                    {p.badge}
                  </span>
                ) : null}

                <h3 className="text-[17px] font-semibold tracking-[-0.01em]">{p.name}</h3>
                <p className="mt-1.5 min-h-[2.6em] text-[13px] leading-relaxed text-fg-muted">{p.description}</p>

                <div className="mt-5 flex items-baseline gap-1.5">
                  <span className="text-[36px] font-semibold tracking-[-0.03em] leading-none">{p.price}</span>
                  <span className="text-[13px] text-fg-muted">{p.period}</span>
                </div>

                <ul className="mt-6 space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[13.5px]">
                      <span
                        className={cn(
                          'mt-0.5 inline-flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full',
                          p.premium ? 'bg-[color:var(--color-brand)]/20 text-[color:var(--color-brand-hover)]' : 'bg-white/[0.06] text-[color:var(--color-brand-hover)]',
                        )}
                      >
                        <Check className="h-3 w-3" />
                      </span>
                      <span className="text-fg-muted leading-relaxed">{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-8">
                  {p.external ? (
                    <a href={p.ctaHref} target="_blank" rel="noreferrer" className="block">
                      <Button variant={p.premium ? 'primary' : 'outline'} full>
                        {p.ctaLabel}
                      </Button>
                    </a>
                  ) : (
                    <Link to={p.ctaHref} className="block">
                      <Button variant={p.highlight ? 'primary' : 'outline'} full>
                        {p.ctaLabel}
                      </Button>
                    </Link>
                  )}
                  <p className="mt-3 min-h-[3.4em] text-[11.5px] leading-relaxed text-fg-dim">{p.footnote ?? ''}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
