# Kampüs Etkinlikleri — Sprint 6 + Vize 

Web Teknolojileri ve Programlama Dersi — **Sprint 6 + Vize** Teslim Projesi.

## Öğrenci Bilgileri
- **Ad Soyad:** Hamza Berk Bayram
- **Öğrenci Numarası:** 2311012828
- **GitHub Repository:** [https://github.com/BerkBayram06/frontend](https://github.com/BerkBayram06/frontend)
- **Canlı Vercel Yayını:** [https://hamzaberkbayram-frontend.vercel.app](https://hamzaberkbayram-frontend.vercel.app) *(veya Vercel Proje Adresi)*

---

## Proje Hakkında (Sprint 6 Özeti)

Bu sprintte Sprint 5'ten devralınan tek sayfalı (SPA) yapı, **React Router v7** ve **React Context API** kullanılarak çok sayfalı, durum yönetimli ve doğrulamalı modern bir mimariye dönüştürülmüştür.

### Temel Yenilikler ve Mimari:
1. **React Router Entegrasyonu:** Eski callback tabanlı sayfa state'i kaldırılarak 10 adet adres tanımlandı.
2. **React Context API (`EventsContext`):** Etkinliklerin durumu merkezi olarak yönetilir; Ekleme, Güncelleme, Silme işlemleri anında tüm sayfalara (Ana Sayfa, Etkinlikler, Yönetim) yansır.
3. **EventForm ve Doğrulama (`validateEvent`):** React kontrollü form mimarisi, 7 adet katı doğrulama kuralı ve erişilebilir hata bildirimleri (`aria-invalid`, `.hata-metni`).
4. **Yönetim Paneli (`AdminPage`):** Masaüstünde tablo, mobilde duyarlı (responsive) kart görünümü; silme öncesi `window.confirm` onayı.
5. **Giriş ve Kayıt Sayfaları (`LoginPage`, `RegisterPage`, `ForgotPasswordPage`):** Kontrollü formlar, format ve şifre eşleşme doğrulamaları.
6. **Duyarlı (Responsive) Tasarım:** 360–390 px ve üstü ekranlarda yatay taşma olmadan tam mobil uyum ve öğrenci numarasına dayalı renk paleti (`--no: 2311012828;`).

---

## 10 Route Haritası

| Adres | Sayfa Bileşeni | Açıklama |
|---|---|---|
| `/` | `HomePage` | Yaklaşan 2 etkinlik ve hızlı bağlantılar |
| `/events` | `EventsPage` | Arama ve kategori filtreli tüm etkinlikler |
| `/events/:id` | `EventDetailPage` | Dinamik ID parametreli etkinlik detay sayfası |
| `/admin` | `AdminPage` | Etkinlik listesi tablosu, düzenleme ve onaylı silme |
| `/admin/new` | `AddEventPage` | Yeni etkinlik ekleme formu |
| `/admin/:id/edit` | `EditEventPage` | Etkinlik güncelleme formu |
| `/login` | `LoginPage` | Kontrollü giriş formu |
| `/register` | `RegisterPage` | Kontrollü kayıt formu (şifre tekrar kontrolü) |
| `/forgot-password` | `ForgotPasswordPage` | Şifre sıfırlama talep formu (demo) |
| `*` | `NotFoundPage` | 404 Sayfa bulunamadı ekranı |

---

## Proje Klasör Yapısı

```text
frontend/
  src/
    components/
      layout/
        Header.tsx
        Navigation.tsx
        Footer.tsx
      events/
        EventCard.tsx
        EventList.tsx
        EventFilter.tsx
        EventDetail.tsx
      forms/
        EventForm.tsx
    context/
      EventsContext.tsx
    pages/
      HomePage.tsx
      EventsPage.tsx
      EventDetailPage.tsx
      AdminPage.tsx
      AddEventPage.tsx
      EditEventPage.tsx
      LoginPage.tsx
      RegisterPage.tsx
      ForgotPasswordPage.tsx
      NotFoundPage.tsx
    data/
      events.ts
    types/
      campus-event.ts
      EventFormData.ts
    utils/
      filter-events.ts
      format-date.ts
      validate-event.ts
    App.tsx
    App.css
    index.css
    main.tsx
  vercel.json
  package.json
  tsconfig.json
  vite.config.ts
```

---

## Kurulum ve Çalıştırma

### Gereksinimler
- Node.js (v18 veya üzeri)
- npm

### 1. Bağımlılıkları Yükleme
```bash
npm install
```

### 2. Geliştirme Sunucusunu Başlatma
```bash
npm run dev
```

### 3. Üretim Derlemesi (Build)
```bash
npm run build
```

### 4. Derleme Önizleme (Preview)
```bash
npm run preview
```

---

# Kampüs Etkinlikleri — Sprint 7 (Node + Express REST API)

Web Teknolojileri ve Programlama Dersi — **Sprint 7** Teslim Projesi.

Bu sprintte mevcut React + Vite + TypeScript frontend yapısı korunmuş; repo köküne veri sağlayan bağımsız bir Node.js + Express REST API (`backend/`) mimarisi eklenmiştir.

## Sprint 7 Mimarisi

```text
frontend/  → React + Vite · http://localhost:5173 · Bu sprintte değişmedi
backend/   → Node + Express · http://localhost:3000 · Yeni REST API servisi (in-memory)
```

### Backend Ne İşe Yarar?
Backend, kampüs etkinlikleri verisini yönetmek ve istemcilere sunmak üzere tasarlanmış RESTful bir API servisidir:
- **`GET /health`:** API durumunu ve öğrenci numarasını (`2311012828`) doğrular.
- **`GET /events`:** Bellek içi etkinlik listesini döndürür (`?category=...` filtresi destekler).
- **`GET /events/:id`:** Belirli bir etkinliğin detayını döndürür (bulunamadığında 404).
- **`POST /events`:** Doğrulama kurallarından geçen yeni etkinliği ekler (201 döner; eksik veride 400).

Ayrıntılı REST sözleşmesi, mimari detaylar ve Postman koleksiyonu için [backend/README.md](backend/README.md) dosyasını inceleyebilirsiniz.

### Backend Kurulum ve Çalıştırma

```bash
cd backend
npm install
npm run dev
```

Sunucu varsayılan olarak `http://localhost:3000` adresinde çalışmaya başlar.

---

# Kampüs Etkinlikleri — Sprint 8 (MongoDB Atlas + Mongoose Kalıcı Veri)

Web Teknolojileri ve Programlama Dersi — **Sprint 8** Teslim Projesi.

Bu sprintte sunucu kapanınca kaybolan bellek içi (in-memory) veri yapısı terk edilmiş; etkinlik verileri **MongoDB Atlas** bulut veritabanında kalıcı hale getirilmiştir.

## Öğrenci Bilgileri
- **Ad Soyad:** Hamza Berk Bayram
- **Öğrenci Numarası:** 2311012828

## Sprint 8 Mimarisi ve Temel Yenilikler

```text
frontend/  → React + Vite · Dokunulmadı / Değişmedi (Sprint 11'de bağlanacak)
backend/   → Node + Express + Mongoose + MongoDB Atlas · http://localhost:3000
```

1. **MongoDB Atlas Bağlantısı (`src/config/database.js`):** `MONGODB_URI` ortam değişkeni üzerinden Atlas bulut kümesine güvenli bağlantı. Sunucu ancak veritabanı bağlantısı kurulduktan sonra dinlemeye başlar.
2. **Mongoose Şeması ve Modeli (`src/models/event-model.js`):** `title` (required, trim, 3-100 karakter), `category` (enum: Seminer, Atölye, Söyleşi, Yarışma), `capacity` (min: 0), `date` (required), `timestamps` (createdAt, updatedAt) kuralları.
3. **Tohumlama (Seed) Betiği (`npm run seed`):** `src/seed.js` ve `src/data/seed-events.js` ile veritabanını temizleyip 6 adet özgün kampüs etkinliğini yükler.
4. **MongoDB Destekli Controller (`src/controllers/event-controller.js`):**
   - `GET /events`: Veritabanından tarihe göre sıralı listeleme (kategori filtresi destekler).
   - `GET /events/:id`: `isValidObjectId` kontrolü ile geçerli olmayan veya bulunamayan id'lerde 404 döner (CastError/500 engellendi).
   - `POST /events`: Şema seviyesinde doğrulama ile 201 Created döner; eksik veya geçersiz veride 400 Bad Request döner.
5. **Merkezi Hata Yakalama Middleware'i (`src/app.js`):** Beklenmeyen hatalarda istemciye standart `500 Server error` döner; sunucu çökmez ve `/health` çalışmaya devam eder.
6. **Kalıcılık (Persistence):** Sunucu durdurulup yeniden başlatılsa dahi eklenen tüm etkinlikler MongoDB Atlas üzerinde korunur.

### Backend Kurulum ve Çalıştırma

```bash
cd backend
npm install
npm run seed   # 6 adet başlangıç etkinliğini MongoDB'ye yükler
npm run dev    # Geliştirme sunucusunu başlatır (http://localhost:3000)
```

Detaylı REST sözleşmesi, şema kuralları ve Postman test koleksiyonu için [backend/README.md](backend/README.md) dosyasını inceleyebilirsiniz.

---

# Kampüs Etkinlikleri — Sprint 9 (CRUD Tamamlama, Filtreleme, /upcoming ve GG-AA-YYYY Tarih)

Web Teknolojileri ve Programlama Dersi — **Sprint 9** Teslim Projesi.

Bu sprintte mevcut Sprint 8 MongoDB backend altyapısı üzerine tam CRUD desteği (PATCH ve DELETE), dinamik arama ve kategori filtreleme, yaklaşan etkinliklerin ayrı listelenmesi (`/upcoming`) ve "GG-AA-YYYY" standart tarih yönetimi eklenmiştir.

## Öğrenci Bilgileri
- **Ad Soyad:** Hamza Berk Bayram
- **Öğrenci Numarası:** 2311012828
- **GitHub Repository:** [https://github.com/BerkBayram06/frontend](https://github.com/BerkBayram06/frontend)

## Sprint 9 Temel Yenilikleri

1. **GG-AA-YYYY Tarih Formatı ve Çift Yönlü Dönüşüm (`src/utils/date.js`):**
   - API seviyesinde `"GG-AA-YYYY"` biçimi (örn. `"15-10-2026"`) kullanılır.
   - Veritabanı seviyesinde gerçek `Date` nesnesi saklanır (`setter: parseDate`, `getter: formatDate`). Bu sayede tarih sıralamaları ve `$gte` karşılaştırmaları alfabetik değil kronolojik yapılır.
   - Yanlış tarih biçimleri veya geçersiz günler (örn. `"31-02-2026"`) `400 Bad Request` ile reddedilir.
2. **Kısmi Güncelleme (`PATCH /events/:id`):**
   - Yalnızca istek gövdesinde gönderilen alanlar güncellenir.
   - `runValidators: true` ile şema kuralları (enum, min/max, trim) işletilir.
   - Boş gövde (`{}`) veya korunan alanların (`_id`, `createdAt`, `updatedAt`, `__v`) değiştirilmeye çalışılması durumunda `400 Bad Request` döner.
   - Bulunamayan veya geçersiz ID için `404 Not Found` döner.
3. **Güvenli Silme (`DELETE /events/:id`):**
   - Belirtilen ID'ye sahip etkinlik başarıyla silindiğinde gövdesiz `204 No Content` döner (`res.status(204).end()`).
   - Olmayan veya önceden silinmiş bir ID tekrar silinmek istendiğinde `404 Not Found` döner.
4. **Dinamik Arama ve Kategori Filtresi (`GET /events`):**
   - `?category=...`: Belirli kategorideki etkinlikleri filtreler.
   - `?search=...`: Başlık (`title`) alanında büyük/küçük harf duyarsız (`$options: "i"`) arama yapar. Regex özel karakterleri (`(`, `*`, `?` vb.) otomatik kaçırılarak sunucu hatası (500) engellenir.
   - İki filtre birlikte veya ayrı ayrı kullanılabilir.
5. **Yaklaşan Etkinlikler Uç Noktası (`GET /events/upcoming`):**
   - Bugün ve sonrasındaki etkinlikleri kronolojik sırayla (`date: 1, time: 1`) listeler.
   - Express route önceliği gereği, `/:id` parametreli sabit yoldan önce tanımlanarak `upcoming` kelimesinin bir ID olarak algılanması ve 404 dönmesi engellenmiştir.
6. **Tohumlama (Seed) Verisinde Geçmiş Tarih:**
   - 6 başlangıç etkinliğinden 2'si bugünden önceki tarihlerle tohumlanır; böylece `/upcoming` uç noktasının geçmiş etkinlikleri filtrelediği doğrulanabilir.

### Backend Kurulum ve Çalıştırma

```bash
cd backend
npm install
npm run seed   # 6 adet başlangıç etkinliğini MongoDB Atlas'a yükler
npm run dev    # Geliştirme sunucusunu başlatır (http://localhost:3000)
```

Detaylı REST sözleşmesi, şema kuralları ve test sonuçları için [backend/README.md](backend/README.md) dosyasını inceleyebilirsiniz.

---

# Kampüs Etkinlikleri — Sprint 10 (Kimlik Doğrulama, JWT ve Etkinlik Sahipliği)

Web Teknolojileri ve Programlama Dersi — **Sprint 10** Teslim Projesi.

Bu sprintte mevcut Sprint 9 MongoDB/Express backend altyapısı korunarak üzerine `bcryptjs` ile parola özetleme (hash), `jsonwebtoken` (JWT) ile kimlik doğrulama, korumalı yazma uç noktaları ve etkinlik sahipliği (`owner`) denetimi eklenmiştir. Frontend dosyalarına dokunulmamıştır.

## Öğrenci Bilgileri
- **Ad Soyad:** Hamza Berk Bayram
- **Öğrenci Numarası:** 2311012828
- **GitHub Repository:** [https://github.com/BerkBayram06/frontend](https://github.com/BerkBayram06/frontend)

## Sprint 10 Temel Yenilikleri

1. **Kullanıcı Modeli (`src/models/user-model.js`):**
   - `name`, `email` (`unique`, `lowercase`, `trim`) ve `passwordHash` alanları tanımlanmıştır.
   - `toJSON` dönüşümü ile `passwordHash` ve `__v` alanları tüm API yanıtlarından otomatik olarak gizlenir.
2. **Kayıt, Giriş ve Oturum Bilgisi (`POST /auth/register`, `POST /auth/login`, `GET /auth/me`):**
   - `POST /auth/register`: Alan ve parola uzunluğu (en az 6 karakter) doğrulamalarıyla (eksik/geçersizde `400`, tekrarlı e-postada `409`), parolayı `bcryptjs` ile hash'leyerek `201 Created` döner.
   - `POST /auth/login`: E-posta/parola doğrulaması sonrasında `process.env.JWT_SECRET` ve `process.env.JWT_EXPIRES_IN` ile imzalanmış `{ token, user }` yanıtı (`200 OK`) üretir. Hatalı e-posta ve hatalı parola durumlarında aynı `401` mesajı döndürülür.
   - `GET /auth/me`: `Authorization: Bearer <token>` doğrulamasıyla token sahibini (`200 OK`) döndürür.
3. **JWT Doğrulama Middleware'i (`src/middleware/auth.js`) ve Zorunlu Ortam Değişkenleri (`src/server.js`):**
   - Kod içinde yedek secret bulundurulmaz; `JWT_SECRET` veya `JWT_EXPIRES_IN` tanımlı değilse sunucu `process.exit(1)` ile durur.
   - Eksik, bozuk, farklı anahtarla imzalanmış veya süresi dolmuş token'larda `401 Unauthorized` döner.
4. **Korumalı Yazma Rotaları ve Etkinlik Sahipliği (`owner`):**
   - `GET /events`, `GET /events/upcoming` ve `GET /events/:id` herkes için token istemeden çalışmaya devam eder.
   - `POST /events`, `PATCH /events/:id` ve `DELETE /events/:id` rotaları token gerektirir (token yoksa `401`).
   - Etkinlik oluştururken `owner` değeri istek gövdesinden değil doğrulanmış token'dan (`req.user.id`) atanır; `PATCH` ile `owner` değiştirilemez (`400`).
   - Başka bir kullanıcının etkinliğini güncellemeye veya silmeye çalışan kullanıcı `403 Forbidden` alır; olmayan/geçersiz ID'ler `404 Not Found` dönmeye devam eder.
5. **Güncellenmiş Tohumlama (`src/seed.js`):**
   - `npm run seed` kullanıcıları ve etkinlikleri temizleyerek rastgele hash'li parolaya sahip bir tohum kullanıcısı ve bu kullanıcıya bağlı 6 özgün etkinliği (2 geçmiş, 4 gelecek tarihli) ekler.

### Backend Kurulum ve Çalıştırma

```bash
cd backend
npm install
npm run seed   # 1 tohum kullanıcısı ve 6 etkinliği MongoDB Atlas'a yükler
npm run dev    # Geliştirme sunucusunu başlatır (http://localhost:3000)
```

Ayrıntılı REST sözleşmesi ve `.env` değişken açıklamaları için [backend/README.md](backend/README.md) dosyasını inceleyebilirsiniz.



