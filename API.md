# worm-api — Endpoint Referansı

Base URL: `http://<host>:3000`

---

## Genel Notlar

- Tüm istek gövdeleri `Content-Type: application/json` gerektirir.
- Rate limiting IP başına in-memory sliding window ile uygulanır.
  - `POST /inspect` → 10 istek / dakika
  - `POST /jobs` → 20 istek / dakika
- Token doğrulama hataları `400` veya `410` döner (aşağıdaki hata tablosuna bakın).
- `5xx` hataların `details` alanı production ortamında gizlenir.

---

## POST /inspect

URL'den oynatılabilir format listesini çeker. yt-dlp `--dump-json` çıktısını parse eder, 30 saniye timeout uygulanır.

**Rate limit:** 10 istek / dakika / IP

**Request**

```json
{
  "url": "https://youtube.com/watch?v=..."
}
```

| Alan  | Tip    | Zorunlu | Açıklama               |
| ----- | ------ | ------- | ---------------------- |
| `url` | string | ✓       | Geçerli bir URL olmalı |

**Response `200`**

```json
{
  "title": "Video Adı",
  "duration": 243,
  "thumbnail": "https://i.ytimg.com/vi/xxx/maxresdefault.jpg",
  "uploader": "Kanal Adı",
  "formats": [
    {
      "formatId": "137",
      "ext": "mp4",
      "height": 1080,
      "fps": 30,
      "vcodec": "avc1.640028",
      "acodec": "none",
      "fileSizeBytes": 52428800,
      "note": "1080p",
      "hasVideo": true,
      "hasAudio": false
    },
    {
      "formatId": "140",
      "ext": "m4a",
      "height": null,
      "fps": null,
      "vcodec": "none",
      "acodec": "mp4a.40.2",
      "fileSizeBytes": 4194304,
      "note": "128k",
      "hasVideo": false,
      "hasAudio": true
    }
  ]
}
```

**Format nesnesi alanları:**

| Alan            | Tip            | Açıklama                                                |
| --------------- | -------------- | ------------------------------------------------------- |
| `formatId`      | string         | yt-dlp format ID'si. `POST /jobs` isteğinde kullanılır. |
| `ext`           | string         | Dosya uzantısı (`mp4`, `webm`, `m4a`, vb.)              |
| `height`        | number \| null | Dikey çözünürlük (piksel). Ses formatlarında `null`.    |
| `fps`           | number \| null | Kare hızı. Ses formatlarında `null`.                    |
| `vcodec`        | string         | Video codec. Ses formatlarında `"none"`.                |
| `acodec`        | string         | Audio codec. Video-only formatlarda `"none"`.           |
| `fileSizeBytes` | number \| null | Dosya boyutu (byte). Bilinmiyorsa `null`.               |
| `note`          | string \| null | Kalite notu (`"1080p"`, `"128k"`, vb.)                  |
| `hasVideo`      | boolean        | `vcodec !== "none"`                                     |
| `hasAudio`      | boolean        | `acodec !== "none"`                                     |

> **Not:** Çoğu platform video ve audioyu ayrı stream olarak sunar (`hasVideo=true, hasAudio=false` + `hasVideo=false, hasAudio=true`). Bunları birleştirerek indirmek için `formatId`'leri `+` ile birleştirin: `"137+140"`.

**Hatalar**

| HTTP  | Code             | Sebep                                                          |
| ----- | ---------------- | -------------------------------------------------------------- |
| `400` | `BAD_REQUEST`    | `url` geçerli URL değil                                        |
| `422` | `UNPROCESSABLE`  | URL desteklenmiyor, video bulunamıyor veya format listesi boş  |
| `429` | `RATE_LIMITED`   | Dakikada 10'dan fazla istek                                    |
| `500` | `INTERNAL_ERROR` | yt-dlp binary bulunamadı (`YTDLP_NOT_FOUND`) veya parse hatası |

---

## POST /jobs

İndirme job'u oluşturur ve kuyruğa ekler. İş asenkron işlenir; ilerlemeyi `GET /jobs/:id` ile takip edin.

**Rate limit:** 20 istek / dakika / IP

**Request**

```json
{
  "url": "https://youtube.com/watch?v=...",
  "formatId": "137+140",
  "outputExt": "mp4"
}
```

| Alan        | Tip    | Zorunlu | Açıklama                             |
| ----------- | ------ | ------- | ------------------------------------ |
| `url`       | string | ✓       | Geçerli bir URL olmalı               |
| `formatId`  | string | ✓       | yt-dlp format seçici (aşağıya bakın) |
| `outputExt` | string | —       | Çıkış uzantısı. Varsayılan: `"mp4"`  |

**`formatId` değerleri:**

| Değer          | Açıklama                                                                             |
| -------------- | ------------------------------------------------------------------------------------ |
| `"best-video"` | Preset: `bestvideo+bestaudio/best` → mp4. `outputExt` görmezden gelinir.             |
| `"best-audio"` | Preset: `bestaudio/best` → mp3, en yüksek kalite VBR. `outputExt` görmezden gelinir. |
| `"137"`        | `/inspect`'ten gelen tek stream ID'si (video veya audio)                             |
| `"137+140"`    | `/inspect`'ten birleştirilen video+audio stream ID'si                                |

**`outputExt` kabul edilen değerler:** `mp4` `mkv` `webm` `mp3` `m4a` `opus`

> `formatId` preset değilse string direkt olarak `yt-dlp --format <formatId>` şeklinde geçirilir, herhangi bir parse yapılmaz. `+` sözdizimi yt-dlp'ye aittir.

**Response `201`**

```json
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Hatalar**

| HTTP  | Code           | Sebep                                                              |
| ----- | -------------- | ------------------------------------------------------------------ |
| `400` | `BAD_REQUEST`  | Zorunlu alan eksik, `url` geçersiz veya `outputExt` desteklenmiyor |
| `429` | `RATE_LIMITED` | Dakikada 20'den fazla istek                                        |

---

## GET /jobs/:id

Job durumunu ve indirme ilerlemesini döner.

**Response `200`**

```json
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "active",
  "progress": 43,
  "stage": "video",
  "downloadToken": null,
  "error": null,
  "createdAt": "2026-04-09T10:00:00.000Z",
  "completedAt": null
}
```

**Alanlar:**

| Alan            | Tip            | Açıklama                                                      |
| --------------- | -------------- | ------------------------------------------------------------- |
| `jobId`         | string         | UUID                                                          |
| `status`        | string         | İş durumu (aşağıya bakın)                                     |
| `progress`      | number         | `0–100` arası tam sayı                                        |
| `stage`         | string         | İndirme aşaması (aşağıya bakın)                               |
| `downloadToken` | string \| null | JWT. Yalnızca `status: "completed"` iken dolu.                |
| `error`         | string \| null | Hata mesajı. Yalnızca `status: "failed"` iken dolu.           |
| `createdAt`     | string         | ISO 8601 timestamp                                            |
| `completedAt`   | string \| null | ISO 8601 timestamp. Yalnızca `status: "completed"` iken dolu. |

**`status` değerleri:**

| Değer       | Açıklama                                           |
| ----------- | -------------------------------------------------- |
| `waiting`   | Kuyrukta bekliyor                                  |
| `active`    | İndirme devam ediyor                               |
| `completed` | Tamamlandı — `downloadToken` ve `completedAt` dolu |
| `failed`    | Hata oluştu — `error` alanında sebep var           |
| `cancelled` | `DELETE /jobs/:id` ile iptal edildi                |

**`stage` değerleri** (yalnızca `status: "active"` iken anlamlıdır; diğer durumlarda `"waiting"` döner):

| Değer     | Açıklama                              |
| --------- | ------------------------------------- |
| `waiting` | Süreç başlamadı                       |
| `video`   | Video stream indiriliyor              |
| `audio`   | Audio stream indiriliyor              |
| `merging` | ffmpeg ile stream'ler birleştiriliyor |
| `saving`  | Dosya diske yazılıyor                 |

**`progress` hesaplama:**

- **Tek stream** (`"140"`, `"best-audio"`, vb.): `0–99%` arası raporlanır, tamamlandığında `100%`.
- **Combined stream** (`"137+140"`, `"best-video"`, vb.): İlerleme geriye gitmez.
  - Video stream → `0–49%`
  - Audio stream → `50–98%`
  - Merging / Saving → `99–100%`

**Tamamlanmış job örneği:**

```json
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "progress": 100,
  "stage": "waiting",
  "downloadToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "error": null,
  "createdAt": "2026-04-09T10:00:00.000Z",
  "completedAt": "2026-04-09T10:02:15.000Z"
}
```

**Başarısız job örneği:**

```json
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "failed",
  "progress": 0,
  "stage": "waiting",
  "downloadToken": null,
  "error": "Download failed (exit 1)",
  "createdAt": "2026-04-09T10:00:00.000Z",
  "completedAt": null
}
```

**Hatalar**

| HTTP  | Code        | Sebep                         |
| ----- | ----------- | ----------------------------- |
| `404` | `NOT_FOUND` | Verilen ID ile job bulunamadı |

---

## DELETE /jobs/:id

Job'u iptal eder. Aktif indirme varsa `SIGTERM` ile durdurur. Kuyruktaki kaydı ve disk üzerindeki dosyaları siler.

**Response `204`** — Gövde yok

**Hatalar**

| HTTP  | Code        | Sebep                         |
| ----- | ----------- | ----------------------------- |
| `404` | `NOT_FOUND` | Verilen ID ile job bulunamadı |

---

## GET /file/:token

`downloadToken` ile dosyayı binary stream olarak döner. Token geçerliliği JWT ile doğrulanır (varsayılan TTL: 1 saat).

**Response `200`**

```
Content-Type: video/mp4
Content-Disposition: attachment; filename="Video%20Ad%C4%B1.mp4"
Content-Length: 52428800
Accept-Ranges: bytes

<binary stream>
```

**Desteklenen MIME tipleri:**

| Uzantı | MIME                       |
| ------ | -------------------------- |
| `mp4`  | `video/mp4`                |
| `mkv`  | `video/x-matroska`         |
| `webm` | `video/webm`               |
| `mp3`  | `audio/mpeg`               |
| `m4a`  | `audio/mp4`                |
| `opus` | `audio/opus`               |
| `ogg`  | `audio/ogg`                |
| `flac` | `audio/flac`               |
| diğer  | `application/octet-stream` |

**Hatalar**

| HTTP  | Code          | Sebep                                                                                                    |
| ----- | ------------- | -------------------------------------------------------------------------------------------------------- |
| `400` | `BAD_REQUEST` | Token geçersiz veya malformed. Ayrıca job henüz tamamlanmamışsa (`state !== "completed"`) bu hata döner. |
| `404` | `NOT_FOUND`   | Token geçerli ama job bulunamadı                                                                         |
| `410` | `GONE`        | Token süresi dolmuş (`TokenExpiredError`)                                                                |
| `410` | `GONE`        | Dosya diskten silinmiş (job temizlendi)                                                                  |

---

## GET /file/:token/info

Dosyayı indirmeden metadata döner. Token doğrulama `GET /file/:token` ile aynıdır.

**Response `200`**

```json
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "fileName": "Video Adı.mp4",
  "mimeType": "video/mp4",
  "fileSizeBytes": 52428800,
  "completedAt": "2026-04-09T10:02:15.000Z",
  "available": true
}
```

| Alan            | Tip     | Açıklama                                                                               |
| --------------- | ------- | -------------------------------------------------------------------------------------- |
| `jobId`         | string  | İlgili job UUID'si                                                                     |
| `fileName`      | string  | Sanitize edilmiş dosya adı (max 200 karakter, path traversal karakterleri temizlenmiş) |
| `mimeType`      | string  | MIME tipi                                                                              |
| `fileSizeBytes` | number  | Dosya boyutu (byte)                                                                    |
| `completedAt`   | string  | ISO 8601 timestamp                                                                     |
| `available`     | boolean | Dosya hâlâ diskte mevcut mu                                                            |

**Hatalar**

| HTTP  | Code          | Sebep                                          |
| ----- | ------------- | ---------------------------------------------- |
| `400` | `BAD_REQUEST` | Token geçersiz veya malformed                  |
| `404` | `NOT_FOUND`   | Token geçerli ama job bulunamadı               |
| `410` | `GONE`        | Token süresi dolmuş veya dosya metadata'sı yok |

---

## GET /health

Servis sağlık kontrolü.

**Response `200`**

```json
{
  "status": "ok",
  "timestamp": "2026-04-09T10:00:00.000Z"
}
```

---

## Genel Hata Formatı

```json
{
  "error": {
    "code": "HATA_KODU",
    "message": "İnsan tarafından okunabilir açıklama",
    "details": {}
  }
}
```

> `details` alanı yalnızca `400` ve `422` hatalarında ve development ortamında döner. Production'da `5xx` hataların `details`'ı gizlenir.

**Hata kodları:**

| HTTP  | Code             | Sınıf                                                                      |
| ----- | ---------------- | -------------------------------------------------------------------------- |
| `400` | `BAD_REQUEST`    | Geçersiz istek gövdesi, parametre veya tamamlanmamış job'a erişim girişimi |
| `404` | `NOT_FOUND`      | Job veya route bulunamadı                                                  |
| `410` | `GONE`           | Token süresi dolmuş veya dosya silinmiş                                    |
| `422` | `UNPROCESSABLE`  | Desteklenmeyen URL, format listesi boş veya yt-dlp parse hatası            |
| `429` | `RATE_LIMITED`   | IP başına istek limiti aşıldı                                              |
| `500` | `INTERNAL_ERROR` | Sunucu hatası (yt-dlp binary yok, dosya sistemi hatası, vb.)               |

---

## Tipik Mobil Akış

```
1. POST /inspect
       ↓ title, duration, thumbnail, formats[]

2. Kullanıcı kalite seçer
   → video-only format + audio-only format → birleştir: "137+140"
   → veya preset: "best-video" / "best-audio"

3. POST /jobs  { url, formatId: "137+140", outputExt: "mp4" }
       ↓ { jobId }

4. GET /jobs/:id  (polling, örn. her 1–2 saniyede)
       ↓ { status, progress, stage, downloadToken }
   → status !== "completed" ise devam et
   → status === "failed"    ise hata göster
   → status === "completed" ise 5. adıma geç

5. GET /file/:token/info  → fileName, fileSizeBytes (opsiyonel önizleme)

6. GET /file/:token  → expo-file-system ile kaydet

7. DELETE /jobs/:id  → temizlik (opsiyonel)
```

---

## Ortam Değişkenleri

| Değişken             | Varsayılan            | Açıklama                                                      |
| -------------------- | --------------------- | ------------------------------------------------------------- |
| `PORT`               | `3000`                | HTTP sunucu portu                                             |
| `REDIS_URL`          | —                     | BullMQ kuyruğu için Redis bağlantı URL'si (zorunlu)           |
| `JWT_SECRET`         | —                     | Token imzalama anahtarı, min 16 karakter (zorunlu)            |
| `JWT_TTL_SECONDS`    | `3600`                | `downloadToken` geçerlilik süresi (saniye)                    |
| `DOWNLOAD_BASE_DIR`  | `/tmp/worm-downloads` | İndirilen dosyaların saklandığı dizin                         |
| `WORKER_CONCURRENCY` | `3`                   | Eş zamanlı maksimum indirme sayısı                            |
| `MAX_JOB_AGE_HOURS`  | `24`                  | (Yapılandırma mevcut, temizleme mekanizması uygulama bağımlı) |
| `NODE_ENV`           | `development`         | `development` \| `production` \| `test`                       |
