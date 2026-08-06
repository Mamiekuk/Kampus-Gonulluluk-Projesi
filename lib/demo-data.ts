export type Etkinlik = {
  slug: string;
  ad: string;
  tarih: string;
  tarihIso: string;
  saat: string;
  konum: string;
  tema: string;
  etiketler: string[];
  dolu: number;
  kontenjan: number;
  aciklama: string;
  amac: string;
  cikti: string;
  hedefKitle: string;
  katkı: string;
};

export const etkinlikler: Etkinlik[] = [
  {
    slug: "yapay-zeka-ile-iyilik-hackathonu",
    ad: "Yapay Zekâ ile İyilik Hackathonu",
    tarih: "12 Ağustos 2026",
    tarihIso: "2026-08-12",
    saat: "10.00–18.00",
    konum: "Mühendislik Fakültesi",
    tema: "Teknoloji ve İnovasyon",
    etiketler: ["Teknoloji", "Sosyal Sorumluluk"],
    dolu: 8,
    kontenjan: 12,
    aciklama:
      "Toplumsal sorunlara yapay zekâ destekli fikirler geliştirmek için farklı bölümlerden öğrencileri bir araya getiriyoruz.",
    amac:
      "Öğrencilerin teknoloji becerilerini somut bir toplumsal fayda problemine yönlendirmek.",
    cikti: "Çalışan prototipler ve jüriye sunulacak kısa etki raporları.",
    hedefKitle: "Yazılım, tasarım, sosyal bilimler ve iletişim öğrencileri.",
    katkı:
      "Disiplinler arası çalışma kültürü ve yerel ihtiyaçlara uygulanabilir çözümler.",
  },
  {
    slug: "kiyi-temizligi-dayanisma-gunu",
    ad: "Kıyı Temizliği Dayanışma Günü",
    tarih: "16 Ağustos 2026",
    tarihIso: "2026-08-16",
    saat: "09.00–13.00",
    konum: "Caddebostan Sahili",
    tema: "Sürdürülebilirlik",
    etiketler: ["Çevre", "Sürdürülebilirlik"],
    dolu: 18,
    kontenjan: 30,
    aciklama:
      "Kıyı ekosistemini korumak ve kampüste çevre farkındalığını çoğaltmak için bir araya geliyoruz.",
    amac: "Kıyı atıklarını ayrıştırarak toplamak ve farkındalık yaratmak.",
    cikti: "Atık envanteri ve kampüs içi çevre farkındalık sergisi.",
    hedefKitle: "Tüm öğrenciler ve akademik personel.",
    katkı: "Yerel çevre verisine ve sürdürülebilir kampüs çalışmalarına katkı.",
  },
  {
    slug: "cocuklar-icin-kodlama-atolyesi",
    ad: "Çocuklar İçin Kodlama Atölyesi",
    tarih: "21 Ağustos 2026",
    tarihIso: "2026-08-21",
    saat: "13.30–17.00",
    konum: "Merkez Kütüphane",
    tema: "Toplumsal Fayda",
    etiketler: ["Eğitim", "Teknoloji"],
    dolu: 6,
    kontenjan: 15,
    aciklama:
      "Ortaokul öğrencilerine oyun tabanlı etkinliklerle algoritmik düşünmenin temellerini aktaracağız.",
    amac: "Çocukların teknoloji üretimine merak duymasını sağlamak.",
    cikti: "Tamamlanan mini oyunlar ve açık atölye materyali.",
    hedefKitle: "Eğitim ve mühendislik alanlarından gönüllü öğrenciler.",
    katkı: "Erken yaşta dijital okuryazarlık ve rol model desteği.",
  },
];

export const interestOptions = [
  "Teknoloji",
  "Yapay Zekâ",
  "Sanat",
  "Sosyal Sorumluluk",
  "Çevre",
  "Spor",
  "Girişimcilik",
  "Sürdürülebilirlik",
  "Bilim",
  "Kültür",
] as const;
