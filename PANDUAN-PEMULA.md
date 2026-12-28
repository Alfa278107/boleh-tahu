# Panduan Pemula: Menjalankan & Mengelola Blog Boleh_Tahu (100% Gratis)

Selamat! Website blog pribadi **Boleh_Tahu** sudah siap pakai. Kamu **tidak perlu mengerti koding** untuk menjalankan atau memperbarui isi blog ini. Setelah selesai mengikuti langkah persiapan di bawah (cukup dilakukan **sekali saja**), selanjutnya kamu tinggal menulis artikel dan mengganti profil lewat tampilan visual yang rapi.

---

## Ringkasan Alur Kerja Setelah Aktif

Setiap kali kamu ingin menambah artikel atau mengganti foto profil:
1. Buka **Pages CMS** (`https://app.pagescms.org`) lewat browser (HP atau laptop).
2. Tulis artikel / ubah pengaturan lalu klik **Save**.
3. Tunggu sekitar **30–60 detik** — GitHub akan otomatis memperbarui website kamu dan langsung tayang ke publik!

---

## Langkah 1: Buat Akun GitHub & Unggah Folder Blog Ini

GitHub berfungsi sebagai "gudang file" sekaligus penyedia hosting gratis (GitHub Pages) untuk website kamu.

1. Buka [https://github.com](https://github.com) lalu klik **Sign up** untuk membuat akun gratis (gunakan email aktif kamu).
2. Setelah masuk ke akun GitHub, klik tombol **+** di pojok kanan atas → pilih **New repository**.
3. Isi pengaturannya:
   - **Repository name**: ketik misalnya `boleh-tahu` (bebas, tanpa spasi).
   - **Visibility**: pilih **Public** (wajib *Public* agar GitHub Pages gratis bisa aktif).
   - Biarkan pilihan lainnya kosong, lalu klik **Create repository**.
4. Di halaman repository baru yang masih kosong, klik link kecil bertuliskan **uploading an existing file**.
5. Buka folder `blog-boleh-tahu` di komputer kamu.
   - **PENTING:** Pastikan file dan folder yang diawali tanda titik ikut terpilih, yaitu file **`.pages.yml`** dan folder **`.github`**.
     - Di **Linux**: tekan `Ctrl + H` di jendela folder untuk memunculkan file bertitik.
     - Di **Mac**: tekan `Cmd + Shift + .` (titik).
     - Di **Windows**: klik menu *View* → *Show* → centang *Hidden items*.
   - **Jangan** ikut mengunggah folder `dist` (kalau ada), karena GitHub akan membuatnya otomatis.
6. Blok semua isi di dalam folder `blog-boleh-tahu` (`.github`, `.pages.yml`, `.gitignore`, `content`, `src`, `scripts`, `package.json`, `PANDUAN-PEMULA.md`), lalu **tarik dan lepaskan (drag & drop)** ke kotak unggah di halaman GitHub.
7. Tunggu sampai daftar file selesai terunggah, lalu scroll ke bawah dan klik tombol hijau **Commit changes**.

> **Alternatif lebih praktis (opsional):** Jika file terasa banyak untuk diunggah lewat browser, kamu juga bisa mengunduh aplikasi gratis **GitHub Desktop** ([desktop.github.com](https://desktop.github.com)), pilih *Add Local Repository* → arahkan ke folder `blog-boleh-tahu` → klik *Publish repository* (jangan centang *Keep this code private*).

---

## Langkah 2: Aktifkan GitHub Pages (Hosting Gratis)

Sekarang kita nyalakan alamat website kamu agar bisa dibuka siapa saja:

1. Di halaman repository GitHub kamu, klik tab **Settings** (ikon gerigi di barisan menu atas).
2. Di menu sebelah kiri, klik **Pages**.
3. Pada bagian **Build and deployment** → **Source**, ubah pilihannya dari *Deploy from a branch* menjadi **GitHub Actions**.
4. Sekarang klik tab **Actions** di menu atas repository:
   - Jika alur **Deploy Blog ke GitHub Pages** belum otomatis berjalan, klik nama alurnya di sebelah kiri → klik tombol **Run workflow** → klik **Run workflow** lagi.
5. Tunggu sekitar 30–60 detik sampai muncul tanda centang hijau ✅.
6. Kembali ke **Settings → Pages**. Di bagian atas akan muncul tulisan **"Your site is live at..."** beserta alamat website kamu, misalnya:
   `https://username-kamu.github.io/boleh-tahu/`
7. Klik link tersebut — blog **Boleh_Tahu** kamu sudah resmi online!

---

## Langkah 3: Hubungkan ke Pages CMS (Dashboard Visual Gratis)

Pages CMS adalah editor visual 100% gratis agar kamu bisa menulis artikel, mengunggah gambar, dan mengubah profil tanpa menyentuh kode sama sekali.

1. Buka [https://app.pagescms.org](https://app.pagescms.org).
2. Klik **Sign in with GitHub**.
3. GitHub akan meminta izin agar Pages CMS boleh menyimpan artikel ke repository kamu:
   - Pilih **Only select repositories** → pilih repository `boleh-tahu` kamu → klik **Install & Authorize**.
4. Setelah masuk ke dashboard Pages CMS, klik repository `boleh-tahu` kamu.
5. Selesai! Di menu sebelah kiri sekarang langsung muncul 3 menu rapi:
   - **Artikel Blog** (untuk menulis, mengedit, dan menghapus artikel)
   - **Pengaturan Profil & Beranda** (untuk mengganti foto, bio, sosmed, dan tampilan beranda)
   - **Gambar & Media** (galeri semua foto yang pernah kamu unggah)

---

## Langkah 4: Cara Menulis, Mengedit, Draft & Menghapus Artikel

1. Di Pages CMS, klik menu **Artikel Blog** di sebelah kiri.
2. Untuk membuat artikel baru, klik tombol **Add an entry** di pojok kanan atas.
3. Isi kolom yang tersedia:
   - **Judul Artikel**: judul tulisan kamu.
   - **Tanggal Terbit**: pilih tanggal.
   - **Simpan sebagai Draft (belum tayang)**:
     - Biarkan **mati (OFF)** kalau ingin artikel langsung tayang.
     - Nyalakan **aktif (ON)** kalau kamu masih menulis dan belum mau artikelnya tampil di website.
   - **Sorot di Beranda (Artikel Pilihan)**: nyalakan jika ingin artikel ini tampil menonjol di bagian atas beranda.
   - **Urutan Prioritas**: isi angka kecil (misal `1`, `2`, `3`) jika ingin mengatur urutan mana yang tampil lebih dulu.
   - **Kategori**: pilih dari daftar kategori yang tersedia.
   - **Ringkasan Singkat**: tulis 1–2 kalimat singkat sebagai cuplikan di halaman beranda.
   - **Gambar Sampul Artikel**: klik untuk memilih foto yang sudah ada atau *upload* gambar baru dari HP/laptop.
   - **Isi Artikel**: tulis artikelmu seperti di Microsoft Word / Google Docs (bisa cetak tebal, miring, subjudul, daftar poin, kutipan, sampai tabel).
4. Klik tombol **Save** di kanan atas. Dalam 1 menit, artikel barumu otomatis muncul di website!
5. Untuk **mengedit** atau **menghapus** artikel lama (termasuk 3 artikel contoh bawaan), cukup klik judul artikelnya di daftar **Artikel Blog**, lalu edit atau klik ikon titik tiga → **Delete**.

---

## Langkah 5: Cara Upload Gambar & Mengatur Posisi Gambar + Caption

Kamu bisa menyisipkan gambar di tengah-tengah tulisan dan mengatur posisinya **tanpa menulis kode HTML sama sekali**. Caranya:

1. Di dalam kotak **Isi Artikel**, klik ikon **Gambar** (atau ketik `/` lalu pilih *Image*).
2. Pilih atau *upload* foto dari komputer/HP kamu.
3. Klik gambar yang baru masuk, lalu isi kolom **Alt Text** dengan salah satu format berikut:

| Ingin Posisi Seperti Apa? | Tulis di Kolom Alt Text | Hasil di Website |
| --- | --- | --- |
| **Rata Kiri** (teks mengalir di kanan) | `kiri \| Keterangan foto kamu` | Gambar di kiri, paragraf rapi di samping kanan (otomatis penuh di layar HP). |
| **Rata Kanan** (teks mengalir di kiri) | `kanan \| Keterangan foto kamu` | Gambar di kanan, paragraf rapi di samping kiri (otomatis penuh di layar HP). |
| **Rata Tengah** (standar) | `tengah \| Keterangan foto kamu` *(atau langsung tulis keterangan fotonya saja)* | Gambar rapi di tengah dengan bingkai dan *caption* di bawahnya. |
| **Lebar Penuh** | `penuh \| Keterangan foto kamu` | Gambar melebar penuh mengikuti lebar kolom artikel, cocok untuk infografis atau foto utama. |

> **Catatan:** Tanda pemisahnya adalah garis tegak **`|`** (di keyboard biasanya `Shift + \`). Teks di sebelah kanan tanda `|` otomatis tampil sebagai *caption* di bawah gambar. Kamu bisa langsung membuka 3 artikel contoh bawaan di Pages CMS untuk melihat contoh nyatanya!

---

## Langkah 6: Cara Ganti Foto Profil, Bio, Sosmed & Atur Beranda

1. Di Pages CMS, klik menu **Pengaturan Profil & Beranda**.
2. Di sini kamu bisa mengubah semuanya secara visual:
   - **Nama Blog / Penulis**, **Username / Handle**, dan **Bio Singkat**.
   - **Foto Profil / Logo** & **Gambar Banner Beranda**: tinggal klik gambarnya untuk *upload* foto baru.
   - **Tampilkan Bagian Artikel Pilihan di Beranda**: bisa dimatikan/dinyalakan kapan saja.
   - **Pilih & Urutkan Artikel Pilihan**: kamu bisa memilih artikel tertentu untuk ditampilkan di sorotan atas dan menggeser urutannya. Jika dikosongkan, sistem otomatis mengambil artikel yang tombol *"Sorot di Beranda"*-nya aktif.
   - **Jumlah Artikel Awal di Beranda**: atur berapa artikel yang langsung tampil sebelum tombol *"Lihat artikel lainnya"*.
   - **Urutan Artikel di Beranda**: pilih *Terbaru lebih dulu*, *Terlama lebih dulu*, atau *Berdasarkan Urutan Prioritas*.
   - **Tautan Media Sosial**: ubah link YouTube, Instagram, atau Facebook kapan pun diperlukan (jika suatu link dikosongkan, tombolnya otomatis disembunyikan).
3. Klik **Save** — perubahan akan aktif otomatis dalam ~1 menit.

---

## Tanya Jawab Singkat (Kalau Menemui Kendala)

- **Saya baru klik Save di Pages CMS, kenapa website belum langsung berubah?**
  GitHub membutuhkan sekitar 30–60 detik untuk membangun ulang halaman. Coba tunggu 1 menit lalu *refresh* (muat ulang) halaman website kamu.
- **Saya buka Pages CMS, tapi muncul pesan `.pages.yml` tidak ditemukan.**
  Artinya file `.pages.yml` belum ikut terunggah saat Langkah 1 (karena di beberapa komputer file yang diawali titik tersembunyi). Pastikan file `.pages.yml` ada di halaman utama repository GitHub kamu.
- **Website belum muncul setelah mengunggah file?**
  Buka tab **Settings → Pages** dan pastikan bagian **Source** sudah dipilih **GitHub Actions**, lalu cek tab **Actions** untuk memastikan proses deploy bertanda centang hijau ✅.
- **Bagaimana cara mencoba tampilan blog di komputer sendiri (opsional)?**
  Jika suatu saat ingin melihat tampilan sebelum diunggah (dan komputer sudah terpasang Node.js), buka terminal di folder `blog-boleh-tahu` lalu jalankan `npm run preview`, kemudian buka `http://127.0.0.1:4173` di browser.
