# Kampüs Gönüllülük

Recep Tayyip Erdoğan Üniversitesi öğrencileri için kampüs etkinliklerini keşfetme, toplulukları inceleme ve gönüllülük deneyimlerini takip etme platformu.

## Mevcut işleyiş

- Etkinlik takvimi [RTEÜ SKS etkinlik takviminden](https://sks.erdogan.edu.tr/tr/page/etkinlik-takvimi/6468), kulüp listesi [resmî topluluklar sayfasından](https://sks.erdogan.edu.tr/tr/page/rteu-topluluklar-listesi-ve-iletisim-bilgileri/6088) alınır. İki veri kaynağı da istek geldiğinde kontrol edilir; önbellek en fazla bir saatlikse kullanılır. Kaynak yenilemesi başarısız olursa eski veri `stale` bilgisiyle sunulabilir.
- Etkinlik ayrıntıları, kampüs haritası, Kampüs+ olanakları ve etkinliklere bağlı fotoğraf albümleri herkese açıktır.
- Öğrenci profili, bildirimler, ilgi alanları, etkinlik değerlendirmesi, beceri önerileri, sosyal transkript görünümü ve ödül alanı vardır.
- Giriş site içindeki pencereden yapılır. İşaretli test öğrenci ve süper admin hesapları için ayrı oturum ve kayıt akışı bulunur.
- Süper admin paneli test kayıtlarını inceleyebilir; test puanlarını düzeltebilir ve uygunsuz test albümü fotoğraflarını kaldırabilir.
- `/api/mobil/etkinlikler` genel SKS etkinliklerini sayfalı olarak verir.

Bu sitede etkinlik oluşturulmaz veya öğrenci etkinlik başvurusu alınmaz. Topluluk Yönetim Sistemi (TYS) katılım kayıtları için henüz veri bağlantısı bulunmadığından gerçek katılım otomatik olarak gönüllülük puanına çevrilmez. Puan kazanma ve ödül kuponu işlemleri şu anda işaretli test hesaplarıyla sınanır; gerçek ödül kullanımı açık değildir.

## Yerel geliştirme

Node.js 22.13 veya üzeri gerekir.

```bash
npm ci
npm run dev
```

Kod denetimi ve testler:

```bash
npm run lint
npm test
```

Şema değişikliklerinden sonra `npm run db:generate` çalıştırılır. Yayın doğrulaması için `npm run build` kullanılır.

## Veri ve yapılandırma

Yayınlanan Sites sürümü Cloudflare D1 (`DB`) ve R2 (`BUCKET`) bağlarını kullanır. `db/schema.ts` uygulama şemasıdır; `drizzle/` içindeki SQL göçleri yayın sırasında uygulanır. Yüklenen fotoğraflar R2'de, kayıt bilgileri D1'de saklanır. `prisma/schema.prisma`, bağımsız PostgreSQL kurulumu için uyumluluk şemasıdır; Sites çalışma zamanında kullanılmaz.

Test giriş değişkenlerinin adları `.env.example` dosyasındadır. Gerçek anahtarlar ve parolalar depoya eklenmemelidir.
