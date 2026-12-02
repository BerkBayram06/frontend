# Kampüs Etkinlikleri — Backend REST API (Sprint 10)

Bu proje, Web Teknolojileri ve Programlama dersi **Sprint 10** kapsamında geliştirilen; MongoDB Atlas ve Mongoose kalıcı veri katmanına sahip, `bcryptjs` + JWT tabanlı kimlik doğrulama, korumalı yazma uç noktaları ve etkinlik sahipliği (`owner`) denetimi sunan Node.js + Express REST API sunucusudur.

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
      event-model.js        # Event Mongoose şeması ve modeli (owner ref, doğrulama kuralları, GG-AA-YYYY)
      user-model.js         # User Mongoose şeması ve modeli (unique email, passwordHash, toJSON gizleme)
    middleware/
      auth.js               # Bearer JWT doğrulama middleware'i (requireAuth)
    data/
      seed-events.js        # Başlangıç için 6 özgün kampüs etkinliği tohum verisi (GG-AA-YYYY tarihli, geçmiş/gelecek)
    utils/
      date.js               # Tarih ayrıştırma (parseDate), biçimlendirme (formatDate) ve gün başlangıcı (todayStart)
    seed.js                 # Veritabanını sıfırlayıp seed kullanıcısı ve 6 etkinliği ekleyen tohumlama betiği
    routes/
      auth-routes.js        # /auth endpoint yönlendirmeleri (/register, /login, /me)
      event-routes.js       # /events endpoint yönlendirmeleri (GET serbest, yazma rotaları korumalı)
    controllers/
      auth-controller.js    # Kayıt (register), giriş (login) ve oturum bilgisi (me)
      event-controller.js   # CRUD işlemleri, sahiplik kontrolü (403), filtre/arama ve upcoming
    app.js                  # Express uygulaması, CORS, JSON parser, /auth, /events, 404 ve hata middleware'i
    server.js               # Ortam değişkenleri (JWT_SECRET, JWT_EXPIRES_IN) ve DB bağlantısı ardından başlatma
  requests/
    kampus-api.json         # Postman Collection v2.1 test koleksiyonu (GG-AA-YYYY tarih biçimiyle güncel)
  .env                      # Yerel ortam değişkenleri (Git'e ASLA gitmez)
  .env.example              # Ortam değişkenleri şablonu (yer tutucu değerler)
  .gitignore                # node_modules ve .env dosyalarını hariç tutma kuralları
  package.json              # Paket bağımlılıkları (bcryptjs, jsonwebtoken, mongoose, express, cors, dotenv)
  README.md                 # Backend Sprint 10 dokümantasyonu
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

`.env` dosyasındaki yer tutucu değişkenleri yapılandırın (gerçek Atlas bilgilerinizi ve gizli JWT anahtarınızı yalnızca yerel `.env` dosyanıza girin; kod veya repoya asla yazmayın):
```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/kampus
JWT_SECRET=buraya-uzun-rastgele-bir-deger-yazin
JWT_EXPIRES_IN=1h
```
- `JWT_SECRET`: JWT imzalama ve doğrulama için zorunlu gizli anahtar (tanımsızsa sunucu başlamaz).
- `JWT_EXPIRES_IN`: JWT geçerlilik süresi (ör. `1h`; tanımsızsa sunucu başlamaz).

### 3. Veritabanını Tohumlama (Seed)
Veritabanını temizleyip 1 tohum kullanıcısı ve bu kullanıcıya bağlı 6 adet başlangıç etkinliğini MongoDB'ye yüklemek için:
```bash
npm run seed
```
Bu komut tekrar çalıştırıldığında önceki kullanıcı ve etkinlik kayıtlarını temizler (`deleteMany`) ve her zaman 1 tohum kullanıcısı ile tam 6 etkinlik bırakır (en az 2'si geçmiş tarihli, diğerleri gelecek tarihli).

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

Korumalı uç noktalarda token, HTTP isteğinin `Authorization` başlığında gönderilmelidir:
```text
Authorization: Bearer <token>
```

| Yöntem (Method) | Uç Nokta (Endpoint) | Amaç | Başarılı Yanıt | Hata Yanıtı | Durum |
|---|---|---|---|---|---|
| GET | `/health` | Sistem ve öğrenci sağlık kontrolü | `200 OK` | — | Sprint 7 & 8 |
| POST | `/auth/register` | Yeni kullanıcı kaydı (`passwordHash` olarak saklanır, yanıtta gizlenir) | `201 Created` | `400 Bad Request`, `409 Conflict` | çalışıyor |
| POST | `/auth/login` | Kullanıcı girişi ve `{ token, user }` üretimi | `200 OK` | `401 Unauthorized` | çalışıyor |
| GET | `/auth/me` | Bearer token sahibinin profil bilgisi (`Authorization: Bearer <token>`) | `200 OK` | `401 Unauthorized` | çalışıyor |
| GET | `/events` | Tüm etkinlik listesi (token gerekmez; `?category=...` ve `?search=...`, tarihe göre sıralı) | `200 OK` | `500 Server error` | çalışıyor |
| GET | `/events/upcoming` | Bugün ve sonrası etkinlikler (token gerekmez; tarihe ve saate göre artan sıralı) | `200 OK` | `500 Server error` | çalışıyor |
| GET | `/events/:id` | Belirtilen MongoDB `_id`'ye sahip tek etkinlik detayı (token gerekmez) | `200 OK` | `404 Not Found` | çalışıyor |
| POST | `/events` | Yeni etkinlik oluşturma (**Bearer token gerekli**, token yoksa `401`; `owner` token'dan alınır) | `201 Created` | `400 Bad Request`, `401 Unauthorized` | çalışıyor |
| PATCH | `/events/:id` | Etkinlik kısmi güncelleme (**Bearer token gerekli**, token yoksa `401`, **sahibi değilse `403`**) | `200 OK` | `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found` | çalışıyor |
| DELETE | `/events/:id` | Etkinlik silme, gövdesiz 204 yanıtı (**Bearer token gerekli**, token yoksa `401`, **sahibi değilse `403`**) | `204 No Content` | `401 Unauthorized`, `403 Forbidden`, `404 Not Found` | çalışıyor |

### Tarih Standardı ("GG-AA-YYYY")
- API genelinde tarihler her zaman `"GG-AA-YYYY"` metin biçiminde gönderilir ve alınır (örn. `"15-10-2026"`).
- Veritabanı katmanında ise gerçek `Date` nesnesi olarak saklanır; böylece kronolojik sıralama (`sort({ date: 1 })`) ve tarih aralığı karşılaştırmaları (`$gte: todayStart()`) doğru çalışır.
- Yanlış biçimde veya takvimde var olmayan bir tarih girildiğinde (`"2026-10-15"`, `"31-02-2026"` vb.) sunucu 500 değil, `400 Bad Request` döner.

### Şema ve Doğrulama Kuralları (`User` ve `Event`)
**User:**
- `name`: String, zorunlu (`required`), `trim`.
- `email`: String, zorunlu (`required`), benzersiz (`unique`), `lowercase`, `trim`.
- `passwordHash`: String, zorunlu (`required`). Düz parola saklanmaz; `toJSON` dönüşümünde `passwordHash` ve `__v` kaldırılır.
- `timestamps`: `true`.

**Event:**
- `owner`: ObjectId (`ref: "User"`), zorunlu (`required`). İstek gövdesinden değil, doğrulanan JWT token'dan atanır.
- `title`: String, zorunlu (`required`), boşluklar kırpılır (`trim`), min 3, max 100 karakter.
- `category`: String, zorunlu (`required`), enum: `["Seminer", "Atölye", "Söyleşi", "Yarışma"]`.
- `capacity`: Number, min 0, varsayılan 0.
- `date`: Date (setter: `parseDate`, getter: `formatDate`), zorunlu (`required`).
- `time`: String, varsayılan `""`.
- `location`: String, `trim`, varsayılan `""`.
- `description`: String, `trim`, max 500 karakter, varsayılan `""`.
- `timestamps`: `true` (`createdAt`, `updatedAt` otomatik oluşturulur).
- Korunan alanlar (`_id`, `createdAt`, `updatedAt`, `__v`, `owner`) PATCH ile değiştirilemez, gönderilirse 400 döner.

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
