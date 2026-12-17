# Dokumentasi Lengkap 48 Unit Test — Branch `main`

Dokumen ini menjelaskan seluruh **48 unit test** (dari **8 file test** Vitest) yang aktif di branch `main`, dikelompokkan berdasarkan **modul/komponen `.js`** yang diuji.

> **Catatan Teknis:** Seluruh 48 test merupakan **API Unit Test** yang menguji *route handler* backend (`src/app/api/**`)—yang menjadi sumber data dan logika bagi komponen UI (`src/components/*.js`)—dengan me-mock `@/lib/prisma` via `vi.mock()`.

---

## Ringkasan Distribusi Test per Komponen `.js`

| Kelompok Komponen / Modul `.js` | File API Route yang Diuji | File Test (`src/__tests__/`) | Jumlah Test |
| :--- | :--- | :--- | :---: |
| **1. Login (`login.js`)** | `src/app/api/auth/login/route.js` | `auth.test.js` (4), `review_fixes.test.js` (1) | **5** |
| **2. Register (`register.js`)** | `src/app/api/auth/register/route.js` | `auth.test.js` (4), `review_fixes.test.js` (1) | **5** |
| **3. Dashboard (`Dashboard.js`)** | `src/app/api/dashboard/route.js` | `dashboard.test.js` (2) | **2** |
| **4. Inventaris Barang (`Barang.js`, `BarangMember.js`)** | `src/app/api/barang/route.js`, `barang/[id]/route.js` | `barang.test.js` (5), `review_fixes.test.js` (5) | **10** |
| **5. Kategori Barang (`Kategori.js`)** | `src/app/api/kategori/route.js`, `kategori/[id]/route.js` | `kategori.test.js` (3) | **3** |
| **6. Peminjaman (`Peminjaman.js`, `PeminjamanMember.js`)** | `src/app/api/peminjaman/route.js`, `peminjaman/[id]/route.js` | `peminjaman.test.js` (7), `review_fixes.test.js` (6) | **13** |
| **7. Manajemen Pengguna (`Users.js`)** | `src/app/api/users/route.js`, `users/[id]/route.js` | `users.test.js` (4), `review_fixes.test.js` (3) | **7** |
| **8. Profil Saya (`profil.js`)** | `src/app/api/users/[id]/route.js` | `profil.test.js` (3) | **3** |
| **Total Keseluruhan** | | **8 File Test** | **48** |

---

## 1. Login — `src/components/login.js` (`src/app/api/auth/login/route.js`) — 5 Test

| # | Sumber File Test | Nama Test Case | Jenis & Penjelasan Pengujian |
| :-: | :--- | :--- | :--- |
| 1 | `auth.test.js` | `returns 400 when identifier or password is missing` | **Validasi Input:** Memastikan API menolak (`400`) jika NIM/Email atau password kosong. |
| 2 | `auth.test.js` | `returns 401 when user is not found` | **Autentikasi Gagal:** Memastikan API mengembalikan `401` jika NIM/Email tidak ditemukan di database. |
| 3 | `auth.test.js` | `returns 401 when password does not match` | **Autentikasi Gagal:** Memastikan API mengembalikan `401` jika password tidak cocok. |
| 4 | `auth.test.js` | `returns 200 and user info on valid credentials` | **Happy Path:** Memastikan login valid mengembalikan `200` dan data user (tanpa password). |
| 5 | `review_fixes.test.js` | `1. Login POST rejects whitespace-only identifier with 400 without querying DB` | **Regresi Bug (Whitespace):** Memastikan input NIM/Email berisi spasi saja (`"   "`) ditolak `400` sebelum query database. |

---

## 2. Register — `src/components/register.js` (`src/app/api/auth/register/route.js`) — 5 Test

| # | Sumber File Test | Nama Test Case | Jenis & Penjelasan Pengujian |
| :-: | :--- | :--- | :--- |
| 6 | `auth.test.js` | `returns 400 when required fields are missing` | **Validasi Input:** Memastikan registrasi gagal (`400`) jika NIM, Nama, Email, atau Password tidak diisi. |
| 7 | `auth.test.js` | `returns 400 when email format is invalid` | **Validasi Format:** Menolak (`400`) alamat email dengan format tidak valid. |
| 8 | `auth.test.js` | `returns 409 when NIM or Email already exists` | **Cegah Duplikasi:** Mengembalikan `409 Conflict` jika NIM atau Email sudah terdaftar. |
| 9 | `auth.test.js` | `creates user with auto-incremented IdUser and default Anggota role` | **Happy Path:** Memastikan akun baru terbuat (`201`) dengan `Role: 'Anggota'` otomatis. |
| 10 | `review_fixes.test.js` | `2. Register POST rejects whitespace-only Nama and invalid email domain with 400` | **Regresi Bug:** Menolak `Nama` berisi spasi saja dan email tanpa domain valid (misal `budi@invalid`). |

---

## 3. Dashboard — `src/components/Dashboard.js` (`src/app/api/dashboard/route.js`) — 2 Test

| # | Sumber File Test | Nama Test Case | Jenis & Penjelasan Pengujian |
| :-: | :--- | :--- | :--- |
| 11 | `dashboard.test.js` | `aggregates database counts and recent loan records` | **Agregasi Data:** Memverifikasi perhitungan statistik total user, barang, kategori, status peminjaman/barang, serta daftar peminjaman terbaru. |
| 12 | `dashboard.test.js` | `returns an error response when a dashboard query fails` | **Error Handling:** Memastikan kegagalan query database ditangani dengan respon error `500` JSON. |

---

## 4. Inventaris Barang — `src/components/Barang.js` & `BarangMember.js` — 10 Test

### 4a. `src/app/api/barang/route.js` (6 Test)

| # | Sumber File Test | Nama Test Case | Jenis & Penjelasan Pengujian |
| :-: | :--- | :--- | :--- |
| 13 | `barang.test.js` | `lists barang using supplied search filters` | **Filter & Query (`GET`):** Menguji pencarian barang berdasarkan `search`, `kategori`, dan `status`. |
| 14 | `barang.test.js` | `rejects invalid barang creation and creates valid barang` | **Validasi & Create (`POST`):** Menolak barang baru yang field wajibnya kosong (`400`) dan berhasil membuat barang valid (`201`). |
| 15 | `barang.test.js` | `rejects duplicate inventory codes` | **Cegah Duplikasi (`POST`):** Mengembalikan `409` jika `KodeInventaris` sudah ada. |
| 16 | `review_fixes.test.js` | `3. Barang GET returns 400 for non-numeric kategori query param` | **Regresi Validasi Query:** Menolak (`400`) parameter `?kategori=abc` yang bukan angka. |
| 17 | `review_fixes.test.js` | `4. Barang GET catches DB error and returns 500 JSON consistently` | **Regresi Error Handling:** Memastikan error database pada `GET` menghasilkan `500` JSON yang konsisten. |
| 18 | `review_fixes.test.js` | `5. Barang POST trims KodeInventaris before duplicate uniqueness check` | **Regresi Bug Trim:** Memastikan `"  INV-01  "` di-trim ke `"INV-01"` sebelum cek duplikasi di DB. |

### 4b. `src/app/api/barang/[id]/route.js` (4 Test)

| # | Sumber File Test | Nama Test Case | Jenis & Penjelasan Pengujian |
| :-: | :--- | :--- | :--- |
| 19 | `barang.test.js` | `retrieves, updates and deletes a barang` | **CRUD Detail (`GET`/`PUT`/`DELETE`):** Menguji pengambilan detail, pembaruan data, dan penghapusan barang bebas pinjam. |
| 20 | `barang.test.js` | `blocks deleting barang with an active loan and duplicate-code updates` | **Proteksi Relasi:** Memblokir hapus barang yang sedang dipinjam aktif dan menolak update ke `KodeInventaris` yang sudah dipakai. |
| 21 | `review_fixes.test.js` | `6. Barang [id] returns 400 on non-numeric id for GET, PUT, and DELETE` | **Regresi Validasi ID:** Mengembalikan `400` untuk ID non-numerik (misal `/api/barang/abc`) di semua method. |
| 22 | `review_fixes.test.js` | `7. Barang [id] PUT rejects whitespace-only NamaBarang and trims valid updates` | **Regresi Bug Trim (`PUT`):** Menolak `NamaBarang` spasi kosong (`400`) dan men-trim nilai valid sebelum disimpan. |

---

## 5. Kategori Barang — `src/components/Kategori.js` (`kategori/route.js` & `kategori/[id]/route.js`) — 3 Test

| # | Sumber File Test | Nama Test Case | Jenis & Penjelasan Pengujian |
| :-: | :--- | :--- | :--- |
| 23 | `kategori.test.js` | `lists and creates kategori` | **Read & Create:** Menampilkan daftar kategori (termasuk `_count` barang) serta membuat kategori baru (`201`) dan menolak nama kosong (`400`). |
| 24 | `kategori.test.js` | `updates kategori and prevents deleting a kategori that has barang` | **Update & Proteksi Hapus:** Menguji pembaruan nama kategori serta pemblokiran hapus (`400`) bila masih ada barang di kategori tersebut. |
| 25 | `kategori.test.js` | `deletes kategori when it has no barang` | **Delete Valid:** Berhasil menghapus kategori yang tidak berelasi dengan barang mana pun (`200`). |

---

## 6. Peminjaman — `src/components/Peminjaman.js` & `PeminjamanMember.js` — 13 Test

### 6a. `src/app/api/peminjaman/route.js` (7 Test)

| # | Sumber File Test | Nama Test Case | Jenis & Penjelasan Pengujian |
| :-: | :--- | :--- | :--- |
| 26 | `peminjaman.test.js` | `lists peminjaman using status and user filters` | **Filter (`GET`):** Menguji filter daftar peminjaman berdasarkan `status` dan `userId`. |
| 27 | `peminjaman.test.js` | `validates loan creation, refuses unavailable barang, and creates a pending loan` | **Create & Cek Stok (`POST`):** Menolak pengajuan jika field/item kosong (`400`) atau barang tidak `Tersedia` (`409`), dan membuat transaksi berstatus `Pending` (`201`). |
| 28 | `review_fixes.test.js` | `8. Peminjaman GET supports search query across TujuanPinjam, User Nama, and NIM` | **Fitur Baru (Search):** Menguji query `?search=` yang mencari pada `TujuanPinjam`, `User.Nama`, dan `User.Nim`. |
| 29 | `review_fixes.test.js` | `9. Peminjaman POST rejects whitespace-only TujuanPinjam with 400` | **Regresi Bug (Whitespace):** Menolak `TujuanPinjam` yang hanya berisi spasi kosong. |
| 30 | `review_fixes.test.js` | `10. Peminjaman POST rejects TglRencanaKembali earlier than or equal to TglPinjam` | **Regresi Edge Case Tanggal:** Menolak (`400`) jika tanggal rencana kembali lebih awal/sama dengan tanggal pinjam. |
| 31 | `review_fixes.test.js` | `11. Peminjaman POST rejects invalid date strings with 400` | **Regresi Format Tanggal:** Menolak (`400`) input string tanggal yang tidak valid (`not-a-date`). |
| 32 | `review_fixes.test.js` | `12. Peminjaman POST deduplicates duplicate item IDs before creating DetailPeminjaman` | **Regresi Deduplikasi Item:** Menghapus duplikasi ID barang (`[5, 5, 6]` → `[5, 6]`) sebelum insert ke `DetailPeminjaman`. |

### 6b. `src/app/api/peminjaman/[id]/route.js` (6 Test)

| # | Sumber File Test | Nama Test Case | Jenis & Penjelasan Pengujian |
| :-: | :--- | :--- | :--- |
| 33 | `peminjaman.test.js` | `retrieves a loan and reports when it is missing` | **Read Detail (`GET`):** Mengambil detail peminjaman dan mengembalikan `404` jika ID tidak ditemukan. |
| 34 | `peminjaman.test.js` | `approves pending loans transactionally and rejects pending loans` | **Transisi Status (`Approve`/`Reject`):** Memverifikasi approval via `$transaction` (ubah status barang ke `Dipinjam`) dan penolakan (`Rejected`). |
| 35 | `peminjaman.test.js` | `completes an approved loan and returns barang to available status` | **Pengembalian (`Complete`):** Memastikan verifikasi pengembalian mencatat `TglRealisasiKembali`, `CatatanKondisiKembali`, dan mengembalikan status barang ke `Tersedia`. |
| 36 | `peminjaman.test.js` | `cancels a pending loan and rejects invalid loan actions` | **Pembatalan (`Cancel`):** Menguji pembatalan oleh peminjam, proteksi `403` jika milik user lain, dan penolakan `Action` tidak dikenal (`400`). |
| 37 | `peminjaman.test.js` | `deletes only pending loans` | **Proteksi Hapus (`DELETE`):** Memblokir penghapusan transaksi berstatus `Approved` (`400`) dan mengizinkan hapus transaksi non-aktif. |
| 38 | `review_fixes.test.js` | `13. Peminjaman [id] returns 400 on invalid non-numeric id` | **Regresi Validasi ID:** Mengembalikan `400` jika parameter ID peminjaman bukan angka. |

---

## 7. Manajemen Pengguna — `src/components/Users.js` (`users/route.js` & `users/[id]/route.js`) — 7 Test

| # | Sumber File Test | Nama Test Case | Jenis & Penjelasan Pengujian |
| :-: | :--- | :--- | :--- |
| 39 | `users.test.js` | `lists users with search and creates a user` | **Read & Create:** Menguji pencarian user (`search`) dan pembuatan user baru dengan validasi field wajib. |
| 40 | `users.test.js` | `rejects duplicate users and retrieves/updates a user without replacing an omitted password` | **Cegah Duplikasi & Update:** Mengembalikan `409` jika NIM/Email bentrok, mengambil detail user, serta menjaga password lama tidak tertimpa saat `Password` tidak dikirim. |
| 41 | `users.test.js` | `blocks deleting a user with loan data and deletes an unused user` | **Proteksi Relasi Hapus:** Memblokir hapus (`400`) jika user masih memiliki riwayat peminjaman, dan berhasil menghapus user yang bersih. |
| 42 | `users.test.js` | `returns not found for a missing user` | **Error Handling `404`:** Mengembalikan `404` jika ID user tidak ditemukan. |
| 43 | `review_fixes.test.js` | `14. Users POST rejects whitespace-only Nim/Nama/Email and invalid email format` | **Regresi Validasi Input:** Menolak NIM/Nama/Email spasi kosong serta email tanpa format domain valid. |
| 44 | `review_fixes.test.js` | `15. Users POST omits Password field from 201 response payload` | **Regresi Keamanan Response:** Memastikan properti `Password` tidak ikut dikembalikan di JSON response `201` (dan `Email` di-lowercase). |
| 45 | `review_fixes.test.js` | `16. Users [id] returns 400 on invalid id and rejects whitespace-only Password on PUT` | **Regresi ID & Password Spasi:** Menolak ID non-numerik (`400`) dan menolak pembaruan password yang hanya berisi spasi. |

---

## 8. Profil Saya — `src/components/profil.js` (`src/app/api/users/[id]/route.js`) — 3 Test

| # | Sumber File Test | Nama Test Case | Jenis & Penjelasan Pengujian |
| :-: | :--- | :--- | :--- |
| 46 | `profil.test.js` | `updates profile attributes (NIM, Nama, Email) with a new Password` | **Update Profil & Password:** Memastikan perubahan data profil beserta penggantian password tersimpan sukses (`200`). |
| 47 | `profil.test.js` | `deletes user account when confirmed and no active loans exist` | **Hapus Akun Mandiri:** Memastikan akun user berhasil dihapus (`200`) jika tidak memiliki riwayat peminjaman. |
| 48 | `profil.test.js` | `rejects account deletion if user has active loan history` | **Proteksi Hapus Akun:** Memblokir penghapusan akun (`400`) jika user masih tercatat pada tabel peminjaman. |

---

**Cara Menjalankan Seluruh Test di Branch `main`:**
```bash
npx vitest run
```
Output yang diharapkan: **`Test Files 8 passed (8)`** dan **`Tests 48 passed (48)`**.
