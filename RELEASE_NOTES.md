# SIPINLAB v1.0.0

## 1. Ringkasan
SIPINLAB merupakan aplikasi web untuk pengelolaan inventaris dan peminjaman alat laboratorium. Aplikasi ini membantu Admin dan Petugas dalam memantau ketersediaan alat, mengelola data inventaris, serta mengelola transaksi peminjaman.

## 2. Fitur Utama
- Autentikasi pengguna dengan peran Admin dan Petugas.
- Dashboard untuk menampilkan ringkasan inventaris.
- Pengelolaan data alat laboratorium.
- Pengelolaan kategori alat.
- Pengajuan dan pengelolaan peminjaman.
- Informasi jumlah dan ketersediaan alat.
- Progressive Web App (PWA) yang mendukung instalasi aplikasi.
- Shortcut PWA untuk membuka halaman pencatatan peminjaman.
- Caching data API kategori menggunakan strategi StaleWhileRevalidate.
- Penghapusan cache API ketika pengguna logout.

## 3. Teknologi yang Digunakan

### Frontend
- Vue.js 3
- Vite
- JavaScript
- Vue Router
- Pinia
- Axios
- Progressive Web App (PWA)

### Backend
- Laravel
- REST API
- Laravel Sanctum

### Database dan Deployment
- TiDB Cloud sebagai layanan database.
- Vercel untuk deployment frontend.
- Render untuk deployment backend.
- GitHub untuk pengelolaan source code dan version control.
- GitHub Actions untuk otomatisasi pemeriksaan kode dan build.

## 4. Informasi Deployment
- Frontend: https://sipinlab-web-dev1.vercel.app
- Backend API: https://sipinlab-api-6px4.onrender.com/api
- GitHub Frontend: https://github.com/Christaliaa/sipinlab-web
- GitHub Release: https://github.com/Christaliaa/sipinlab-web/releases/tag/v1.0.0

## 5. Batasan yang Diketahui
- Backend menggunakan layanan Render yang dapat mengalami cold start setelah periode tidak aktif, sehingga permintaan pertama membutuhkan waktu lebih lama.
- Ketersediaan aplikasi bergantung pada koneksi internet dan layanan hosting.
- Fitur yang membutuhkan komunikasi dengan backend tidak dapat berfungsi secara penuh ketika offline.
- Data yang tersedia secara offline terbatas pada aset dan data yang sebelumnya berhasil disimpan dalam cache.
- Penggunaan layanan hosting mengikuti batasan paket layanan yang digunakan.

## 6. Pengujian
- Build frontend berhasil dijalankan menggunakan Vite.
- PWA berhasil menghasilkan manifest.webmanifest dan service worker.
- Pengujian autentikasi dan fitur utama aplikasi telah dilakukan.
- GitHub Actions digunakan untuk menjalankan pemeriksaan lint dan build secara otomatis.

## 7. Versi
- Nama aplikasi: SIPINLAB
- Versi: 1.0.0
- Jenis rilis: Initial Release
