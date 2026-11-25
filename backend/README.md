# Kampüs Etkinlikleri — Backend REST API (Sprint 9)

Bu proje, Web Teknolojileri ve Programlama dersi **Sprint 9** kapsamında geliştirilen; MongoDB Atlas ve Mongoose kalıcı veri katmanına sahip, tam CRUD (PATCH ve DELETE dahil), arama/filtreleme ve yaklaşan etkinlik sorgulama yeteneklerine sahip Node.js + Express REST API sunucusudur.

## Öğrenci Bilgileri
- **Ad Soyad:** Hamza Berk Bayram
- **Öğrenci Numarası:** 2311012828

---

## Mimari ve Dosya Yapısı

Sorumlulukların ayrılığı (Separation of Concerns) ilkesi gereği veritabanı bağlantısı, veri modeli, controller, yönlendirmeler, tarih yardımcıları ve seed betikleri ayrı modüllere ayrılmıştır:

```text
backend/
  src/
    config/
      database.js           # Mongoose ile MongoDB Atlas / Yerel bağlantı modülü
    models/
      event-model.js        # Event Mongoose şeması ve modeli (doğrulama kuralları, GG-AA-YYYY tarih getters/setters)
    data/
      seed-events.js        # Başlangıç için 6 özgün kampüs etkinliği tohum verisi (GG-AA-YYYY tarihli, geçmiş/gelecek)
    utils/
      date.js               # Tarih ayrıştırma (parseDate), biçimlendirme (formatDate) ve gün başlangıcı (todayStart)
    seed.js                 # Veritabanını sıfırlayıp 6 etkinliği ekleyen tohumlama betiği
    routes/
      event-routes.js       # /events endpoint yönlendirmeleri (/upcoming sabit rotası /:id'den önce)
    controllers/
      event-controller.js   # CRUD işlemleri (find, findById, create, update, delete), filtre/arama ve upcoming
    app.js                  # Express uygulaması, CORS, JSON parser, 404 ve merkezi hata middleware'i
    server.js               # Ortam değişkenleri, DB bağlantısı ardından sunucuyu başlatma
  requests/
    kampus-api.json         # Postman Collection v2.1 test koleksiyonu (GG-AA-YYYY tarih biçimiyle güncel)
    run-results.json        # Postman Collection Runner test sonuç raporu
  .env                      # Yerel ortam değişkenleri (Git'e ASLA gitmez)
  .env.example              # Ortam değişkenleri şablonu (yer tutucu değerler)
  .gitignore                # node_modules ve .env dosyalarını hariç tutma kuralları
  package.json              # Paket bağımlılıkları (mongoose, express, cors, dotenv) ve npm betikleri
  README.md                 # Backend Sprint 9 dokümantasyonu
```

---

## MongoDB Atlas Kurulum Özeti

1. **Cluster Oluşturma:** MongoDB Atlas üzerinde ücretsiz M0 paylaşımlı cluster oluşturulur.
2. **Kullanıcı Yetkilendirmesi:** Veritabanı erişimi için `readWrite` yetkisine sahip bir kullanıcı (Database User) oluşturulur.
3. **Ağ Erişimi (Network Access):** Geliştirme ortamından erişim için IP erişim listesine (`0.0.0.0/0` veya mevcut IP) izin verilir.
4. **Bağlantı URI:** Atlas bağlantı dizesi `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/kampus` formatında temin edilir ve yalnızca yerel `.env` dosyasına `MONGODB_URI` olarak yazılır. Kod içinde veya repoda asla saklanmaz.

---

## Kurulum ve Çalıştırma

### 1. Bağımlılıkları Yükleme
```bash
cd backend
npm install
```

### 2. Ortam Değişkeni (.env) Yapılandırması
`.env.example` dosyasını `.env` olarak kopyalayın:
```bash
cp .env.example .env
```

`.env` dosyasındaki yer tutucu değişkenleri yapılandırın (gerçek Atlas bilgilerinizi buraya girin; kod veya repoya asla yazmayın):
```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/kampus
```

### 3. Veritabanını Tohumlama (Seed)
Veritabanını temizleyip 6 adet başlangıç etkinliğini MongoDB'ye yüklemek için:
```bash
npm run seed
```
Bu komut tekrar çalıştırıldığında önceki kayıtları temizler (`deleteMany`) ve her zaman tam 6 kayıt bırakır (en az 2'si geçmiş tarihli, diğerleri gelecek tarihli).

### 4. Geliştirme Sunucusunu Başlatma (Hot-Reload)
Node.js yerel `--watch` mekanizması ile sunucu önce veritabanına bağlanır, ardından portu dinlemeye açar:
```bash
npm run dev
```

### 5. Üretim Modunda Başlatma
```bash
npm start
```

---

## REST Sözleşmesi

| Yöntem (Method) | Uç Nokta (Endpoint) | Amaç | Başarılı Yanıt | Hata Yanıtı | Durum |
|---|---|---|---|---|---|
| GET | `/health` | Sistem ve öğrenci sağlık kontrolü | `200 OK` | — | Sprint 7 & 8 |
| GET | `/events` | Tüm etkinlik listesi (filtresiz veya `?category=...` ve `?search=...`, tarihe göre sıralı) | `200 OK` | `500 Server error` | çalışıyor |
| GET | `/events/upcoming` | Bugün ve sonrası etkinlikler (tarihe ve saate göre artan sıralı) | `200 OK` | `500 Server error` | çalışıyor |
| GET | `/events/:id` | Belirtilen MongoDB `_id`'ye sahip tek etkinlik detayı | `200 OK` | `404 Not Found` | çalışıyor |
| POST | `/events` | Mongoose şema doğrulamasıyla yeni etkinlik oluşturma (tarih GG-AA-YYYY) | `201 Created` | `400 Bad Request` | çalışıyor |
| PATCH | `/events/:id` | Etkinlik kısmi güncelleme (`runValidators: true`, korunan alan kontrolü) | `200 OK` | `400 Bad Request`, `404 Not Found` | çalışıyor |
| DELETE | `/events/:id` | Etkinlik silme (gövdesiz 204 yanıtı) | `204 No Content` | `404 Not Found` | çalışıyor |

### Tarih Standardı ("GG-AA-YYYY")
- API genelinde tarihler her zaman `"GG-AA-YYYY"` metin biçiminde gönderilir ve alınır (örn. `"15-10-2026"`).
- Veritabanı katmanında ise gerçek `Date` nesnesi olarak saklanır; böylece kronolojik sıralama (`sort({ date: 1 })`) ve tarih aralığı karşılaştırmaları (`$gte: todayStart()`) doğru çalışır.
- Yanlış biçimde veya takvimde var olmayan bir tarih girildiğinde (`"2026-10-15"`, `"31-02-2026"` vb.) sunucu 500 değil, `400 Bad Request` döner.

### Şema ve Doğrulama Kuralları (`Event`)
- `title`: String, zorunlu (`required`), boşluklar kırpılır (`trim`), min 3, max 100 karakter.
- `category`: String, zorunlu (`required`), enum: `["Seminer", "Atölye", "Söyleşi", "Yarışma"]`.
- `capacity`: Number, min 0, varsayılan 0.
- `date`: Date (setter: `parseDate`, getter: `formatDate`), zorunlu (`required`).
- `time`: String, varsayılan `""`.
- `location`: String, `trim`, varsayılan `""`.
- `description`: String, `trim`, max 500 karakter, varsayılan `""`.
- `timestamps`: `true` (`createdAt`, `updatedAt` otomatik oluşturulur).
- Korunan alanlar (`_id`, `createdAt`, `updatedAt`, `__v`) PATCH ile değiştirilemez, gönderilirse 400 döner.

### Hata Yanıt Biçimi
Tüm hata yanıtları standart JSON şemasına uygundur:
```json
{
  "error": {
    "message": "Hata açıklaması"
  }
}
```

Beklenmeyen sunucu hatalarında istemciye yalnızca `Server error` döner; hata ayrıntıları ve bağlantı detayları sunucu konsolunda tutulur.

---

## Postman ile Test
`backend/requests/kampus-api.json` koleksiyonu Postman v2.1 şemasına uygun olarak hazırlanmıştır (adresler `http://localhost:3000` ile başlar, POST isteğinde `GG-AA-YYYY` tarih formatı kullanılır). Postman içerisine aktarılarak temel istekler ve Newman ile tüm uç noktalar test edilebilir.
