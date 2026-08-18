export const storyEventOptions = [
  {
    id: "public-event:yapay-zeka-ile-iyilik-hackathonu",
    slug: "yapay-zeka-ile-iyilik-hackathonu",
    name: "Yapay Zekâ ile İyilik Hackathonu",
    club: "IEEE Öğrenci Kolu",
  },
  {
    id: "public-event:kiyi-temizligi-dayanisma-gunu",
    slug: "kiyi-temizligi-dayanisma-gunu",
    name: "Kıyı Temizliği Dayanışma Günü",
    club: "Sürdürülebilir Kampüs",
  },
  {
    id: "public-event:cocuklar-icin-kodlama-atolyesi",
    slug: "cocuklar-icin-kodlama-atolyesi",
    name: "Çocuklar İçin Kodlama Atölyesi",
    club: "Bilgisayar Topluluğu",
  },
] as const;

export const eventAlbums = [
  {
    id: "hackathon-2026",
    name: "Hackathon 2026",
    count: 48,
    description: "Sosyal fayda için geliştirilen çözümlerle tamamladığımız kampüs hackathonu.",
    moments: ["Açılış buluşması", "Fikir maratonu", "Ekip çalışması", "Mentor görüşmeleri", "Proje sunumları", "Ödül anı"],
  },
  {
    id: "kiyi-dayanismasi",
    name: "Kıyı Dayanışması",
    count: 76,
    description: "Kıyı temizliği ve atık farkındalığı için omuz omuza verdiğimiz gönüllülük projesi.",
    moments: ["Sabah hazırlığı", "Gönüllü ekipler", "Kıyı taraması", "Atık ayrıştırma", "Etki ölçümü", "Günün hatırası"],
  },
  {
    id: "cocuklar-icin-kodlama",
    name: "Çocuklar İçin Kodlama",
    count: 32,
    description: "Çocukları yaratıcı teknolojiyle buluşturan gönüllü eğitim programı.",
    moments: ["Tanışma çemberi", "İlk kodlar", "Eşli çalışma", "Oyun tasarımı", "Proje denemeleri", "Sertifika anı"],
  },
] as const;
