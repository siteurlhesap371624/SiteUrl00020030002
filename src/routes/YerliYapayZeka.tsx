import { Link } from 'react-router-dom'
import { SeoHead } from '@/components/ui/SeoHead'
import { SeoGuideLayout } from '@/components/seo/SeoGuideLayout'
import { YERLI_YAPAY_ZEKA } from '@/content/seoGuides'

const MODEL_ROWS: { model: string; developer: string; focus: string; media: string; agent: string }[] = [
  {
    model: 'Qwen 3.8 Flash Next',
    developer: 'Qwen (Alibaba)',
    focus: 'Genel amaçlı, çok modlu',
    media: 'Görsel ve belge destekli',
    agent: 'Web araştırması ve agent modu aktif',
  },
  {
    model: 'Qwen3.6 (27B)',
    developer: 'Açık kaynak (Apache 2.0)',
    focus: 'Arka planda yedek model (seçilemez)',
    media: '—',
    agent: 'Qwen 3.8 Flash Next’e ulaşılamazsa devreye girer',
  },
  {
    model: 'Yedikule 1.4',
    developer: 'Karakuş Tech (Türkiye)',
    focus: 'Türkçe sohbet ve metin işleri',
    media: 'Ek dosya kapalı',
    agent: 'Sitede kapalı (yerli model deneyimi)',
  },
]

function ModelComparisonTable() {
  return (
    <figure className="mt-10">
      <figcaption className="text-[15px] font-semibold text-fg">Marul AI içinde sunulan modellerin karşılaştırması</figcaption>
      <div className="mt-3 overflow-x-auto rounded-[var(--radius-lg)] border border-[color:var(--color-border)]">
        <table className="w-full min-w-[42rem] border-collapse text-left text-[13.5px]">
          <caption className="sr-only">Marul AI modellerinin geliştirici, odak, görsel ve belge desteği ile agent yeteneklerinin karşılaştırması</caption>
          <thead>
            <tr className="bg-[color:var(--color-surface-2)] text-fg">
              <th scope="col" className="px-4 py-3 font-semibold">Model</th>
              <th scope="col" className="px-4 py-3 font-semibold">Geliştirici</th>
              <th scope="col" className="px-4 py-3 font-semibold">Odak</th>
              <th scope="col" className="px-4 py-3 font-semibold">Görsel / belge</th>
              <th scope="col" className="px-4 py-3 font-semibold">Agent ve web araştırması</th>
            </tr>
          </thead>
          <tbody>
            {MODEL_ROWS.map((row) => (
              <tr key={row.model} className="border-t border-[color:var(--color-border)] text-fg-muted">
                <th scope="row" className="px-4 py-3 font-medium text-fg">{row.model}</th>
                <td className="px-4 py-3">{row.developer}</td>
                <td className="px-4 py-3">{row.focus}</td>
                <td className="px-4 py-3">{row.media}</td>
                <td className="px-4 py-3">{row.agent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[13px] text-fg-dim">
        Türkiye’de geliştirilen diğer modeller için{' '}
        <Link to="/turkiye-yapay-zeka-modelleri" className="text-fg-muted underline underline-offset-4 hover:text-fg">
          Türkiye’de geliştirilen yapay zeka modelleri listesine
        </Link>{' '}
        bakabilirsiniz.
      </p>
    </figure>
  )
}

export default function YerliYapayZeka() {
  return (
    <>
      <SeoHead
        title="Yerli yapay zeka nedir? Türkiye’nin yerli yapay zeka modelleri"
        description="Yerli yapay zeka nedir, Türkiye’de hangi yerli yapay zeka modelleri geliştiriliyor? Yedikule 1.4 ve Marul AI modellerinin karşılaştırması ile kapsamlı rehber."
        path="/yerli-yapay-zeka"
      />
      <SeoGuideLayout guide={YERLI_YAPAY_ZEKA}>
        <ModelComparisonTable />
      </SeoGuideLayout>
    </>
  )
}
