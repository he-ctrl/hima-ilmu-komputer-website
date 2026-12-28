# Website HIMA ILKOM — Universitas Narotama Surabaya

Website Himpunan Mahasiswa Ilmu Komputer (HIMA ILKOM) berbasis **Next.js (Node.js)**, siap deploy ke **Vercel**. Menampilkan kegiatan HIMA, dengan halaman login admin untuk menambah/mengelola kegiatan memakai sistem **section**.

## Fitur

- **Beranda publik**: hero HIMA ILKOM, daftar/grid kegiatan (foto sampul, judul, tanggal, kategori), pencarian, klik kegiatan untuk detail.
- **Detail kegiatan** menampilkan section berurutan:
  - **Section Word** — teks kaya (rich text) seperti dokumen Word.
  - **Section Media** — gambar atau video (upload file atau tempel URL, termasuk embed YouTube).
  - **Section Link** — tombol tautan ke media sosial / website (Instagram, WhatsApp, YouTube, Website, Lainnya).
- **Toggle dark/light mode** di navbar (pilihan tersimpan di browser).
- **Admin** di `/admin`: login, daftar kegiatan, tambah/edit/hapus kegiatan (judul, tanggal, kategori, foto sampul), dan **section builder**:
  - Tambah section Word / Media / Link, geser urutan naik-turun, hapus section.
  - **Editor Word** dengan toolbar ala Microsoft Word: pilihan font, ukuran font, **bold**, *italic*, underline, strikethrough, warna teks, warna sorot (highlight), rata kiri/tengah/kanan/justify, daftar bullet & nomor, sisip tautan, hapus format.
  - **Section Media**: upload gambar (otomatis dikompres/di-resize maks. 1280px jadi JPEG), upload video kecil, atau tempel URL gambar/video/YouTube.
  - **Section Link**: label tombol + URL + jenis tautan.
  - Ganti password admin dari dalam dashboard.

## Login Admin (default)

- URL: `/admin`
- Username: `admin`
- Password: `admin`

Segera ganti password setelah login pertama lewat menu "Ganti Password Admin" di dashboard.

## Database — Vercel KV (Upstash Redis)

Database memakai **Vercel KV** (integrasi Upstash Redis di Vercel). Saat deploy, tautkan store KV yang sudah ada ke project Vercel ini (Storage → KV → Connect Project), lalu Vercel otomatis menyuntikkan environment variable:

| Env var | Keterangan |
|---|---|
| `KV_REST_API_URL` | URL REST Vercel KV (otomatis dari integrasi) |
| `KV_REST_API_TOKEN` | Token REST Vercel KV (otomatis dari integrasi) |

Kode juga menerima nama env Upstash langsung sebagai fallback: `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN`.

Data disimpan dengan prefix kunci `hima-site:` (`hima-site:activities`, `hima-site:admin`, `hima-site:sessions`), jadi aman berbagi store KV yang sama dengan website lain.

Tanpa database terkonfigurasi, beranda tetap tampil dengan 3 kegiatan contoh (Workshop Wazuh, Pelatihan CasaOS, Future Class n8n) dan login/simpan admin menampilkan pesan error yang jelas. Kegiatan contoh menjadi data asli yang bisa diedit/dihapus begitu admin menyimpan perubahan pertama.

## Batas Media

- Gambar upload: dikompres di browser (maks. 1280px, JPEG) lalu disimpan sebagai data URL di database.
- Video upload langsung: **maks. 8 MB**. Video lebih besar: upload ke YouTube lalu tempel link-nya di Section Media (otomatis jadi embed).
- URL eksternal gambar/video/YouTube selalu bisa dipakai tanpa batas ukuran.

## Menjalankan Lokal

```bash
npm install
npm run dev    # pengembangan
npm run build  # build produksi
npm start      # jalankan hasil build
```

Untuk fitur admin lokal, atur `KV_REST_API_URL` dan `KV_REST_API_TOKEN` di `.env.local`.

## Deploy ke Vercel

1. Import folder ini sebagai project Vercel (framework: Next.js, root directory folder ini).
2. Di tab **Storage**, tautkan store **Vercel KV** yang sudah ada ke project ini.
3. Deploy. Buka `/admin`, login `admin` / `admin`, lalu ganti password.
