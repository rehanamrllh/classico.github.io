# Pemeriksaan rilis Classico

Perbandingan visual: `22672be` (produksi) dan `931ea15` (sampul terbaru). Lihat [PR #2](https://github.com/rehanamrllh/classico.github.io/pull/2) untuk status CI dan persetujuan saat ini.

## Tampilan awal

Kedua versi dibuka di Edge pada ukuran layar yang sama, sebelum menggulir. Klik gambar untuk melihat ukuran aslinya. Pada sampul baru, tulisan “Once in a lifetime” berada di atas nama Classico. Di layar lebar, kedua Polaroid mengapit judul dan keempat garis orbit bertemu dengan bintangnya.

| Ukuran | Sebelum | Sesudah |
| --- | --- | --- |
| 1440 × 900 | ![Desktop lama](before1440.jpg) | ![Desktop baru](after1440.jpg) |
| 2560 × 1440 | ![Layar lebar sebelum perubahan](before2560.jpg) | ![Sampul baru di layar lebar](after2560.jpg) |
| 390 × 844 | ![Ponsel lama](before390.jpg) | ![Ponsel baru](after390.jpg) |

Pada desktop 1440 px, lebar dokumen berubah dari 1538 menjadi 1440 px. Jumlah `encodedBodySize` resource yang tercatat di browser turun dari 34,38 MB menjadi 0,77 MB di desktop dan 0,43 MB di ponsel. Ini satu pengamatan lokal per ukuran dengan konteks browser baru; dokumen utama serta resource lintas asal tanpa izin pengukuran tidak terhitung.

## Phase 8 — QA lokal

Hasil QA dan Lighthouse di bawah ini berasal dari `8b6bc28`. Untuk sampul `931ea15`, [CI tiga mesin browser lulus](https://github.com/rehanamrllh/classico.github.io/actions/runs/50579302684). Pemeriksaan tambahan di Chromium mengonfirmasi posisi ujung orbit di pusat bintang pada delapan lebar layar dari 320 hingga 3440 px.

- 11 tes Node lulus. Sintaks JavaScript dan `git diff --check` lulus.
- Playwright di Windows: Chromium 161, Firefox 162 dan WebKit 27.2. Diuji pada 10 lebar layar per mesin, menu sentuh simulasi, keyboard, filter X/XI/XII (3/4/3), kecocokan tautan asli untuk semua foto, penutupan dialog, dan akses tanpa JavaScript.
- Edge: 13 ukuran 320–1440 px dan 9 ukuran 1567–3440 px untuk sampul. Uji geser simulasi, pergantian filter cepat, pembalikan saat membuka catatan, dan preferensi pengurangan gerakan lulus.
- Edge: simulasi `/classico.github.io/`, tiga pengalihan lama, dan pemulihan dari URL bertingkat yang hilang lulus dengan JavaScript aktif maupun nonaktif. axe-core tidak menemukan pelanggaran pada halaman ponsel, menu, penampil, desktop, dan 404.

Lighthouse 13.9.1, Edge headless, server lokal, satu pengukuran akhir untuk setiap profil. Skor produksi bisa berbeda.

| Profil | Performa | Aksesibilitas | Praktik terbaik | SEO | LCP | TBT | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Ponsel | 96 | 100 | 100 | 100 | 2,6 dtk | 0 ms | 0,063 |
| Desktop | 100 | 100 | 100 | 100 | 0,3 dtk | 0 ms | 0,002 |

Prioritas pengujian lanjutan: periksa waktu tampil foto utama pada jaringan ponsel. LCP lokal ponsel sedikit melebihi sasaran 2,5 detik.

## Phase 9 — Pemeliharaan

Petunjuk pratinjau, perubahan konten dan tes ada di [README](../../README.md). Workflow Yearbook hanya membaca isi repositori dan menguji situs. Lihat [riwayat pemeriksaan](https://github.com/rehanamrllh/classico.github.io/actions/workflows/yearbook.yml).

## Phase 10 — Daftar periksa rilis

1. Uji pada perangkat fisik iOS/Safari dan Android/Chrome: putar layar, buka dua foto sampul, geser bolak-balik, perbesar foto asli dan kembali ke filter. Pastikan teks dapat dibaca ketika diperbesar.
2. Dengan VoiceOver atau NVDA, periksa urutan fokus, nama tautan, perubahan jumlah hasil, judul dan posisi foto, serta fokus setelah menutup dialog. Catat perangkat, versi dan temuan di PR.
3. Tinjau gambar pembanding, konfirmasi izin publikasi dan periksa hasil Yearbook serta CodeQL pada commit terbaru. Minta persetujuan pemilik sebelum mengubah status draft atau menggabungkan PR.
4. Setelah persetujuan, gabungkan melalui GitHub. Pantau pekerjaan Pages dari `main` dan catat SHA yang diterbitkan. Jangan membuat rilis atau tag sebelum persetujuan.
5. Di situs produksi, cek sampul, `#photos`, `#testimonials`, `#about`, gambar berbagi, tautan asli, tiga URL lama, serta URL bertingkat yang seharusnya menghasilkan 404. Ulangi pengukuran Lighthouse. Catat hasil di PR.

**Jika terjadi regresi:** siapkan PR perbaikan. Jika perlu membatalkan penggabungan, gunakan fitur Revert GitHub melalui PR terpisah dan tinjau isi sebelum merge. Versi lama memuat kontak pribadi; pastikan kontak itu tetap dihapus. Jangan menulis ulang riwayat. Setelah Pages menerbitkan perbaikan, ulangi pemeriksaan produksi.
