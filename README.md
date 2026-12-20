# SIPINLAB — Sistem Informasi Peminjaman Alat Laboratorium

SIPINLAB adalah aplikasi berbasis web untuk membantu pengelolaan inventaris alat laboratorium, pencatatan peminjaman, pengembalian, dan pemantauan data alat.

## Demo Aplikasi

- **Frontend:** https://sipinlab-web-dev1.vercel.app
- **Backend API:** https://sipinlab-api-6px4.onrender.com/api

## Akun Demo

| Keterangan | Data |
|---|---|
| Email | admin@sipinlab.test |
| Password | password |
| Role | Admin |

## Teknologi yang Digunakan

### Frontend
- Vue.js 3
- Vite
- JavaScript
- Vue Router
- Axios
- Pinia

### Backend
- Laravel
- REST API
- Laravel Sanctum
- TiDB Cloud sebagai database

### Deployment
- Vercel untuk frontend
- Render untuk backend
- TiDB Cloud untuk database

## Fitur Utama

- Autentikasi pengguna.
- Dashboard admin.
- Pengelolaan data alat laboratorium.
- Pencatatan peminjaman alat.
- Pencatatan pengembalian alat.
- Pemantauan ketersediaan dan kondisi alat.
- Dukungan Progressive Web App (PWA).
- Dukungan akses offline dengan data yang telah tersimpan.

## Menjalankan Frontend Secara Lokal

### 1. Clone Repository

```bash
git clone https://github.com/Christaliaa/sipinlab-web.git
cd sipinlab-web
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Konfigurasi Environment

Buat file `.env` pada direktori utama:

```env
VITE_API_URL=https://sipinlab-api-6px4.onrender.com/api
```

Pastikan URL API diakhiri `/api` tanpa garis miring tambahan.

### 4. Jalankan Development Server

```bash
npm run dev
```

### 5. Build untuk Production

```bash
npm run build
```

### 6. Jalankan ESLint

```bash
npm run lint
```

## Repository

- Frontend: https://github.com/Christaliaa/sipinlab-web
- Backend: https://github.com/Christaliaa/sipinlab-api

## Versi

**SIPINLAB v1.0.0**