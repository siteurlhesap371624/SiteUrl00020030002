import { Link } from 'react-router-dom'
import { ArrowRight, ChevronRight } from 'lucide-react'
import { List, Section } from '@/components/legal/LegalPage'
import { AnswerCard } from './AnswerCard'
import { SEO_GUIDES, type SeoGuideData } from '@/content/seoGuides'
import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

interface SeoGuideLayoutProps {
  guide: SeoGuideData
  children?: ReactNode
}

export function SeoGuideLayout({ guide, children }: SeoGuideLayoutProps) {
  return (
    <div className="container-content py-20 md:py-28">
      <div className="max-w-3xl">
        <nav aria-label="Sayfa yolu" className="print:hidden">
          <ol className="flex flex-wrap items-center gap-1 text-[12.5px] text-fg-dim">
            <li>
              <Link to="/" className="hover:text-fg">Ana sayfa</Link>
            </li>
            <li className="inline-flex items-center gap-1">
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Rehberler</span>
            </li>
            <li className="inline-flex items-center gap-1" aria-current="page">
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-fg-muted">{guide.eyebrow.replace(' rehberi', '')}</span>
            </li>
          </ol>
        </nav>

        <div className="mt-10 flex flex-wrap gap-2 print:hidden" aria-label="İlgili rehberler">
          {SEO_GUIDES.map((g) => (
            <Link
              key={g.slug}
              to={g.slug}
              aria-current={g.slug === guide.slug ? 'page' : undefined}
              className={cn(
                'rounded-full border px-3 py-1.5 text-[12.5px] transition-colors',
                g.slug === guide.slug
                  ? 'border-[color:var(--color-brand)]/40 bg-[color:var(--color-brand)]/10 text-[color:var(--color-brand-hover)]'
                  : 'border-[color:var(--color-border)] text-fg-muted hover:border-[color:var(--color-border-strong)] hover:text-fg',
              )}
            >
              {g.eyebrow.replace(' rehberi', '')}
            </Link>
          ))}
        </div>

        <p className="mt-10 text-[12px] font-semibold tracking-[0.12em] uppercase text-fg-dim">{guide.eyebrow}</p>
        <h1 className="mt-3 text-[clamp(2rem,4.5vw,3.1rem)] font-semibold tracking-[-0.03em] leading-[1.08]">{guide.h1}</h1>
        <p className="mt-5 text-[16px] leading-relaxed text-fg-muted">{guide.intro}</p>
        <p className="mt-4 text-[12.5px] text-fg-dim">
          Son güncelleme: {guide.updatedLabel} · Marul AI editör ekibi
        </p>

        <div className="mt-10 space-y-3" aria-label="Kısa cevaplar">
          {guide.answerCards.map((card) => (
            <AnswerCard key={card.question} question={card.question} answer={card.shortAnswer} />
          ))}
        </div>

        {children}

        <div className="prose-legal mt-12 space-y-10">
          {guide.sections.map((section, index) => (
            <Section key={section.id} id={section.id} number={index + 1} title={section.heading}>
              {section.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {section.bullets && section.bullets.length > 0 ? <List items={section.bullets} /> : null}
            </Section>
          ))}

          <Section id="sik-sorulanlar" title="Sık sorulan sorular">
            <div className="space-y-2.5">
              {guide.faqs.map((faq) => (
                <details
                  key={faq.q}
                  className="group rounded-[var(--radius-md)] border border-[color:var(--color-border)] bg-[color:var(--color-surface)] px-4 py-3 open:bg-[color:var(--color-surface-2)]"
                >
                  <summary className="cursor-pointer list-none text-[15px] font-medium text-fg marker:hidden [&::-webkit-details-marker]:hidden">
                    {faq.q}
                  </summary>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-fg-muted">{faq.a}</p>
                </details>
              ))}
            </div>
          </Section>
        </div>

        <div className="mt-14 rounded-[var(--radius-xl)] border border-[color:var(--color-brand)]/30 bg-[linear-gradient(120deg,rgba(16,185,129,0.08),transparent_55%)] p-6 md:p-8">
          <h2 className="text-[20px] font-semibold tracking-[-0.01em]">Marul AI’ı hemen deneyin</h2>
          <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-fg-muted">
            Türkçe yapay zeka asistanınızı tarayıcıdan başlatın: DeepSeek V4.1 Flash ile görsel ve belge ekleyin, agent
            moduyla araştırma ve dosya üretimini yaptırın. Günlük kullanım hakkı token bazlıdır ve her gün yenilenir.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <Link
              to="/sohbet"
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] bg-[color:var(--color-brand)] px-4 py-2.5 text-[14px] font-semibold text-black transition-colors hover:bg-[color:var(--color-brand-hover)]"
            >
              Sohbete başla
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/fiyatlandirma"
              className="inline-flex items-center gap-1.5 rounded-[var(--radius-md)] border border-[color:var(--color-border-strong)] px-4 py-2.5 text-[14px] font-medium text-fg transition-colors hover:bg-white/[0.04]"
            >
              Planları gör
            </Link>
          </div>
        </div>

        <nav aria-label="İlgili sayfalar" className="mt-10 flex flex-wrap gap-x-5 gap-y-2 text-[13.5px]">
          <Link to="/turkiye-yapay-zeka-modelleri" className="text-fg-muted underline-offset-4 hover:text-fg hover:underline">
            Türkiye’de geliştirilen yapay zeka modelleri
          </Link>
          <Link to="/modeller" className="text-fg-muted underline-offset-4 hover:text-fg hover:underline">
            Marul AI modelleri
          </Link>
          <Link to="/modeller/yedikule" className="text-fg-muted underline-offset-4 hover:text-fg hover:underline">
            Yedikule 1.4 yerli dil modeli
          </Link>
          <Link to="/sss" className="text-fg-muted underline-offset-4 hover:text-fg hover:underline">
            Sık sorulan sorular
          </Link>
        </nav>
      </div>
    </div>
  )
}
