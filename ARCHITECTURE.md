# Arsitektur Sistem — Pintika

Dokumen ini menjelaskan struktur direktori, fungsi modul, dan keputusan arsitektur proyek **Pintika** (Sistem Manajemen Inventaris & Peminjaman Barang).

**Tech Stack Aktual:**
- **Framework:** Next.js 16 (App Router) + React 19
- **Database & ORM:** MySQL + Prisma ORM v6
- **Testing:** Vitest v5 + Testing Library (`jsdom`)
- **CI/CD:** GitHub Actions + Vercel (`vitest run && next build`)

---

## 1. Struktur Folder Proyek

```text
Web-Rekayasa-Perangkat-Lunak/
├── .github/
│   └── workflows/
│       └── ci.yml                 # Pipeline CI/CD (Vitest gatekeeper & Next.js build)
├── prisma/
│   ├── schema.prisma              # Definisi skema database MySQL & model Prisma
│   └── seed.js                    # Script seeding data awal
├── src/
│   ├── app/
│   │   ├── api/                   # REST API Route Handlers (App Router)
│   │   │   ├── auth/              # Endpoint login & register
│   │   │   ├── barang/            # Endpoint CRUD barang & detail [id]
│   │   │   ├── dashboard/         # Endpoint ringkasan statistik
│   │   │   ├── kategori/          # Endpoint CRUD kategori & detail [id]
│   │   │   ├── peminjaman/        # Endpoint transaksi peminjaman & detail [id]
│   │   │   ├── sync/              # Endpoint sinkronisasi data
│   │   │   └── users/             # Endpoint manajemen user & detail [id]
│   │   ├── globals.css            # Global styling
│   │   ├── layout.js              # Root layout aplikasi
│   │   └── page.js                # Halaman utama
│   ├── components/                # Komponen UI React (Client Components)
│   │   ├── Barang.js, BarangMember.js
│   │   ├── Dashboard.js, Sidebar.js, ConfirmModal.js
│   │   ├── Kategori.js, Users.js, profil.js
│   │   ├── Peminjaman.js, PeminjamanMember.js
│   │   └── login.js, register.js
│   ├── lib/
│   │   └── prisma.js              # Singleton PrismaClient instance
│   └── __tests__/                 # 9 suite unit test Vitest (200 test cases)
│       ├── auth.test.js
│       ├── barang.test.js
│       ├── dashboard.test.js
│       ├── kategori.test.js
│       ├── peminjaman.test.js
│       ├── profil.test.js
│       ├── security.test.js
│       ├── sync.test.js
│       └── users.test.js
├── package.json                   # Dependensi & skrip build/test
├── vitest.config.mjs              # Konfigurasi Vitest (alias @ -> src, jsdom)
└── vitest.setup.js                # Setup global environment pengujian
```

---

## 2. Fungsi Folder Utama

- **`src/app/`**: Menangani routing halaman (`page.js`, `layout.js`) dan seluruh endpoint backend melalui Next.js App Router API Routes (`src/app/api/**`), termasuk validasi request, otorisasi role, dan pemanggilan query database.
- **`src/components/`**: Berisi komponen antarmuka pengguna (UI) berbasis React yang dipisahkan berdasarkan peran dan fitur (misalnya `Barang.js` untuk admin dan `BarangMember.js` untuk anggota).
- **`src/lib/`**: Menyimpan utilitas bersama, khususnya `prisma.js` yang mengekspor instance tunggal `PrismaClient` agar koneksi ke MySQL efisien dan tidak bocor saat hot-reload.
- **`prisma/`**: Pusat konfigurasi basis data (`schema.prisma` untuk relasi tabel MySQL dan `seed.js` untuk data awal).
- **`src/__tests__/`**: Berisi 200 unit test Vitest yang menguji API route, validasi input, keamanan, dan logika bisnis secara terisolasi.
- **Catatan `src/services/` & `__mocks__/`**: Saat ini logika akses data langsung ditangani oleh `src/app/api/` melalui `src/lib/prisma.js`, sedangkan mocking dependensi (seperti Prisma) dilakukan langsung di dalam `src/__tests__/` dan `vitest.setup.js` menggunakan `vi.mock()`.

---

## 3. Alasan Teknis Pemilihan Arsitektur

1. **Separation of Concerns (Pemisahan Tanggung Jawab)**
   UI (`src/components`), endpoint & logika server (`src/app/api`), dan akses database (`src/lib/prisma.js` + `prisma/`) dipisah secara tegas. Perubahan pada skema MySQL atau query Prisma tidak langsung merusak komponen UI selama kontrak API tetap terjaga.
2. **Testability dengan Vitest Mocking**
   Dengan memusatkan koneksi database di `src/lib/prisma.js`, seluruh API route dapat diuji secara cepat di `src/__tests__/` tanpa harus terhubung ke server MySQL asli—cukup dengan melakukan mock pada modul `@/lib/prisma` menggunakan `vi.mock()`.
3. **Maintainability & Deployment Gatekeeping**
   Struktur modular per fitur memudahkan pelacakan bug dan penambahan fitur baru. Skrip `"build": "vitest run && next build"` di `package.json` serta pipeline `.github/workflows/ci.yml` memastikan setiap perubahan kode harus lolos 200 unit test sebelum dapat di-build dan di-deploy ke produksi.
