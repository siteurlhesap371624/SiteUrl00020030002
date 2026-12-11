import { SeoHead } from '@/components/ui/SeoHead'
import { SeoGuideLayout } from '@/components/seo/SeoGuideLayout'
import { YAPAY_ZEKA_ASISTANI } from '@/content/seoGuides'

export default function YapayZekaAsistani() {
  return (
    <>
      <SeoHead
        title="Yapay zeka asistanı nedir? Nasıl çalışır, ne işe yarar?"
        description="Yapay zeka asistanı nedir, agent modu ve büyük dil modeli (LLM) ne demektir? Marul AI ile sohbet, web araştırması, görsel ve belge ekleme rehberi."
        path="/yapay-zeka-asistani"
      />
      <SeoGuideLayout guide={YAPAY_ZEKA_ASISTANI} />
    </>
  )
}
