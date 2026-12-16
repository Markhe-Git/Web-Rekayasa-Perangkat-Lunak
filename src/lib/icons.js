/**
 * Pusat konfigurasi semua ikon website Pintika.
 *
 * Cara mengganti ikon emoji dengan SVG:
 * 1. Taruh file .svg Anda ke folder `public/icons/` (misalnya `public/icons/search.svg`).
 * 2. Isi properti `src` dengan path relatif dari root public, contoh: `src: '/icons/search.svg'`.
 * 3. Selama `src` masih kosong (''), website otomatis menampilkan `fallback` (emoji bawaan).
 */
export const ICONS = {
      // Brand & Navigasi Sidebar
      brand: { src: '/icons/brand.svg', fallback: '📌', label: 'Logo Pintika' },
      dashboard: { src: '/icons/dashboard.svg', fallback: '⊞', label: 'Menu Dashboard' },
      peminjaman: { src: '/icons/peminjaman.svg', fallback: '📋', label: 'Menu Peminjaman' },
      barang: { src: '/icons/barang.svg', fallback: '📦', label: 'Menu Barang / Inventaris' },
      kategori: { src: '/icons/kategori.svg', fallback: '🏷️', label: 'Menu Kategori' },
      users: { src: '/icons/users.svg', fallback: '👥', label: 'Menu Pengguna' },
      user: { src: '/icons/user.svg', fallback: '👤', label: 'Pengguna / Profil / Peminjam' },
      logout: { src: '/icons/logout.svg', fallback: '🚪', label: 'Keluar / Logout' },
      menu: { src: '/icons/menu.svg', fallback: '☰', label: 'Menu Mobile' },
      close: { src: '/icons/close.svg', fallback: '✕', label: 'Tutup Modal / Tolak / Silang' },

      // Aksi, Toolbar & Form
      search: { src: '/icons/search.svg', fallback: '🔍', label: 'Pencarian' },
      lock: { src: '/icons/lock.svg', fallback: '🔒', label: 'Password / Mode Hanya Lihat' },
      eye: { src: '/icons/eye.svg', fallback: '👁️', label: 'Tampilkan Password' },
      eyeOff: { src: '/icons/eyeOff.svg', fallback: '🙈', label: 'Sembunyikan Password' },
      trash: { src: '/icons/trash.svg', fallback: '🗑️', label: 'Hapus Data' },
      undo: { src: '/icons/undo.svg', fallback: '↩️', label: 'Batalkan Pengajuan' },
      save: { src: '/icons/save.svg', fallback: '💾', label: 'Simpan Profil' },
      edit: { src: '/icons/edit.svg', fallback: '✏️', label: 'Edit / Ubah' },
      note: { src: '/icons/note.svg', fallback: '📝', label: 'Catatan / Daftar / Edit' },
      check: { src: '/icons/check.svg', fallback: '✓', label: 'Setujui / Centang' },

      // Status, Alert & Role Badge
      warning: { src: '/icons/warning.svg', fallback: '⚠️', label: 'Peringatan / Error' },
      success: { src: '/icons/success.svg', fallback: '✅', label: 'Berhasil / Sukses' },
      celebrate: { src: '/icons/celebrate.svg', fallback: '🎉', label: 'Registrasi Berhasil' },
      block: { src: '/icons/block.svg', fallback: '⛔', label: 'Tindakan Berbahaya' },
      info: { src: '/icons/info.svg', fallback: '💡', label: 'Informasi / Tips' },
      shield: { src: '/icons/shield.svg', fallback: '🛡️', label: 'Role Admin' },
      crown: { src: '/icons/crown.svg', fallback: '👑', label: 'Badge Administrator' },
      graduation: { src: '/icons/graduation.svg', fallback: '🎓', label: 'NIM / Badge Anggota' },
      nim: { src: '/icons/nim.svg', fallback: '🆔', label: 'Nomor Induk Mahasiswa' },
      email: { src: '/icons/email.svg', fallback: '✉️', label: 'Email' },
      pending: { src: '/icons/pending.svg', fallback: '⏳', label: 'Menunggu Persetujuan' },
      sync: { src: '/icons/sync.svg', fallback: '🔄', label: 'Sedang Dipinjam' },
      wave: { src: '/icons/wave.svg', fallback: '👋', label: 'Sapaan Selamat Datang' },
    };
