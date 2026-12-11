export interface FaqItem {
  q: string
  a: string
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    q: 'Marul AI verilerimi nasıl koruyor?',
    a: 'Tüm istekler HTTPS üzerinden şifreli iletilir. Verileriniz satılmaz ve reklam amacıyla kullanılmaz; sitede analiz veya izleme çerezi yoktur. Mesajlarınız yalnızca yanıt üretilmesi için seçtiğiniz modele iletilir: Qwen 3.8 Flash Next Türkiye’deki altyapıda, Yedikule 1.4 kendi sunucularımızda, Qwen3.6 ise Groq altyapısında (yalnızca arka plan yedeği ve başlık üretiminde) çalışır. Eklediğiniz görseller en fazla 4 saat sunucuda tutulur ve silinir; belgelerinizin aslı yüklenmez, yalnızca cihazınızda çıkarılan metni gönderilir. Sohbetleriniz yalnızca ayrıca açık rıza verirseniz model geliştirmede kullanılır. Hesabınızı web’de ve Android’de adınızın ve planınızın yazdığı satıra dokunarak açılan panelden kalıcı olarak silebilir veya info@marulai.com.tr adresine talep iletebilirsiniz. Ayrıntılar gizlilik politikası ve KVKK aydınlatma metninde yer alır.',
  },
  {
    q: 'Qwen 3.8 Flash Next, Qwen3.6 ve Yedikule 1.4 arasındaki fark nedir?',
    a: 'Qwen 3.8 Flash Next, görsel ve belge de anlayabilen güçlü modeldir. Web araması yapar, çok adımlı görevleri yürütür, kod ve tablo dosyaları üretir ve varsayılan modeldir. Qwen3.6 (27 milyar parametreli açık kaynak model) arayüzden seçilemez; Qwen 3.8 Flash Next’e ulaşılamadığında yanıtlar arka planda bu modelle sürdürülür. Yedikule 1.4 ise Türkçe için sıfırdan eğitilmiş yaklaşık 202 milyon parametreli kendi modelimizdir; ağırlıkları Hugging Face üzerinde herkese açıktır, her yanıtta kısa bir iç plan yapar; sitede araç kullanımı ve ek dosya kapalıdır. Agent modu Qwen 3.8 Flash Next ile çalışır.',
  },
  {
    q: 'Ücretsiz planda hangi sınırlar var?',
    a: 'Ücretsiz hesapta günlük kullanım hakkınız token bazlıdır ve her gün yenilenir; sınırsız sayıda sohbet açabilir, her gün agent görevi çalıştırabilir ve görsel ile belge ekleyebilirsiniz. Misafir modunda sınırlı sayıda soru sorabilirsiniz.',
  },
  {
    q: 'Plus nasıl alınır, abonelik mi?',
    a: 'Plus, Google Play üzerinden alınan aylık bir aboneliktir; ücretsiz plandan 2 kat daha fazla günlük kullanım hakkı, daha fazla agent görevi ve görsel/belgede artırılmış haklar sunar. Abonelik her dönem yenilenir ancak istediğiniz an Google Play üzerinden iptal edebilirsiniz; iptal, dönemin sonuna kadar haklarınızı etkilemez. Şu anda yalnızca Android uygulaması üzerinden satın alınabilir, web tarafında satın alma henüz yoktur.',
  },
  {
    q: 'Mobil uygulama ile web aynı hesabı paylaşır mı?',
    a: 'Evet. Aynı e-posta ile giriş yaparsanız konuşma geçmişiniz, kişiselleştirme ayarlarınız ve Plus hakkınız her iki platformda da geçerlidir.',
  },
  {
    q: 'Hangi durumlarda Marul AI cevap vermez?',
    a: 'Yasa dışı içerik üretimi, zararlı yazılım talimatları, kişisel veri ifşası gibi istekleri reddeder. Bunlar dışında geniş bir konu yelpazesinde yardımcı olur.',
  },
]
