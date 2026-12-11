// Editorial guide content for the Turkish AI topic cluster.
// The same data drives the visible page, FAQPage JSON-LD and llms.txt, so
// what search engines and AI assistants extract always matches the page.

export interface AnswerCardData {
  question: string
  shortAnswer: string
}

export interface GuideSectionData {
  id: string
  heading: string
  paragraphs: string[]
  bullets?: string[]
}

export interface GuideFaqData {
  q: string
  a: string
}

export interface SeoGuideData {
  slug: string
  eyebrow: string
  h1: string
  intro: string
  updatedLabel: string
  answerCards: AnswerCardData[]
  sections: GuideSectionData[]
  faqs: GuideFaqData[]
}

export const GUIDE_UPDATED_LABEL = '11 Aralık 2026'

export const YERLI_YAPAY_ZEKA: SeoGuideData = {
  slug: '/yerli-yapay-zeka',
  eyebrow: 'Yerli yapay zeka rehberi',
  h1: 'Yerli yapay zeka nedir? Türkiye’nin yerli yapay zeka modelleri',
  intro:
    'Yerli yapay zeka; modeli, verisi ve altyapısı Türkiye’de geliştirilen yapay zeka sistemleri için kullanılan genel bir ifadedir. Bu rehberde yerli yapay zekanın ne anlama geldiğini, Türkiye’de geliştirilen modelleri ve Marul AI’ın kendi yerli modeli Yedikule 1.4’ü tek yerden anlatıyoruz.',
  updatedLabel: GUIDE_UPDATED_LABEL,
  answerCards: [
    {
      question: 'Yerli yapay zeka nedir?',
      shortAnswer:
        'Yerli yapay zeka, geliştiricisi Türkiye’de bulunan ve modeli Türkiye’de eğitilen ya da en azından Türkiye merkezli bir ekip tarafından geliştirilen yapay zeka sistemidir. “Yerlilık” ölçütü; modelin eğitimi, verisi, ağırlıklarının şeffaflığı ve altyapının kontrolüyle birlikte değerlendirilir.',
    },
    {
      question: 'Türkiye’nin yerli yapay zeka modeli hangisidir?',
      shortAnswer:
        'Türkiye’de geliştirilen yerli modeller arasında Marul AI’ın Türkçe için sıfırdan eğittiği Yedikule 1.4 öne çıkar. Bunun dışında Kumru, Cosmos, TURNA ve Trendyol LLM gibi farklı ekiplerin modelleri de bulunur; güncel ve karşılaştırmalı liste Türkiye’de geliştirilen yapay zeka modelleri sayfasında tutulur.',
    },
    {
      question: 'Yerli yapay zeka neden önemlidir?',
      shortAnswer:
        'Yerli modeller; Türkçe’nin yapısına uygun eğitim, yerel dil ve kültür bağlamı, veri gizliliğinin kendi altyapıda tutulması ve dışa bağımlılığın azalması gibi avantajlar sağlar. Ayrıca ağırlıkları açık modeller, kurum içinde veri dışarı çıkmadan yerel olarak da çalıştırılabilir.',
    },
  ],
  sections: [
    {
      id: 'tanım',
      heading: '“Yerli” ne demektir? Ölçütler',
      paragraphs: [
        '“Yerli yapay zeka” ifadesi tek bir resmi tanıma sahip değildir; genellikle şu ölçütlerin birlikte varlığı kastedilir: modeli geliştiren ekip Türkiye’de yerleşik bir geliştirici ya da şirket olmalıdır, model bu ekip tarafından eğitilmiş veya ince ayarlanmış olmalıdır, eğitim verisinin en azından önemli bir bölümü Türkçe ve Türkiye bağlamlı kaynaklardan derlenmelidir.',
        'Bir diğer ölçüt şeffaflıktır. Modelin parametre sayısı, eğitim yöntemi ve ağırlıklarının erişilebilirliği açıkça paylaşılıyorsa, dışarıdan doğrulanabilir bir “yerlilik”ten söz etmek daha anlamlıdır. Marul AI’da bu anlayışla, kendi modelimiz Yedikule 1.4’ün ağırlıkları Hugging Face üzerinde herkese açık yayımlanır.',
        'Son ölçüt altyapıdır: Modelin kendi sunucularımızda çalışması, verilerin üçüncü taraf bir tünelden geçmeden işlenmesi ve gizlilik politikasının açıkça yazılması, yerli bir yapay zeka hizmetinin güvenilirliğini belirleyen unsurlardandır.',
      ],
    },
    {
      id: 'turkiye-modelleri',
      heading: 'Türkiye’de geliştirilen yapay zeka modelleri',
      paragraphs: [
        'Türkiye’de yapay zeka modeli geliştiren çok sayıda ekip ve şirket bulunuyor. Bu modellerin bir kısmı genel amaçlı dil modelleri, bir kısmı Türkçe odaklı, bir kısmı da belirli sektörlere yönelik olarak geliştiriliyor. Boyutları, lisansları ve kullanım alanları birbirinden farklı olduğu için “en iyi model” yerine “hangi işe hangi model” sorusu daha doğrudur.',
        'Marul AI’ın modeli Yedikule 1.4, yaklaşık 202 milyon parametreli küçük ama Türkçe’ye özel bir dil modelidir. Başka bir modelin ince ayarı değildir; Türkçe metinlerle sıfırdan eğitilmiştir. Bunun yanında Türkiye’de geliştirilen diğer modellerin güncel listesini, geliştiricileri ve lisanslarıyla birlikte Türkiye’de geliştirilen yapay zeka modelleri sayfamızda karşılaştırmalı olarak tutuyoruz.',
      ],
      bullets: [
        'Yedikule 1.4 — Marul AI, Türkçe odaklı, yaklaşık 202 milyon parametre, açık ağırlık',
        'Kumru, Cosmos, TURNA, Trendyol LLM — farklı ekiplerin Türkiye’de geliştirdiği Türkçe modeller',
        'Her model için geliştirici, parametre boyutu, lisans ve kullanım alanı ayrıca listelenir',
      ],
    },
    {
      id: 'yedikule',
      heading: 'Marul AI’ın yerli modeli: Yedikule 1.4',
      paragraphs: [
        'Yedikule 1.4, Marul AI tarafından Türkçe için sıfırdan eğitilmiş bir dil modelidir. Yaklaşık 202 milyon parametresi, 48.000 sözcüklü Türkçe Byte-Level BPE tokenizer’ı ve 2.048 token bağlam uzunluğu ile küçük ölçekli ama dile özel bir model olarak tasarlandı. Her yanıtta kısa bir iç plan üretir; bu düşünme adımlarını sohbet ekranında izleyebilirsiniz.',
        'Modelin ağırlıkları Hugging Face üzerinde açık yayımlanır; GGUF sürümüyle llama.cpp, Ollama veya LM Studio gibi araçlarla, ekran kartı olmadan da kişisel ya da kurumsal cihazlarda çalıştırılabilir. Bu sayede sözleşme, form ve yazışma gibi hassas içerikler veri dışarı çıkmadan yerelde işlenebilir.',
        'Küçük bir model olduğu için sınırları da açıktır: geniş dünya bilgisi ve çok adımlı aritmetikte büyük ticari modellere göre zayıftır. Marul AI içinde araştırma, dosya üretimi ve çok adımlı görevler için Qwen 3.8 Flash Next sunulur; varsayılan model Qwen 3.8 Flash Next’dir.',
      ],
    },
    {
      id: 'neden-onemli',
      heading: 'Yerli yapay zeka neden önemlidir?',
      paragraphs: [
        'Türkçe, eklemeli bir dildir: kelime köküne gelen ekler anlamı katman katman değiştirir. Yalnızca çeviri verisiyle eğitilen modeller bu yapıyı her zaman doğru yakalayamaz. Türkçe için sıfırdan eğitilen modeller; yazım, deyim, hitap biçimleri (“siz” dili gibi) ve Türkiye’ye özgü bağlamda daha doğal sonuçlar üretir.',
        'Veri güvenliği de ikinci önemli başlıktır. Modelin kendi altyapıda çalışması, verilerin hangi sağlayıcılara gittiğinin açıkça yazılması ve saklama sürelerinin sınırlı olması kullanıcıya kontrol verir. Marul AI’da eklediğiniz görseller en fazla 4 saat sunucuda tutulur ve sonra kalıcı olarak silinir; belgelerinizin aslı ise hiçbir zaman sunucuya yüklenmez, yalnızca cihazınızda çıkarılan metni gönderilir.',
        'Son olarak yerlilik, ekosistem anlamına gelir: açık ağırlıklar başka geliştiricilerin de aynı modeller üzerinde çalışmasına, kurumların kendi çözümünü kurmasına ve Türkçe yapay zeka bilgisinin birikmesine olanak tanır.',
      ],
    },
    {
      id: 'hangi-model',
      heading: 'Hangi durumda hangi model?',
      paragraphs: [
        'Marul AI içinde iki model seçilir ve sohbet ekranının üstünden istediğiniz an geçiş yapabilirsiniz. Qwen 3.8 Flash Next; görsel ve belge anlama, web araştırması (agent modu) ve dosya üretimi gerektiren işlerin varsayılanıdır. Qwen3.6 artık seçilemez; Qwen 3.8 Flash Next’e ulaşılamadığında yanıtlar arka planda bu açık kaynak modelle sürdürülür.',
        'Yedikule 1.4 ise günlük Türkçe sohbet, metin düzeltme, kısa özetleme ve düşünme adımlarını görmek istediğiniz konuşmalar için yerli seçenektir; araç kullanımı ve ek dosya bu modelde kapalıdır. Karar verirken işin türüne bakmak yeterlidir: belge ve görsel varsa Qwen 3.8 Flash Next, yalnızca Türkçe sohbet ve yerli model deneyimi isteniyorsa Yedikule 1.4 uygundur.',
      ],
    },
  ],
  faqs: [
    {
      q: 'Yerli yapay zeka ile Türk yapay zekası aynı şey mi?',
      a: 'Günlük dilde çoğu zaman aynı anlamda kullanılır. “Yerli”, geliştirmenin ve altyapının Türkiye’de olmasına; “Türk yapay zekası” ise Türkçe’ye odaklanmaya vurgu yapar. Marul AI her iki ölçütü de karşılar: Yedikule 1.4 Türkiye’de geliştirilen Türkçe bir modeldir ve platformun tamamı Türkçe kullanıcı deneyimi için tasarlanmıştır.',
    },
    {
      q: 'Yedikule 1.4 hangi lisansla kullanılabilir mi?',
      a: 'Yedikule 1.4, Yedikule Model Lisansı 2.0 ile açık ağırlıklı olarak yayımlanır; ağırlıklarına Hugging Face üzerinden ulaşabilirsiniz. Lisans, OSI onaylı bir açık kaynak lisansı değildir; kullanım koşullarını Hugging Face sayfasındaki LICENSE metninden inceleyebilirsiniz.',
    },
    {
      q: 'Yerli model kullanmak verilerimi daha mı güvenli yapar?',
      a: 'Modelin kendi altyapıda çalışması verilerin ek üçüncü taraflara gitmesini azaltır. Marul AI’da Yedikule 1.4 Türkiye’deki kendi sunucularımızda çalışır; diğer modellerde veriler ilgili sağlayıcılara iletilir ve bu durum Gizlilik Politikası’nda açıkça listelenir.',
    },
    {
      q: 'Yerli yapay zekayı kendi bilgisayarımda çalıştırabilir miyim?',
      a: 'Yedikule 1.4’ün GGUF sürümü (Q8_0) yaklaşık 217 MB’tır ve llama.cpp, Ollama veya LM Studio ile ekran kartı olmadan da çalıştırılabilir. Temel (base) sürüm de ince ayar yapmak isteyen geliştiriciler için yayımlanır.',
    },
  ],
}

export const TURK_YAPAY_ZEKA: SeoGuideData = {
  slug: '/turk-yapay-zeka',
  eyebrow: 'Türk yapay zeka asistanı rehberi',
  h1: 'Türk yapay zeka asistanı: Türkçe konuşan yapay zeka Marul AI',
  intro:
    'Türk yapay zeka asistanı; Türkçe’yi ana dil düzeyinde anlayan, Türkiye’deki kullanıcıların yazımına, hitap biçimine ve günlük bağlamına uygun yanıtlar üreten yapay zeka hizmetidir. Marul AI, Karakuş Tech tarafından Türkiye’de geliştirilen bağımsız bir Türk yapay zeka asistanıdır.',
  updatedLabel: GUIDE_UPDATED_LABEL,
  answerCards: [
    {
      question: 'Türk yapay zeka asistanı nedir?',
      shortAnswer:
        'Türk yapay zeka asistanı, kullanıcılarıyla Türkçe konuşan ve Türkiye bağlamını bilen yapay zeka hizmetidir. Türkçe karakterleri, apostrof kurallarını, sayı biçimini (1.250,75 TL gibi) ve “siz” hitabını doğru kullanması; genel çeviri asistanlarından en belirgin farkıdır.',
    },
    {
      question: 'Marul AI Türk yapay zekası mıdır?',
      shortAnswer:
        'Evet. Marul AI, Karakuş Tech tarafından Türkiye’de geliştirilen bağımsız bir yapay zeka asistanıdır; kendi yerli modeli Yedikule 1.4’ü Türkçe için sıfırdan eğitmiştir. Platform; web ve Android uygulaması üzerinden aynı hesapla kullanılır, konuşma geçmişi senkron tutulur.',
    },
    {
      question: 'Türk yapay zeka asistanı görsel ve belge anlayabilir mi?',
      shortAnswer:
        'Marul AI’da Qwen 3.8 Flash Next ile görsel ve belge ekleyebilirsiniz. Belgenin aslı sunucuya yüklenmez; metni cihazınızda çıkarılıp gönderilir. Eklediğiniz görseller en fazla 4 saat saklanır ve sonra kalıcı olarak silinir. Qwen3.6 arayüzden seçilemez; yalnızca Qwen 3.8 Flash Next’e ulaşılamadığında arka planda devreye giren yedek modeldir. Yedikule 1.4’te ek kapalıdır.',
    },
  ],
  sections: [
    {
      id: 'neden-turkce-ozel',
      heading: 'Türkçe neden özel bir yapay zeka yaklaşımı gerektirir?',
      paragraphs: [
        'Türkçe; kelime köküne eklerin zincir hâlinde eklendiği, ses uyumuna ve büyük-küçük harf kurallarına (i/I, İ/ı ayrımı gibi) duyarlı, hitap biçimi güçlü bir dildir. Bir asistanın “Türkiye’de” yazarken apostrofu doğru kullanması, fiyatları 1.250,75 TL biçiminde yazması ve kullanıcıya “siz” diye hitap etmesi, çeviri katmanıyla değil ana dil düzeyinde eğitimle mümkün olur.',
        'Bağlam da dille birlikte gelir: resmi yazışma kalıpları, ders çalışma alışkanlıkları, Türkiye’ye özgü kurum ve mevzuat adları, güncel fiyat ve sınav bilgileri gibi içerikler ancak Türkiye merkezli bir ürün ekibinin odağıyla doğru işlenir. Marul AI’ın sistem kuralları bu yüzden Türkçe’yi ve Türk kullanıcı bağlamını merkeze alır.',
      ],
    },
    {
      id: 'ozellikler',
      heading: 'Marul AI’ın özellikleri',
      paragraphs: [
        'Marul AI iki seçilebilir model sunar: Varsayılan ve çok modlu Qwen 3.8 Flash Next ile kendi yerli modelimiz Yedikule 1.4. Sohbet ekranının üstündeki model seçiciden model değiştirebilirsiniz; agent modu Qwen 3.8 Flash Next ile çalışır. Açık kaynak Qwen3.6 ise artık seçilemez; Qwen 3.8 Flash Next’e ulaşılamadığında yanıtlar arka planda bu modelle sürdürülür.',
        'Agent modu; modelin internette araştırma yapmasını, sayfaları okumasını ve kod, tablo gibi dosyaları çalışma klasörünüzde üretmesini sağlar. Üretilen dosyalar tek tek ya da zip olarak indirilebilir. Agent modunda kod çalıştırılmaz; dosyalar ara yüz kartlarıyla size gösterilir.',
      ],
      bullets: [
        'Görsel ve belge ekleme (Qwen 3.8 Flash Next ile; belgelerin metni cihazınızda çıkarılır)',
        'Agent modu: web araştırması, kaynak gösterimi, kod ve tablo dosyası üretimi',
        'Kişiselleştirme talimatı ile ton ve format tercihi',
        'Token bazlı günlük kullanım hakkı; ücretsiz plan her gün yenilenir',
        'Web ve Android arasında senkron hesap ve geçmiş',
      ],
    },
    {
      id: 'kullanim-alanlari',
      heading: 'Türk yapay zeka asistanı nerelerde kullanılır?',
      paragraphs: [
        'Öğrenciler ders ve sınav konularını adım adım çalışmakta, ödevlerini ve sunumlarını hazırlamakta kullanır. Yazılımcılar kod yazarken, hata açıklatırken ve proje dosyalarını agent moduyla ürettirirken Marul AI’dan yararlanır. Ofis çalışanları için tablo hazırlama, belge özetleme ve resmi yazı taslakları günlük işlerin parçasıdır.',
        'Yazarlar ve içerik üretenler metin düzeltme, yeniden yazma ve fikir geliştirme için; girişimciler ise araştırma, rakip ve pazar özeti gibi işleri agent moduyla yaptırabilir. Ortak nokta, sonucun Türkçe ve Türkiye bağlamıyla hazır gelmesidir.',
      ],
    },
    {
      id: 'gizlilik',
      heading: 'Gizlilik ve veri kontrolü',
      paragraphs: [
        'Bir Türk yapay zeka asistanında güven, özellikler kadar önemlidir. Marul AI’da mesajlarınız yalnızca yanıt üretilmesi için seçtiğiniz modele iletilir; hangi verinin hangi sağlayıcıya gittiği Gizlilik Politikası’nda tek tek listelenir. Sohbetleriniz yalnızca ayrıca açık rıza verirseniz model geliştirmede kullanılır; bu seçenek varsayılan olarak kapalıdır.',
        'Ekler konusunda da sınırlar açıktır: Belgelerinizin aslı sunucuya hiç yüklenmez; metin cihazınızda çıkarılır ve yalnızca o metin gönderilir. Görseller en fazla 4 saat sunucuda tutulur, sonra kalıcı olarak silinir ve eski sohbette yerlerinde “artık görüntülenemiyor” kutucuğu görünür. Hesabınızı dilediğiniz zaman kalıcı olarak silebilirsiniz.',
      ],
    },
    {
      id: 'baslangic',
      heading: 'Nasıl başlanır?',
      paragraphs: [
        'Marul AI’ı kullanmak için hesap oluşturmadan misafir olarak deneyebilir veya ücretsiz hesapla geçmişinizi senkron tutabilirsiniz. Günlük kullanım hakkı token bazlıdır ve her gün yenilenir; hak dolduğunda yenilenme saati ekranda gösterilir. Daha fazla kullanım isteyenler için aylık Plus aboneliği aynı hesabı web ve mobilde ücretsiz plandan 2 kat daha fazla hakla çalıştırır.',
        'Sohbete başlamak için yeni sohbet açın, modeli seçin ve sorunuzu yazın. Belge ya da görsel eklemek isterseniz “+” düğmesini kullanın ya da dosyayı sohbet alanına sürükleyip bırakın; agent modunu açarsanız model araştırmayı ve dosya üretimini kendi başına yürütür.',
      ],
    },
  ],
  faqs: [
    {
      q: 'Marul AI gerçekten Türkiye’de mi geliştiriliyor?',
      a: 'Evet. Marul AI, Karakuş Tech proje adıyla çalışan bağımsız geliştirici Ahmet Karakuş tarafından Türkiye’de geliştirilir. Kendi yerli modeli Yedikule 1.4 de Türkçe için sıfırdan eğitilmiş ve ağırlıkları açık yayımlanmıştır.',
    },
    {
      q: 'Türk yapay zeka asistanı ücretsiz kullanılabilir mi?',
      a: 'Evet. Marul AI ücretsiz hesapla kullanılabilir; günlük kullanım hakkı token bazlıdır ve her gün yenilenir. Daha fazla hak için aylık Plus aboneliği vardır ve abonelik Google Play üzerinden yönetilir, istediğiniz an iptal edebilirsiniz.',
    },
    {
      q: 'Belgelerim sunucuya yükleniyor mu?',
      a: 'Hayır. Belgenizin aslı cihazınızda kalır; metni PDF, DOCX, XLSX gibi türlerde cihazınızda (tarayıcıda veya telefonda) çıkarılır ve yalnızca metin gönderilir. Çıkarılan metin sunucuda en fazla 4 saat tutulur.',
    },
    {
      q: 'Marul AI hangi modelleri kullanıyor?',
      a: 'Varsayılan olarak Qwen 3.8 Flash Next modeli kullanılır; Karakuş Tech’in kendi yerli modeli Yedikule 1.4 de seçilebilir. Açık kaynak Qwen3.6 ise arayüzden seçilemez; Qwen 3.8 Flash Next’e ulaşılamadığında yanıtlar arka planda Qwen3.6 ile sürdürülür.',
    },
  ],
}

export const YAPAY_ZEKA_ASISTANI: SeoGuideData = {
  slug: '/yapay-zeka-asistani',
  eyebrow: 'Yapay zeka asistanı rehberi',
  h1: 'Yapay zeka asistanı nedir? Nasıl çalışır, ne işe yarar?',
  intro:
    'Yapay zeka asistanı; doğal dilde soruları yanıtlayan, metin üreten, araştırma yapan ve görevleri adım adım yürütebilen yazılımdır. Bu rehber; yapay zeka asistanının ne olduğunu, agent modunun farkını ve Marul AI ile nasıl kullanılacağını adım adım anlatır.',
  updatedLabel: GUIDE_UPDATED_LABEL,
  answerCards: [
    {
      question: 'Yapay zeka asistanı nedir?',
      shortAnswer:
        'Yapay zeka asistanı, doğal dilde yazdığınız istekleri anlayıp yanıt, metin, özet, kod veya dosya üreten yazılımdır. Geleneksel sohbet robotlarından farkı; bağlamı takip etmesi, çok adımlı görevleri planlayabilmesi ve gerektiğinde internet araştırması gibi araçları kullanabilmesidir.',
    },
    {
      question: 'Agent modu nedir?',
      shortAnswer:
        'Agent modu, yapay zeka asistanının isteğinizi tek yanıtla geçiştirmeyip adımlara bölerek yürütmesidir: Araştırma yapar, sayfaları okur, kod ve tabloları dosyalar hâlinde üretir ve ilerlemeyi ara yüzde gösterir. Marul AI’da agent modu Qwen 3.8 Flash Next ile çalışır; kod çalıştırmaz, dosyaları teslim eder.',
    },
    {
      question: 'Yapay zeka asistanı ücretsiz kullanılabilir mi?',
      shortAnswer:
        'Marul AI günlük token bazlı kullanım hakkıyla ücretsiz kullanılabilir; hak her gün yenilenir. Sohbet ekranında kalan hakkınızın yüzde kaçının dolduğunu halka göstergeden görebilir, dolduğunda yenilenme saatini öğrenebilirsiniz. Daha fazla kullanım için aylık Plus aboneliği sunulur.',
    },
  ],
  sections: [
    {
      id: 'nasil-calisir',
      heading: 'Yapay zeka asistanı nasıl çalışır?',
      paragraphs: [
        'Asistan, sorunuzu bir dil modeline gönderir. Model; sistem kurallarını, sohbet geçmişinizin ilgili bölümünü ve isteğinizi birlikte değerlendirerek yanıtı token token üretir. Güncel bilgi gerekiyorsa web araması yapar ve sonuçları kaynaklarıyla birlikte yanıta işler; dosya isteniyorsa agent araçlarıyla dosyayı çalışma klasörünüze yazar.',
        'Yanıtın kalitesi üç şeye bağlıdır: modelin gücü, isteğinizin açıklığı ve bağlamın yeterliliği. Net görev tanımları (“bu tabloyu CSV olarak hazırla, sütunlar şunlar olsun” gibi) asistanın doğru sonuca ilk seferde ulaşmasını sağlar.',
      ],
    },
    {
      id: 'modeller',
      heading: 'Büyük dil modeli (LLM) nedir?',
      paragraphs: [
        'Büyük dil modeli (LLM), çok büyük metin kütleleri üzerinde eğitilmiş ve insan diline benzer şekilde metin üretebilen yapay zeka modelidir. Marul AI içinde iki model seçebilirsiniz: çok modlu Qwen 3.8 Flash Next ve Türkçe için sıfırdan eğitilmiş yerli Yedikule 1.4. Açık kaynak Qwen3.6 ise seçilemez; yalnızca arka plan yedeği olarak çalışır.',
        'Modeller arasındaki fark; bağlam uzunluğu, çok modluluk (görsel ve belge anlama), araç kullanımı ve dil odağıdır. Qwen 3.8 Flash Next; geniş bağlam penceresi, görsel ve belge desteğiyle genel amaçlı varsayılan modeldir. Yedikule 1.4 ise küçük ölçekli ama Türkçe’ye özel yerli modeldir.',
      ],
    },
    {
      id: 'kullanim',
      heading: 'Yapay zeka asistanı ne işe yarar?',
      paragraphs: [
        'Günlük işlerde soru yanıtlama, metin yazma ve düzeltme, özet çıkarma, çeviri ve fikir geliştirme en sık kullanımlardır. Agent modu bunlara; web araştırması, derinlemesine inceleme, kod projesi ve Excel tablosu üretimi gibi çok adımlı görevleri ekler.',
        'Görsel ve belge ekleyerek ekran görüntüsündeki tabloyu çözdürebilir, PDF belgeniz hakkında soru sorabilir veya belgenin özetini isteyebilirsiniz. Belgelerinizin metni cihazınızda çıkarılır; aslı sunucuya yüklenmez.',
      ],
      bullets: [
        'Soru yanıtlama, açıklama ve adım adım çözüm',
        'Metin yazma, düzeltme, özetleme ve çeviri',
        'Web araştırması ve kaynak gösterimli yanıtlar',
        'Kod ve tablo dosyalarını agent moduyla üretme',
        'Görsel ve belge içeriği hakkında soru yanıtlama',
      ],
    },
    {
      id: 'baslangic',
      heading: 'Marul AI ile nasıl başlanır?',
      paragraphs: [
        'Sohbet sayfasını açın, modeli üstteki seçiciden belirleyin ve sorunuzu yazın. Misafir olarak da deneyebilirsiniz; hesap açarsanız konuşma geçmişiniz web ve Android arasında senkron tutulur. Ek dosya için “+” düğmesini kullanabilir, dosyaları sürükleyip bırakabilir veya yapıştırabilirsiniz.',
        'Araştırma ve dosya üretimi içeren işlerde Agent düğmesini açın. Model; aramayı, sayfa okumayı ve dosya üretimini adım adım yürütür, ilerlemeyi ve üretilen dosyaları canlı kartlarla gösterir. İşiniz bittiğinde dosyaları tek tek ya da zip olarak indirebilirsiniz.',
      ],
    },
    {
      id: 'sinirlar',
      heading: 'Sınırlamalar ve doğruluk',
      paragraphs: [
        'Yapay zeka asistanları hata yapabilir: güncel olmayan bilgi verebilir, kaynak uydurabilir ya da belirsiz isteklerde yanlış yoruma gidebilir. Marul AI bu riski azaltmak için güncel konularda web araştırması yapar, kaynakları yanıtın altında listeler ve emin olmadığı konuda kesin konuşmaz; yine de önemli bilgileri doğrulamanız önerilir.',
        'Kullanım hakları adil ve sürdürülebilir bir hizmet için token bazlıdır: sohbette ve agent görevlerinde üretilen çıktı tokenleri günlük hakkınızdan düşer, hak dolduğunda yenilenme saati gösterilir. Bu sınır, hesabınızın güvenli biçimde korunması için sunucuda uygulanır.',
      ],
    },
  ],
  faqs: [
    {
      q: 'Yapay zeka asistanı ile sohbet robotu arasındaki fark nedir?',
      a: 'Sohbet robotu genellikle hazır yanıt kalıplarıyla çalışır; yapay zeka asistanı ise isteğinizi anlayıp yeni içerik üretir, bağlamı takip eder ve agent modunda araçlar kullanarak görevleri adım adım tamamlar.',
    },
    {
      q: 'Yapay zeka asistanı internete erişebilir mi?',
      a: 'Marul AI’da Qwen 3.8 Flash Next ile web araması yapılabilir; yanıtlar kaynaklarıyla birlikte gösterilir. Yedikule 1.4’te internet erişimi yoktur.',
    },
    {
      q: 'Yapay zeka asistanı kod çalıştırabilir mi?',
      a: 'Marul AI’ın agent modu kodu çalıştırmaz; kod ve projeleri dosya olarak üretir, çalıştırmak ve test etmek size aittir. Asistan, kodu çalıştırdığını iddia etmez.',
    },
    {
      q: 'Yapay zeka asistanına belge ve görsel eklenebilir mi?',
      a: 'Evet. Qwen 3.8 Flash Next ile görsel ve belge ekleyebilirsiniz. Belgelerin metni cihazınızda çıkarılır, görseller en fazla 4 saat sunucuda tutulur. Yedikule 1.4’te ek dosyalar kapalıdır.',
    },
  ],
}

export const SEO_GUIDES: SeoGuideData[] = [YERLI_YAPAY_ZEKA, TURK_YAPAY_ZEKA, YAPAY_ZEKA_ASISTANI]

export function guideBySlug(slug: string): SeoGuideData | undefined {
  return SEO_GUIDES.find((g) => g.slug === slug)
}
