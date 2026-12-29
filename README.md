# FlipPlay

API Laravel (JWT, role, Creator Studio, upload file) dan frontend Vite.

## Kebutuhan
PHP 8.3+, Composer, Node.js 20.19+ atau 22.12+.

## Menjalankan API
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
php artisan serve
```

## Menjalankan frontend (terminal kedua)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Buka http://localhost:5173. Base URL API diatur lewat `VITE_API_BASE_URL` di `frontend/.env`.

## Akun creator (seeder)
`creator@flipplay.test` / `creator12345`. Akun dari halaman daftar berperan `user`.

## Dokumentasi
- Endpoint: [docs/API.md](docs/API.md)
- Postman: import `docs/FlipPlay.postman_collection.json`


## Teknologi
Laravel, SQLite, JWT, JavaScript, Vite, Tailwind CSS, Postman

## Struktur folder
- `app/` : controller, model, middleware, request
- `routes/api.php` : daftar endpoint
- `database/` : migration dan seeder
- `frontend/` : tampilan (HTML, CSS, JavaScript)
- `docs/` : dokumentasi API dan Postman Collection