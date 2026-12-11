export const SITE_URL = 'https://marulai.com.tr'
export const SITE_NAME = 'Marul AI'
export const PUBLISHER = 'Karakuş Tech'
export const CONTACT_EMAIL = 'info@marulai.com.tr'
export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=ai.marul.com'
export const HUGGINGFACE_URL = 'https://huggingface.co/MarulAI'

export const BASE_TITLE = 'Marul AI · Yerli Yapay Zeka ve Türk Yapay Zeka Asistanı'
export const BASE_DESCRIPTION =
  'Marul AI, Karakuş Tech’in yerli Türk yapay zekasıdır: Qwen 3.8 Flash Next ve yerli Yedikule 1.4 ile Türkçe sohbet, görsel ve belge ekleme, agent ile web araştırması. Web ve Android’de ücretsiz başla.'

export const SOCIAL_PROFILES = [
  'https://www.youtube.com/@MarulAI_Resmi',
  'https://www.instagram.com/marulai.resmi/',
  'https://x.com/Marulai_resmi',
  PLAY_STORE_URL,
  HUGGINGFACE_URL,
]

export interface SeoRoute {
  path: string
  file: string
  title: string
  description: string
  priority: string
  changefreq: string
  breadcrumb?: string
}

export const SEO_ROUTES: SeoRoute[] = [
  {
    path: '/',
    file: 'index.html',
    title: BASE_TITLE,
    description: BASE_DESCRIPTION,
    priority: '1.0',
    changefreq: 'weekly',
  },
  {
    path: '/modeller',
    file: 'modeller.html',
    title: 'Modeller · Yedikule 1.4 · Marul AI',
    description:
      'Marul AI’ın yerli modeli Yedikule 1.4: Türkçe için sıfırdan eğitilmiş 202 milyon parametreli dil modeli. Teknik özellikler, düşünme ve araç kullanımı yetenekleri.',
    priority: '0.9',
    changefreq: 'monthly',
    breadcrumb: 'Modeller',
  },
  {
    path: '/modeller/yedikule',
    file: 'modeller/yedikule.html',
    title: 'Yedikule 1.4 · Türkçe için sıfırdan eğitilen yerli dil modeli',
    description:
      'Yedikule 1.4, Marul AI tarafından Türkçe için sıfırdan eğitilen 202 milyon parametreli yerli dil modelidir. Düşünme ve araç çağırma destekli; ağırlıkları Hugging Face üzerinde açıktır, kurum içinde veri dışarı çıkmadan yerel olarak çalıştırılabilir.',
    priority: '0.9',
    changefreq: 'monthly',
    breadcrumb: 'Yedikule 1.4',
  },
  {
    path: '/turkiye-yapay-zeka-modelleri',
    file: 'turkiye-yapay-zeka-modelleri.html',
    title: "Türkiye'de geliştirilen yapay zeka modelleri (2026 listesi)",
    description:
      "Türkiye'de geliştirilen yerli yapay zeka modelleri ve asistanları: Yedikule 1.4, Kumru, Cosmos, TURNA, Trendyol LLM ve diğerleri. Her modelin geliştiricisi, boyutu, lisansı ve kullanım alanı ile güncel liste.",
    priority: '0.9',
    changefreq: 'monthly',
    breadcrumb: "Türkiye'de yapay zeka modelleri",
  },
  {
    path: '/yerli-yapay-zeka',
    file: 'yerli-yapay-zeka.html',
    title: 'Yerli yapay zeka nedir? Türkiye’nin yerli yapay zeka modelleri · Marul AI',
    description:
      'Yerli yapay zeka nedir ve neden önemlidir? Türkiye’de geliştirilen yerli yapay zeka modelleri, Marul AI’ın yerli modeli Yedikule 1.4 ve modellerin karşılaştırması ile kapsamlı rehber.',
    priority: '0.95',
    changefreq: 'monthly',
    breadcrumb: 'Yerli yapay zeka',
  },
  {
    path: '/turk-yapay-zeka',
    file: 'turk-yapay-zeka.html',
    title: 'Türk yapay zeka asistanı · Türkçe konuşan yapay zeka Marul AI',
    description:
      'Türk yapay zeka asistanı nedir? Türkiye’de geliştirilen Marul AI; Türkçe’yi ana dil düzeyinde anlar, Qwen 3.8 Flash Next ile görsel-belge ekleme ve agent görevleri sunar, yerli Yedikule 1.4’ü içerir.',
    priority: '0.95',
    changefreq: 'monthly',
    breadcrumb: 'Türk yapay zeka asistanı',
  },
  {
    path: '/yapay-zeka-asistani',
    file: 'yapay-zeka-asistani.html',
    title: 'Yapay zeka asistanı nedir? Nasıl çalışır, ne işe yarar? · Marul AI',
    description:
      'Yapay zeka asistanı, agent modu ve büyük dil modeli (LLM) nedir? Marul AI ile sohbet, web araştırması, görsel ve belge ekleme ile dosya üretiminin adım adım rehberi.',
    priority: '0.9',
    changefreq: 'monthly',
    breadcrumb: 'Yapay zeka asistanı',
  },
  {
    path: '/sss',
    file: 'sss.html',
    title: 'Sık sorulan sorular · Marul AI',
    description:
      'Marul AI hakkında sık sorulan sorular: ücretsiz mi, hangi modelleri kullanıyor, verileriniz nasıl korunuyor, agent modu ne yapar, Plus neler sunar.',
    priority: '0.8',
    changefreq: 'monthly',
    breadcrumb: 'Sık sorulan sorular',
  },
  {
    path: '/fiyatlandirma',
    file: 'fiyatlandirma.html',
    title: 'Fiyatlandırma · Ücretsiz ve Plus planları · Marul AI',
    description:
      'Marul AI ücretsiz planı ile aylık Plus aboneliğinin karşılaştırması: günlük kullanım hakları, agent görevleri, görsel ve belge ekleme ile web araştırması hakları.',
    priority: '0.8',
    changefreq: 'monthly',
    breadcrumb: 'Fiyatlandırma',
  },
  {
    path: '/hakkimizda',
    file: 'hakkimizda.html',
    title: 'Hakkımızda · Marul AI ve Karakuş Tech',
    description:
      'Marul AI, Karakuş Tech tarafından Türkiye’de geliştirilen bağımsız bir yapay zeka asistanıdır. Misyonumuz, yaklaşımımız ve ekibimiz hakkında.',
    priority: '0.7',
    changefreq: 'monthly',
    breadcrumb: 'Hakkımızda',
  },
  {
    path: '/iletisim',
    file: 'iletisim.html',
    title: 'İletişim · Marul AI',
    description:
      'Marul AI ile iletişime geçin: destek ve iş birliği için e-posta, KVKK talepleri ve resmi sosyal medya hesapları.',
    priority: '0.6',
    changefreq: 'monthly',
    breadcrumb: 'İletişim',
  },
  {
    path: '/baglantilar',
    file: 'baglantilar.html',
    title: 'Bağlantılar · Marul AI resmi hesapları',
    description:
      'Marul AI resmi bağlantıları: web uygulaması, Google Play üzerindeki Android uygulaması ve doğrulanmış sosyal medya hesapları.',
    priority: '0.5',
    changefreq: 'monthly',
    breadcrumb: 'Bağlantılar',
  },
  {
    path: '/sartlar',
    file: 'sartlar.html',
    title: 'Kullanım koşulları · Marul AI',
    description:
      'Marul AI kullanım koşulları: üyelik, yapay zeka çıktılarının niteliği, kullanım kuralları, Sosyal bölüm, Plus satın alımı, sorumluluk ve uyuşmazlık hükümleri.',
    priority: '0.3',
    changefreq: 'yearly',
    breadcrumb: 'Kullanım koşulları',
  },
  {
    path: '/gizlilik',
    file: 'gizlilik.html',
    title: 'Gizlilik politikası · Marul AI',
    description:
      'Marul AI gizlilik politikası: hangi verileri işlediğimiz, yapay zeka modellerine neyin iletildiği, verilerin aktarıldığı hizmet sağlayıcılar, saklama süreleri, haklarınız ve hesap silme.',
    priority: '0.3',
    changefreq: 'yearly',
    breadcrumb: 'Gizlilik politikası',
  },
  {
    path: '/kvkk',
    file: 'kvkk.html',
    title: 'KVKK aydınlatma metni · Marul AI',
    description:
      'Marul AI KVKK aydınlatma metni: veri sorumlusu, işlenen kişisel veriler, işleme amaçları ve hukuki sebepler, aktarım, saklama ve KVKK 11. madde kapsamındaki haklar ile başvuru yöntemi.',
    priority: '0.3',
    changefreq: 'yearly',
    breadcrumb: 'KVKK',
  },
  {
    path: '/acik-riza',
    file: 'acik-riza.html',
    title: 'Açık rıza metni · Marul AI',
    description:
      'Sohbet içeriklerinin Marul AI dil modellerinin geliştirilmesinde kullanılmasına ilişkin isteğe bağlı açık rızanın kapsamı, güvenceler ve rızanın geri alınması.',
    priority: '0.2',
    changefreq: 'yearly',
    breadcrumb: 'Açık rıza metni',
  },
  {
    path: '/cerez-politikasi',
    file: 'cerez-politikasi.html',
    title: 'Çerez ve yerel depolama politikası · Marul AI',
    description:
      'Marul AI internet sitesinde kullanılan zorunlu yerel depolama kayıtları ve güvenlik çerezleri. Reklam, analiz veya izleme çerezi kullanılmaz.',
    priority: '0.2',
    changefreq: 'yearly',
    breadcrumb: 'Çerez politikası',
  },
  {
    path: '/plus-satis-sozlesmesi',
    file: 'plus-satis-sozlesmesi.html',
    title: 'Plus ön bilgilendirme formu ve mesafeli satış sözleşmesi · Marul AI',
    description:
      'Marul AI Plus satın alımına ilişkin ön bilgilendirme formu ve mesafeli satış sözleşmesi: satıcı bilgileri, fiyat, ödeme, ifa, cayma hakkı istisnası ve uyuşmazlık çözümü.',
    priority: '0.2',
    changefreq: 'yearly',
    breadcrumb: 'Plus satış sözleşmesi',
  },
  {
    path: '/yasal-arsiv',
    file: 'yasal-arsiv.html',
    title: 'Yasal metin arşivi · Marul AI',
    description: 'Marul AI kullanım şartları, gizlilik politikası ve KVKK aydınlatma metninin önceki sürümleri.',
    priority: '0.1',
    changefreq: 'yearly',
    breadcrumb: 'Yasal metin arşivi',
  },
]

export function findSeoRoute(path: string): SeoRoute | undefined {
  return SEO_ROUTES.find((route) => route.path === path)
}

export interface ShellRoute {
  path: string
  file: string
  title: string
}

export const SHELL_ROUTES: ShellRoute[] = [
  { path: '/sohbet', file: 'sohbet.html', title: 'Sohbet · Marul AI' },
  { path: '/forum', file: 'forum.html', title: 'Sosyal · Marul AI' },
  { path: '/giris', file: 'giris.html', title: 'Giriş yap · Marul AI' },
  { path: '/kayit', file: 'kayit.html', title: 'Hesap oluştur · Marul AI' },
]
