import { SeoHead } from '@/components/ui/SeoHead'
import { SeoGuideLayout } from '@/components/seo/SeoGuideLayout'
import { TURK_YAPAY_ZEKA } from '@/content/seoGuides'

export default function TurkYapayZeka() {
  return (
    <>
      <SeoHead
        title="Türk yapay zeka asistanı · Türkçe konuşan yapay zeka Marul AI"
        description="Türk yapay zeka asistanı nedir? Türkiye’de geliştirilen, Türkçe’yi ana dil düzeyinde anlayan Marul AI; görsel ve belge destekli DeepSeek V4.1 Flash ve yerli Yedikule 1.4 ile agent modu."
        path="/turk-yapay-zeka"
      />
      <SeoGuideLayout guide={TURK_YAPAY_ZEKA} />
    </>
  )
}
