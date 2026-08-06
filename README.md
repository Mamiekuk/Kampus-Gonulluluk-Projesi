# Kampüs Gönüllülük

Üniversite öğrencileri ile etkinlik organizatörlerini buluşturan, Türkçe
gönüllülük ve etkinlik yönetim platformu.

## Modüller

- Kişiselleştirilmiş etkinlik keşfi ve etkinlik detayları
- Erişilebilir gönüllü başvuru modalı ve canlı kontenjan
- Öğrenci profili, çoklu ilgi alanı seçimi ve başvuru geçmişi
- Organizatör paneli ve canlı başvuru değerlendirme akışı
- Okundu/okunmadı durumlu bildirim menüsü
- Resmî Excel veri yapısıyla uyumlu beş adımlı Etkinlik Oluştur formu
- Zod ile ortak istemci/sunucu doğrulaması
- D1 üzerinde ilişkisel kayıtlar, R2 üzerinde dosya yüklemeleri

## Geliştirme

```bash
npm ci
npm run dev
```

Şema değişikliğinden sonra:

```bash
npm run db:generate
```

Üretim doğrulaması:

```bash
npm run lint
npm run build
```

## Veri ve dosya saklama

Yayınlanan Sites sürümü Cloudflare D1 (`DB`) ve R2 (`BUCKET`) bağlarını
kullanır. `db/schema.ts` üretim şemasıdır; `drizzle/` altındaki SQL dosyaları
yayın sırasında uygulanır. Dosya baytları R2’de, aranabilir dosya meta verileri
D1’de saklanır.

`prisma/schema.prisma`, aynı alan yapısını bağımsız bir Next.js/Node dağıtımında
Prisma ve PostgreSQL ile kullanmak isteyen ekipler için uyumluluk şemasıdır.
Sites çalışma zamanı D1/Drizzle uygulamasını kullanır.

## API

- `GET /api/etkinlikler`: Sayfalama, arama, filtreleme ve sıralama
- `POST /api/etkinlikler`: `multipart/form-data` ile etkinlik ve ek dosyalar

POST isteği, JSON form verisini `form` alanında ve dosyaları
`PROGRAM`, `KATILIMCI_LISTESI`, `AFIS_BROSUR`,
`ETKINLIK_CIKTISI` anahtarlarında kabul eder. Dosya başına sınır 10 MB’dir.

## Gerçek zamanlı davranış

Bildirim menüsünde dış servis gerektirmeyen 20 saniyelik polling yaklaşımı
seçilmiştir. Organizatör başvuru işlemleri istemci arayüzünü anında günceller;
kalıcı API bağlandığında aynı durum akışı D1 kayıtları ve bildirim satırlarıyla
beslenecek şekilde ayrıştırılmıştır.
