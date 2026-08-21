export const roles = [
  {
    id: "ogrenci",
    ad: "Öğrenci / Gönüllü",
    aciklama: "Fırsat keşfeder, başvurur, katılımını doğrular ve puan kazanır.",
    yetkiler: ["Etkinliklere başvuru", "AI önerileri", "Puan ve rozet", "AKTS raporu", "Hikâye paylaşımı"],
  },
  {
    id: "organizator",
    ad: "Organizatör",
    aciklama: "Etkinlik oluşturur, gönüllü ekibini ve medya arşivini yönetir.",
    yetkiler: ["Etkinlik oluşturma", "Başvuru değerlendirme", "Katılım doğrulama", "Albüm yönetimi"],
  },
  {
    id: "akademik",
    ad: "Akademik Onaycı",
    aciklama: "Resmî ve bütçeli etkinlikleri inceler, kredi raporlarını onaylar.",
    yetkiler: ["Onay kuyruğu", "Revizyon talebi", "Dijital imza", "AKTS rapor denetimi"],
  },
  {
    id: "admin",
    ad: "Platform Yöneticisi",
    aciklama: "Rolleri, doğrulanmış kurumları, sponsorları ve politikaları yönetir.",
    yetkiler: ["Rol yönetimi", "Kulüp doğrulama", "Sponsor ve ödül", "Denetim kayıtları"],
  },
] as const;

export const roleMatrix = [
  ["Fırsat keşfetme ve başvuru", "✓", "Görüntüle", "Görüntüle", "Tümü"],
  ["Etkinlik oluşturma ve yayınlama", "—", "✓", "Onay", "Tümü"],
  ["Gönüllü seçimi ve katılım doğrulama", "Kendi kaydı", "✓", "Denetle", "Tümü"],
  ["Akademik kredi raporu", "Kendi raporu", "Saat onayı", "✓", "Tümü"],
  ["Puan, ödül ve sponsor yönetimi", "Kullan", "Görüntüle", "Görüntüle", "✓"],
  ["Kulüp doğrulama ve erişim rolleri", "—", "Talep et", "Görüş ver", "✓"],
] as const;

export const productFlows = [
  { no: "01", title: "Keşfet & eşleş", text: "AI motoru bölüm, ilgi ve müsaitlikten haftalık üç öneri üretir." },
  { no: "02", title: "Başvur & güçlendir", text: "Motivasyon yazarı metni daha açık, somut ve etkili hâle getirir." },
  { no: "03", title: "Onay & katıl", text: "Organizatör seçimi, akademik onay ve QR katılım doğrulaması tamamlanır." },
  { no: "04", title: "Puan & paylaş", text: "Doğrulanan saatler Kampüs Puanı, rozet ve hikâye hakkı kazandırır." },
  { no: "05", title: "Raporla", text: "Saatler AKTS raporuna, kulüp ve üniversite etki panolarına yansır." },
] as const;

export const entities = [
  "Kullanıcı",
  "Rol & Yetki",
  "Öğrenci Profili",
  "Kulüp / Topluluk",
  "Etkinlik",
  "Başvuru",
  "Akademik Onay",
  "Katılım Kaydı",
  "Puan Hareketi",
  "Ödül / Kupon",
  "Rozet",
  "Yol Arkadaşı Grubu",
  "Hikâye",
  "Albüm & Medya",
  "AKTS Raporu",
] as const;

export const leaderboard = [
  { sira: 1, ad: "Zeynep Aksoy", bolum: "Psikoloji", saat: 48, puan: 4860, rozet: "Etki Öncüsü" },
  { sira: 2, ad: "Mert Kaya", bolum: "Bilgisayar Müh.", saat: 44, puan: 4410, rozet: "Teknoloji Gönüllüsü" },
  { sira: 3, ad: "Defne Aras", bolum: "Sosyoloji", saat: 39, puan: 3970, rozet: "Dayanışma Elçisi" },
  { sira: 4, ad: "Elif Yılmaz", bolum: "Bilgisayar Müh.", saat: 32, puan: 3240, rozet: "Yükselen Gönüllü" },
  { sira: 5, ad: "Can Eren", bolum: "Mimarlık", saat: 29, puan: 2910, rozet: "Erişilebilirlik Dostu" },
] as const;

export const facultyImpact = [
  { ad: "Mühendislik Fakültesi", saat: 1280, oran: 92 },
  { ad: "Sosyal Bilimler Fakültesi", saat: 1045, oran: 76 },
  { ad: "İletişim Fakültesi", saat: 820, oran: 59 },
  { ad: "Mimarlık ve Tasarım Fakültesi", saat: 690, oran: 49 },
] as const;

export const rewards = [
  { id: "coffee", ad: "Kampüs kahvesi", sponsor: "Merkez Kafe", puan: 350, stok: 24, kategori: "Yeme & içme" },
  { id: "stationery", ad: "RTEÜ kırtasiye seti", sponsor: "RTEÜ Ürünleri", puan: 750, stok: 18, kategori: "Kampüs yaşamı" },
  { id: "apparel", ad: "RTEÜ tişört ve şapka seti", sponsor: "RTEÜ Ürünleri", puan: 1500, stok: 16, kategori: "Kampüs stili" },
  { id: "jersey", ad: "Çaykur Rizespor forması", sponsor: "Çaykur Rizespor", puan: 3500, stok: 8, kategori: "Özel ödül" },
] as const;

export const campusLocations = [
  { id: "muh", ad: "Mühendislik ve Mimarlık Fakültesi", etkinlik: "AI ile İyilik Hackathonu", x: 67, y: 30, zaman: "Çarşamba 10.00", lat: 41.03806, lng: 40.49365, slug: "yapay-zeka-ile-iyilik-hackathonu" },
  { id: "kut", ad: "Merkez Kütüphane", etkinlik: "Çocuklar İçin Kodlama", x: 31, y: 49, zaman: "Cuma 13.30", lat: 41.03763, lng: 40.49201, slug: "cocuklar-icin-kodlama-atolyesi" },
  { id: "cim", ad: "Merkez Yerleşke Açık Alanı", etkinlik: "Sıfır Atık Pikniği", x: 52, y: 68, zaman: "Cumartesi 11.00", lat: 41.03689, lng: 40.4932, slug: "kiyi-temizligi-dayanisma-gunu" },
  { id: "salon", ad: "Kongre ve Kültür Merkezi", etkinlik: "Sosyal Etki Buluşması", x: 78, y: 61, zaman: "Pazartesi 17.00", lat: 41.0374, lng: 40.49388, slug: "yapay-zeka-ile-iyilik-hackathonu" },
] as const;

export const rideGroups = [
  { ad: "Merkez Yurt → Mühendislik", saat: "09.20", kisi: 4, yer: 2 },
  { ad: "Kız Öğrenci Yurdu → Kütüphane", saat: "12.50", kisi: 3, yer: 3 },
  { ad: "İletişim Fakültesi → Çim Alan", saat: "10.35", kisi: 5, yer: 1 },
] as const;

export const clubs = [
  { ad: "Kızılay Kampüs", alan: "Afet & dayanışma", gonullu: 420, etkinlik: 18, puan: 4.9, renk: "coral" },
  { ad: "IEEE Öğrenci Kolu", alan: "Teknoloji & eğitim", gonullu: 385, etkinlik: 14, puan: 4.8, renk: "blue" },
  { ad: "Yeşilay Gençlik", alan: "Sağlık & farkındalık", gonullu: 270, etkinlik: 11, puan: 4.7, renk: "sage" },
  { ad: "Erişilebilir Kampüs", alan: "Eşit katılım", gonullu: 198, etkinlik: 9, puan: 4.9, renk: "sand" },
] as const;

export const stories = [
  { ad: "Kıyı Temizliği", kulup: "Sürdürülebilir Kampüs", sure: "5 sa.", vurgu: "1.2 ton atık ayrıştırıldı" },
  { ad: "Kodlama Atölyesi", kulup: "IEEE Öğrenci Kolu", sure: "9 sa.", vurgu: "42 çocuk ilk oyununu yaptı" },
  { ad: "Sesli Kitap Günü", kulup: "Erişilebilir Kampüs", sure: "18 sa.", vurgu: "16 yeni bölüm kaydedildi" },
] as const;

export const roadmap = [
  { faz: "Faz 1 · MVP", durum: "Şimdi", items: ["Rol tabanlı profil", "Etkinlik & başvuru", "AI eşleştirme", "Motivasyon yazarı", "Onay akışı", "Katılım & puan"] },
  { faz: "Faz 2", durum: "Sonraki", items: ["AKTS entegrasyonu", "Ödül marketi", "Liderlik tabloları", "Harita & birlikte git", "Onaylı kulüpler"] },
  { faz: "Faz 3", durum: "Büyüme", items: ["Hikâyeler & video", "Akıllı albüm arama", "Çoklu kampüs", "Sponsor ağı", "Gelişmiş analitik"] },
] as const;
