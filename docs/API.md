# Endpoint API
Base URL: `http://127.0.0.1:8000/api`. Auth "JWT" berarti wajib header `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | /auth/register | - | - | Daftar (name, email, password min. 8) |
| POST | /auth/login | - | - | Login, mengembalikan token |
| GET | /auth/me | JWT | semua | Data pengguna login |
| POST | /auth/logout | JWT | semua | Membatalkan token |
| GET | /media | - | - | Daftar konten (search, jenis, is_available) |
| GET | /media/{id} | - | - | Detail konten |
| POST | /media/{id}/add-to-collection | JWT | semua | Tambah ke koleksi (user_id) |
| DELETE | /media/{id}/remove-from-collection | JWT | semua | Hapus dari koleksi (user_id) |
| GET | /users/{id}/collection | JWT | semua | Koleksi pengguna |
| GET | /creator/media | JWT | creator | Daftar konten |
| POST | /creator/media | JWT | creator | Tambah konten (judul, jenis, genre, thumbnail) |
| GET | /creator/media/{id} | JWT | creator | Detail konten |
| PUT/PATCH | /creator/media/{id} | JWT | creator | Ubah konten (dengan file: POST + _method) |
| DELETE | /creator/media/{id} | JWT | creator | Hapus konten |
