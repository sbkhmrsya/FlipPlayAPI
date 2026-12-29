# FlipPlay

## Deskripsi Proyek
**FlipPlay** adalah aplikasi web hiburan digital yang menyatukan layanan streaming video dan bacaan digital (**Anime, Drama, Manga, dan Light Novel**) dalam satu platform. Proyek ini merupakan lanjutan dari Modul 5 dengan integrasi frontend berbasis JavaScript murni (Vite + Tailwind CSS) ke REST API Laravel yang sudah dilengkapi autentikasi JWT, pembagian role (`user` & `creator`), Creator Studio, upload file cover/thumbnail, serta konfigurasi CORS.

## Teknologi
- **Backend:** Laravel, SQLite, JWT Auth (`php-open-source-saver/jwt-auth`)
- **Frontend:** HTML, CSS, JavaScript (ES Modules), Vite, Tailwind CSS
- **Dokumentasi & Pengujian:** Markdown (`docs/API.md`), Postman Collection

## Kebutuhan Sistem
- PHP 8.3+
- Composer
- Node.js 20.19+ atau 22.12+

## Langkah Instalasi, Konfigurasi, dan Menjalankan Proyek

### 1. Instalasi & Konfigurasi Backend (Laravel API)
```bash
composer install
composer require php-open-source-saver/jwt-auth   # jika belum ada di composer.json
cp .env.example .env                              # Windows: copy .env.example .env
php artisan key:generate
php artisan vendor:publish --provider="PHPOpenSourceSaver\JWTAuth\Providers\LaravelServiceProvider"
php artisan jwt:secret
php artisan migrate
php artisan db:seed --class=MediaSeeder
php artisan db:seed --class=CreatorSeeder
php artisan storage:link
```

> Pastikan file `.env` sudah sesuai dengan environment lokal Anda dan **jangan** di-commit ke Git.

### 2. Instalasi & Build Frontend
```bash
cd frontend
cp .env.example .env   # Windows: copy .env.example .env
npm install
npm run build          # hasil build masuk ke public/frontend/
```
Base URL API diatur terpusat melalui variabel `VITE_API_BASE_URL` di `frontend/.env` (default: `http://127.0.0.1:8000/api`).

### 3. Menjalankan Proyek
- **Mode terpadu (satu URL):**
  ```bash
  php artisan serve
  ```
  Lalu buka **`http://127.0.0.1:8000/`**.
- **Mode terpisah / development frontend (opsional):**
  Jalankan `php artisan serve` di terminal pertama, lalu di terminal kedua:
  ```bash
  cd frontend
  npm run dev
  ```
  Buka **`http://localhost:5173`**. Pastikan `allowed_origins` di `config/cors.php` mencakup origin frontend yang digunakan.

## Akun Demo
- **Creator (pengelola konten):**
  - Email: `creator@flipplay.test`
  - Password: `creator12345`
- **User (pengguna biasa):**
  - Buat akun baru melalui menu **Daftar** (`#/register`), otomatis mendapatkan role `user`.

## Daftar Fitur & Cara Penggunaan

1. **Registrasi & Login (JWT Authentication)**
   - Buka menu **Daftar** (`#/register`) untuk membuat akun baru dengan role `user`.
   - Buka menu **Masuk** (`#/login`) untuk login. Token JWT (`token`) dan role (`userRole`) otomatis disimpan di `localStorage` dan dilampirkan pada setiap request ke protected route melalui header `Authorization: Bearer <token>`.
   - Jika data tidak valid (`422`), pesan error validasi ditampilkan langsung di bawah masing-masing field.

2. **Logout & Penanganan Sesi Berakhir (401)**
   - Klik tombol **Keluar** di navbar untuk memanggil `POST /api/auth/logout` dan menghapus `token` serta `userRole` dari `localStorage`.
   - Jika token kedaluwarsa, tidak valid, atau dihapus lewat DevTools lalu pengguna mencoba aksi protected (`401`), sesi dibersihkan dan pengguna otomatis dialihkan ke `#/login` dengan pesan sesi berakhir.

3. **Katalog Konten, Pencarian & Filter Aura (Halaman Utama)**
   - Halaman utama mengambil daftar konten langsung dari `GET /api/media` lengkap dengan loading state (`Memuat…`) dan tombol **Coba lagi** jika gagal.
   - Gunakan kolom pencarian untuk mencari judul atau tombol Aura (`Semua`, `High Energy`, `Melancholy`, `Binge Mode`) untuk memfilter konten.

4. **Koleksi Saya (`#/collection`)**
   - Pengguna yang sudah login dapat menekan tombol **Tambah ke koleksi** pada kartu konten di halaman utama.
   - Buka menu **Koleksi Saya** di navbar untuk melihat daftar konten yang disimpan (`GET /api/users/{id}/collection`) atau menghapusnya (`DELETE /api/media/{id}/remove-from-collection`).

5. **Role-Based UI & Route Guard Creator Studio (`#/studio`)**
   - Menu **Creator Studio** hanya ditampilkan di navbar untuk pengguna dengan role `creator`.
   - Jika pengguna tanpa login atau dengan role `user` membuka `#/studio` secara langsung, sistem otomatis mengalihkan ke `#/login` dengan pesan penolakan akses (`403` / belum login) tanpa membuat halaman error/crash.

6. **Creator Studio: CRUD Konten & Upload File (`FormData`)**
   - Setelah login sebagai `creator`, buka **Creator Studio** (`#/studio`).
   - **Tambah konten:** isi Judul, Jenis, Genre, Deskripsi, dan unggah cover (`jpg`, `png`, `webp`, maks. 2 MB) menggunakan `FormData`, lalu klik **Simpan**. Konten baru langsung tampil di halaman utama beserta cover dari URL API.
   - **Ubah konten:** klik **Ubah** pada kartu konten, edit data atau ganti cover (dikirim via `POST` + `_method: PATCH`), lalu klik **Simpan**.
   - **Hapus konten:** klik **Hapus** pada kartu konten dan konfirmasi penghapusan.

7. **Loading State & Pencegahan Double-Submit**
   - Setiap proses fetch menampilkan indikator `Memuat…` dan tombol aksi dinonaktifkan sementara (`Memproses…`) selama request berjalan.

## Dokumentasi
- **Dokumentasi Endpoint API:** [docs/API.md](docs/API.md)
- **Postman Collection:** import file `docs/FlipPlay.postman_collection.json` di Postman untuk menguji seluruh endpoint API.

## Struktur Folder
- `app/` : controller, model, middleware, form request, dan API resource
- `routes/api.php` : daftar endpoint REST API
- `routes/web.php` : route web (menampilkan hasil build frontend di `/`)
- `database/` : migration, factory, dan seeder
- `frontend/` : source code frontend (HTML, CSS, JavaScript, Vite)
- `public/frontend/` : hasil build frontend yang disajikan Laravel di `/`
- `docs/` : dokumentasi endpoint API dan Postman Collection
