# Kampüs Gönüllülük — Ürün Planı

## Ürün yaklaşımı

Önerilen ana platform responsive web uygulamasıdır. İlk fazda PWA yaklaşımıyla mobil tarayıcıda uygulama hissi sağlanır; hikâye çekimi, anlık bildirim ve yoğun saha kullanımı doğrulandıktan sonra aynı servisleri kullanan yerel mobil uygulama değerlendirilebilir. Yapısal kayıtlar Cloudflare D1, fotoğraf/video/belge dosyaları R2 üzerinde tutulur. Kimlik ve rol kontrolleri sunucu tarafında yapılır.

## Roller ve yetkiler

| İşlem | Öğrenci | Organizatör | Akademik onaycı | Admin |
| --- | --- | --- | --- | --- |
| Fırsat keşfetme / başvuru | Kendi hesabı | Görüntüle | Görüntüle | Tümü |
| Etkinlik oluşturma | — | Oluştur / düzenle | Onay / revizyon | Tümü |
| Başvuru değerlendirme | Kendi durumu | Kendi etkinliği | Denetim | Tümü |
| Katılım doğrulama | Kendi kaydı | Kendi etkinliği | Denetim | Tümü |
| AKTS raporu | Kendi raporu | Saat doğrulama | Onay | Tümü |
| Puan / ödül | Kullan | Görüntüle | Görüntüle | Sponsor ve kural yönetimi |
| Kulüp doğrulama | — | Talep et | Görüş ver | Onayla / iptal |

Yetki denetimi hem sayfa hem API katmanında yapılır. İstemci tarafındaki gizleme tek başına yetkilendirme kabul edilmez.

## Ana kullanıcı akışları

1. Öğrenci profilinde bölüm, ilgi alanı, dil, erişilebilirlik ihtiyacı ve müsait günlerini tanımlar.
2. Eşleştirme motoru her hafta uygun üç etkinlik üretir; öğrenci etkinlik ayrıntısını inceler.
3. Öğrenci başvurur; AI motivasyon yazarı isteğe bağlı iyileştirme önerir. Son metni öğrenci onaylar.
4. Organizatör başvuruyu değerlendirir. Bütçeli veya resmî etkinlik akademik onay kuyruğuna girer.
5. Katılım QR/organizatör doğrulamasıyla kesinleşir; gönüllülük dakikası puan hareketine ve dönem raporuna yansır.
6. Öğrenci puanını ödül marketinde kullanır, rozet kazanır ve etkinlik hikâyesi paylaşabilir.
7. Dönem sonunda doğrulanmış saatler akademik onaycıya gider; onaylanan rapor PDF/AKTS çıktısı olur.

## Veri modeli

Temel ilişkiler:

- `kullanicilar` → rol ve temel kimlik
- `ogrenci_profilleri`, `organizator_profilleri`, `musaitlikler`, `ogrenci_ilgi_alanlari`
- `kulupler` → doğrulanmış organizasyon profili
- `etkinlikler` → `gonullu_basvurulari`, `akademik_onaylar`, `katilim_kayitlari`
- `ai_oneriler` → öğrenci + etkinlik + hafta + eşleşme skoru
- `katilim_kayitlari` → `puan_hareketleri`, `akts_raporlari`
- `oduller` → `odul_talepleri`; `rozetler` → `kullanici_rozetleri`
- `yol_arkadasi_gruplari` → `yol_arkadasi_katilimlari`
- `medya_icerikleri` → hikâye süresi veya kalıcı albüm kaydı + R2 dosya yolu

## Ekran ve sayfalar

- Herkese açık: ana sayfa, etkinlikler, etkinlik ayrıntısı, Kampüs+, liderlik, kulüpler
- Öğrenci: profil, başvurularım, haftalık öneriler, puan cüzdanı, ödül marketi, AKTS raporu
- Organizatör: etkinlik oluşturma, AI taslak, başvuru yönetimi, katılım doğrulama, albüm yönetimi
- Akademik: onay kuyruğu, revizyon geçmişi, AKTS raporu inceleme
- Ortak: kampüs haritası, birlikte git grupları, hikâyeler, bildirimler, TR/EN ve tema tercihleri
- Admin: rol ve erişim, kulüp doğrulama, sponsor/ödül, denetim ve kampüs analitiği

## Öncelik sırası

### Faz 1 — MVP

Rol tabanlı profil; etkinlik ve başvuru; AI eşleştirme; motivasyon yazarı; AI etkinlik taslağı; akademik onay; katılım doğrulama; puan hareketi; temel TR/EN ve erişilebilirlik.

### Faz 2 — Kampüs ağı

AKTS entegrasyonu; puan marketi; liderlik tabloları; harita ve birlikte git; onaylı kulüp profilleri; gelişmiş bildirimler.

### Faz 3 — Büyüme

Hikâye/video akışı; yüksek çözünürlüklü arşiv; çoklu kampüs; sponsor self-servis paneli; gelişmiş etki analitiği; ihtiyaç doğrulanırsa yerel mobil uygulama.

## Tasarım ve teknik ilkeler

- WCAG AA renk karşıtlığı; açık/koyu tema aynı semantik renk değişkenlerini kullanır.
- Klavye erişimi, görünür odak, dokunma hedefleri ve hareket azaltma tercihi temel kabul edilir.
- AI özellikleri öneri üretir; yayınlama, öğrenci seçimi ve akademik onay kararları insanda kalır.
- Puan, kupon ve katılım hareketleri değiştirilemez denetim kaydıyla izlenir.
- Hikâyeler 24 saat sonunda görünür akıştan kalkar; dosya saklama ve onay politikaları üniversite tarafından yönetilir.
- Yüz tanıma varsayılan kapsam dışıdır; albüm araması etkinlik, tarih, kulüp ve kullanıcı etiketleriyle yapılır.
