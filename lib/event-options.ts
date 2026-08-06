export const ulusalUluslararasiOptions = ["Ulusal", "Uluslararası"] as const;

export const faaliyetTuruOptions = [
  "Çalıştay",
  "Konferans",
  "Kongre",
  "Panel",
  "Sanatsal Sergi",
  "Seminer",
  "Sempozyum",
  "E-Toplantı",
  "Mezun-Öğrenci Buluşması",
  "Sektör-Öğrenci Buluşması",
  "Diğer Etkinlik",
] as const;

export const etkinlikTemasiOptions = [
  "Akademik Çalışmalar",
  "Sosyo-Kültürel",
  "Spor",
  "Sürdürülebilirlik",
  "Teknoloji ve İnovasyon",
  "Toplumsal Fayda",
  "Girişimcilik",
  "Bilim İletişimi",
  "Diğer",
] as const;

export const faaliyetYurutucusuOptions = [
  "Öğrenci",
  "Akademik Personel",
  "İdari Personel",
  "Kurumsal Kimlik",
] as const;

export const yarismaTuruOptions = [
  "Yarışma İçermiyor",
  "Yarışma İçeriyor",
  "Yarışma ve Madalya Ödülü İçeriyor",
  "Yarışma ve Diğer Ödülü İçeriyor",
  "Yarışmasız Plaket vb. Ödül İçeriyor",
] as const;

export const katilimTuruOptions = [
  "Tek Düzenleyici",
  "Düzenleyici Ortak",
  "Kurumsal Katılımcı",
  "Kurumsal Ziyaretçi",
] as const;

export const birimOnerileri = [
  "Mühendislik Fakültesi",
  "İktisadi ve İdari Bilimler Fakültesi",
  "Güzel Sanatlar Fakültesi",
  "Sürdürülebilirlik Araştırma Merkezi",
  "Kariyer Geliştirme Merkezi",
  "Sosyal Bilimler Enstitüsü",
] as const;

export const MAX_FILE_SIZE = 10 * 1024 * 1024;

export const fileCategories = [
  "PROGRAM",
  "KATILIMCI_LISTESI",
  "AFIS_BROSUR",
  "ETKINLIK_CIKTISI",
] as const;

export type FileCategory = (typeof fileCategories)[number];
