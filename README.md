# Classico — Buku Tahunan 2024

Album XII MIPA 2 SMAN 1 Srengat, dibuat oleh Rihin & Alip. Buka dua foto dari sampul, pilih kelas X–XII di album, atau baca pesan teman dan profil pengurus.

[Situs produksi](https://rehanamrllh.github.io/classico.github.io/) · [Hasil pengujian dan panduan rilis](.github/review/README.md)

## Pratinjau lokal

Dari direktori utama repositori, jalankan Python 3:

```sh
python -m http.server 8730 --bind 127.0.0.1
```

Buka <http://127.0.0.1:8730/>. Gunakan `python3` jika diperlukan. Tekan `Ctrl+C` untuk menghentikan server. Situs ini statis dan bisa dibuka tanpa memasang paket npm.

## Menggunakan album

- Pilih kelas untuk menyaring foto. Di penampil, geser foto atau gunakan tombol panah kiri/kanan. `Escape` menutup penampil dan mengembalikan fokus ke foto.
- Foto sampul membuka seluruh koleksi. Pilihan filter di album tetap tersimpan selama halaman terbuka.
- Tanpa JavaScript, semua foto tetap terlihat dan tautannya membuka berkas asli.

## Memperbarui isi

| Lokasi | Isi |
| --- | --- |
| `index.html` | Identitas kelas, metadata berbagi, foto, kutipan dan profil |
| `assets/yearbook.css` | Warna, tipografi, tata letak dan preferensi gerakan |
| `assets/yearbook.js` | Menu, filter, penampil, gestur dan keyboard |
| `assets/img/photos/` | Foto asli yang ditautkan oleh album |
| `assets/album/` | Pratinjau WebP, gambar kecil, sampul, logo dan gambar berbagi |
| `assets/portraits/`, `assets/fonts/` | Potret, fon lokal dan lisensi fon |

Untuk setiap `.photo`, cocokkan `data-grade`, keterangan, teks alternatif, dan `href` ke foto asli. Pasangkan `thumb-NAMA.webp` dengan `NAMA.webp` di `assets/album/`. Kedua tautan sampul harus sama persis dengan tautan foto di album. Jika jumlah atau susunan foto berubah, periksa jumlah awal `#results`, tata letak baris terakhir dan ekspektasi tes.

Gunakan tautan relatif agar halaman berfungsi di subdirektori GitHub Pages. Jika alamat proyek berubah, perbarui juga URL kanonis, metadata berbagi, `404.html`, dan tes. Pertahankan pengalihan dari `inner-page.html`, `photos-details.html`, dan `schedule-page.html`.

Pastikan ada izin sebelum menambahkan foto, kutipan, atau profil. Jangan cantumkan nomor telepon pribadi. Periksa juga isi tangkapan layar sebelum mengunggahnya.

## Pengujian

Gunakan Node.js 24 untuk pemeriksaan lokal:

```sh
node --check assets/yearbook.js
node --test
```

Untuk tes browser, jalankan server di atas dan buka terminal kedua dari direktori utama:

```sh
cd .github/qa
npm ci --ignore-scripts
npx playwright install chromium firefox webkit
node browser.mjs chromium
node browser.mjs firefox
node browser.mjs webkit
```

Di Linux gunakan `npx playwright install --with-deps chromium firefox webkit` jika pustaka sistem belum tersedia. Workflow [Yearbook](.github/workflows/yearbook.yml) menjalankan pemeriksaan saat ada pull request ke `main` dan saat `main` berubah. GitHub Pages menerbitkan isi direktori utama dari `main`.
