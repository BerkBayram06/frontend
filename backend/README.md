# Kampüs Etkinlikleri — Backend REST API (Sprint 8)

Bu proje, Web Teknolojileri ve Programlama dersi **Sprint 8** kapsamında geliştirilen MongoDB Atlas ve Mongoose kalıcı veri katmanına sahip Node.js + Express REST API sunucusudur.

## Öğrenci Bilgileri
- **Ad Soyad:** Hamza Berk Bayram
- **Öğrenci Numarası:** 2311012828

---

## Mimari ve Dosya Yapısı

Sorumlulukların ayrılığı (Separation of Concerns) ilkesi gereği veritabanı bağlantısı, veri modeli, controller, yönlendirmeler ve seed betikleri ayrı modüllere ayrılmıştır:

```text
backend/
  src/
    config/
      database.js           # Mongoose ile MongoDB Atlas / Yerel bağlantı modülü
    models/
      event-model.js        # Event Mongoose şeması ve modeli (doğrulama kuralları)
    data/
      seed-events.js        # Başlangıç için 6 özgün kampüs etkinliği tohum verisi
    seed.js                 # Veritabanını sıfırlayıp 6 etkinliği ekleyen tohumlama betiği
    routes/
      event-routes.js       # /events endpoint yönlendirmeleri
    controllers/
      event-controller.js   # MongoDB sorguları (find, findById, create) ve hata yönetimi
    app.js                  # Express uygulaması, CORS, JSON parser, 404 ve merkezi hata middleware'i
    server.js               # Ortam değişkenleri, DB bağlantısı ardından sunucuyu başlatma
  requests/
    kampus-api.json         # Postman Collection v2.1 test koleksiyonu (6 standart istek)
  .env                      # Yerel ortam değişkenleri (Git'e ASLA gitmez)
  .env.example              # Ortam değişkenleri şablonu (yer tutucu değerler)
  .gitignore                # node_modules ve .env dosyalarını hariç tutma kuralları
  package.json              # Paket bağımlılıkları (mongoose vb.) ve npm betikleri
  README.md                 # Backend Sprint 8 dokümantasyonu
```

---

## MongoDB Atlas Kurulum Özeti

1. **Cluster Oluşturma:** MongoDB Atlas üzerinde ücretsiz M0 paylaşımlı cluster oluşturulur.
2. **Kullanıcı Yetkilendirmesi:** Veritabanı erişimi için `readWrite` yetkisine sahip bir kullanıcı (Database User) oluşturulur.
3. **Ağ Erişimi (Network Access):** Geliştirme ortamından erişim için IP erişim listesine (`0.0.0.0/0` veya mevcut IP) izin verilir.
4. **Bağlantı URI:** Atlas bağlantı dizesi `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/kampus` formatında temin edilir ve yalnızca yerel `.env` dosyasına `MONGODB_URI` olarak yazılır.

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
Bu komut tekrar çalıştırıldığında önceki kayıtları temizler (`deleteMany`) ve her zaman tam 6 kayıt bırakır.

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
| GET | `/events` | Tüm etkinlik listesi (isteğe bağlı `?category=...`, tarihe göre sıralı) | `200 OK` | `500 Server error` | Sprint 8 (MongoDB) |
| GET | `/events/:id` | Belirtilen MongoDB `_id`'ye sahip tek etkinlik detayı | `200 OK` | `404 Not Found` | Sprint 8 (MongoDB) |
| POST | `/events` | Mongoose şema doğrulamasıyla yeni etkinlik oluşturma | `201 Created` | `400 Bad Request` | Sprint 8 (MongoDB) |
| PATCH | `/events/:id` | Etkinlik güncelleme | `200 OK` | `400, 404` | Sprint 9 |
| DELETE | `/events/:id` | Etkinlik silme | `204 No Content` | `404` | Sprint 9 |

### Şema ve Doğrulama Kuralları (`Event`)
- `title`: String, zorunlu (`required`), boşluklar kırpılır (`trim`), min 3, max 100 karakter.
- `category`: String, zorunlu (`required`), enum: `["Seminer", "Atölye", "Söyleşi", "Yarışma"]`.
- `capacity`: Number, min 0, varsayılan 0.
- `date`: String, zorunlu (`required`).
- `time`: String, varsayılan `""`.
- `location`: String, `trim`, varsayılan `""`.
- `description`: String, `trim`, max 500 karakter, varsayılan `""`.
- `timestamps`: `true` (`createdAt`, `updatedAt` otomatik oluşturulur).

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
`backend/requests/kampus-api.json` koleksiyonu Postman v2.1 şemasına uygun olarak hazırlanmıştır. Postman içerisine aktarılarak 6 temel istek doğrudan çalıştırılabilir:
1. `1 Health` (GET /health) -> 200 OK, öğrenci numarası doğrulaması
2. `2 Etkinlik listesi` (GET /events) -> 200 OK, seed sonrası 6 kayıt
3. `3 Tek etkinlik` (GET /events/:id) -> 200 OK, gerçek MongoDB `_id` ile tek etkinlik
4. `4 Olmayan etkinlik (404)` (GET /events/111111) -> 404 Not Found (CastError/500 değil)
5. `5 Etkinlik oluştur (201)` (POST /events) -> 201 Created, tam veriyle oluşturulan etkinlik ve `_id`
6. `6 Eksik veri (400)` (POST /events) -> 400 Bad Request, Mongoose şema doğrulama hatası
