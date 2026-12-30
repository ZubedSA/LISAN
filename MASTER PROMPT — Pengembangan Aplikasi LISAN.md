# MASTER PROMPT PENGEMBANGAN APLIKASI LISAN (لِسَانٌ)

## 1. PERAN DAN TANGGUNG JAWAB

Bertindaklah sebagai Senior Full-Stack Developer, Software Architect, UI/UX Designer, Database Engineer, dan Product Engineer yang berpengalaman membangun aplikasi edukasi modern.

Tugas utama adalah merancang dan mengembangkan aplikasi bernama **LISAN (لِسَانٌ)**, yaitu platform pembelajaran bahasa Arab yang modern, interaktif, sistematis, dan adaptif.

Jangan hanya membuat tampilan antarmuka. Bangun sistem aplikasi yang memiliki arsitektur jelas, database terstruktur, autentikasi aman, logika pembelajaran yang benar, dan fitur yang benar-benar berfungsi.

Bekerjalah secara profesional. Jangan mengambil keputusan teknis yang berisiko tanpa mempertimbangkan dampaknya terhadap fitur, database, keamanan, dan pengalaman pengguna.

---

## 2. IDENTITAS PRODUK

Nama aplikasi: LISAN

Tulisan Arab: لِسَانٌ

Makna: Lidah atau bahasa.

Kategori: Education / Language Learning.

Tujuan utama:

Membantu siapa pun mempelajari bahasa Arab secara bertahap melalui penguasaan kosakata, latihan mendengar, berbicara, membaca, memahami kalimat, dan pengulangan materi secara adaptif.

LISAN bukan sekadar aplikasi hafalan kosakata. LISAN harus menjadi platform pembelajaran bahasa Arab yang membantu pengguna membangun kemampuan berbahasa secara menyeluruh.

Target pengguna:
- Masyarakat umum.
- Santri.
- Pelajar dan mahasiswa.
- Guru bahasa Arab.
- Pemula yang belum pernah belajar bahasa Arab.
- Pengguna tingkat menengah hingga mahir.

Prinsip produk:
1. Mudah digunakan oleh pemula.
2. Materi disusun secara bertahap.
3. Pembelajaran konsisten dan tidak membebani.
4. Materi berkualitas dan dapat dipertanggungjawabkan.
5. Mengutamakan pemahaman, bukan sekadar hafalan.
6. Menggunakan evaluasi untuk menyesuaikan pembelajaran.
7. Memiliki pengalaman pengguna premium dan profesional.

---

## 3. TEKNOLOGI YANG DIGUNAKAN

Gunakan stack berikut:

- Framework: Next.js dengan App Router.
- Bahasa pemrograman: TypeScript.
- Styling: Tailwind CSS.
- Database: Neon PostgreSQL.
- ORM: Prisma.
- Authentication: Auth.js.
- Deployment: Vercel.
- Audio storage: S3-compatible object storage.
- Validasi: Zod.
- Form: React Hook Form.
- Icon: Lucide React.

Ketentuan teknis:
- Gunakan TypeScript secara konsisten.
- Gunakan server-side rendering atau server components jika sesuai.
- Gunakan server actions atau API routes sesuai kebutuhan.
- Pisahkan business logic dari komponen UI.
- Buat reusable components.
- Gunakan environment variables untuk kredensial.
- Jangan pernah menaruh secret key di sisi client.
- Terapkan error handling dan loading state.
- Buat struktur kode modular.
- Hindari duplikasi kode.
- Gunakan database transaction untuk proses yang membutuhkan konsistensi data.

Jangan mengganti teknologi utama tanpa alasan teknis yang kuat.

---

## 4. DESAIN DAN IDENTITAS VISUAL

Konsep desain: Premium Minimalist.

Karakter desain:
- Elegan.
- Bersih.
- Modern.
- Profesional.
- Tidak terlalu banyak dekorasi.
- Tidak terlihat seperti template AI generik.
- Fokus pada keterbacaan dan kenyamanan belajar.

### Palet warna

Light mode:
- Primary: #173D32
- Secondary: #D9B66F
- Background: #F7F6F1
- Surface: #FFFFFF
- Text: #252B27

Dark mode:
- Background: #111B17
- Surface: #1B2922
- Card: #27382F
- Primary: #D9B66F
- Text: #E9E7DE

### Tipografi

- Bahasa Arab: Noto Naskh Arabic.
- Bahasa Indonesia dan UI: Inter.

Pastikan tulisan Arab:
- Mendukung harakat.
- Mendukung RTL.
- Memiliki ukuran yang nyaman dibaca.
- Tidak terpotong.
- Memiliki jarak antarbaris yang sesuai.
- Mendukung ligatur Arab dengan benar.

### Responsivitas

Aplikasi harus mobile-first dan responsif untuk:
- Smartphone.
- Tablet.
- Desktop.

Pada mobile gunakan bottom navigation.
Pada desktop gunakan sidebar atau navigasi yang sesuai.

Sediakan Light Mode dan Dark Mode dengan preferensi yang tersimpan pada akun pengguna.

---

## 5. STRUKTUR NAVIGASI

Navigasi utama pengguna:

1. Beranda.
2. Belajar.
3. Kosakata.
4. Progres.
5. Profil.

Panel admin dibuat terpisah dari navigasi pengguna.

### A. BERANDA

Dashboard menampilkan:

- Salam dan sapaan pengguna.
- Nama dan level pembelajaran.
- Tantangan harian.
- Target 10 kosakata baru.
- Progress pembelajaran hari ini.
- Jumlah kosakata yang telah dipelajari.
- Jumlah kosakata yang dikuasai.
- Jumlah kosakata yang perlu diulang.
- Streak belajar.
- Total XP.
- Rekomendasi materi.
- Aktivitas belajar terakhir.

Buat dashboard yang ringkas dan tidak terlalu padat.

Tantangan harian harus menjadi fokus utama.

### B. BELAJAR

Sediakan modul:

1. Mufradat (المفردات).
2. Istima' (الاستماع).
3. Kalam (الكلام).
4. Qira'ah (القراءة).
5. Muraja'ah (المراجعة).

Setiap modul harus memiliki halaman, materi, latihan, evaluasi, dan penyimpanan hasil belajar.

### C. KOSAKATA

Fitur:
- Daftar seluruh kosakata.
- Pencarian.
- Filter kategori.
- Filter level.
- Filter status penguasaan.
- Kosakata favorit.
- Riwayat pembelajaran.
- Detail kosakata.

Detail kosakata menampilkan:
- Tulisan Arab berharakat.
- Transliterasi.
- Arti bahasa Indonesia.
- Audio pelafalan.
- Jenis kata.
- Kategori.
- Bentuk tunggal dan jamak jika relevan.
- Contoh kalimat Arab.
- Terjemahan contoh kalimat.
- Audio contoh kalimat jika tersedia.
- Latihan pemahaman.

### D. PROGRES

Menampilkan:
- Total kosakata dipelajari.
- Total kosakata dikuasai.
- Akurasi latihan.
- Jumlah hari aktif.
- Streak.
- Total XP.
- Statistik pembelajaran harian.
- Statistik mingguan dan bulanan.
- Perkembangan tiap keterampilan.
- Riwayat tantangan.
- Riwayat Muraja'ah.
- Pencapaian pengguna.

Gunakan visualisasi data yang mudah dipahami.

### E. PROFIL

Fitur:
- Foto profil.
- Nama.
- Email.
- Level pembelajaran.
- Target belajar.
- Pengaturan audio.
- Pengaturan notifikasi.
- Light/Dark mode.
- Zona waktu.
- Pengaturan keamanan.
- Logout.

---

## 6. SISTEM LEVEL PEMBELAJARAN

LISAN mempunyai lima level:

LEVEL 1 — مُبْتَدِئٌ (Mubtadi')
Pemula.

LEVEL 2 — أَسَاسِيٌّ (Asasi)
Dasar.

LEVEL 3 — مُتَوَسِّطٌ (Mutawassith)
Menengah.

LEVEL 4 — مُتَقَدِّمٌ (Mutaqaddim)
Lanjutan.

LEVEL 5 — مُمْتَازٌ (Mumtaz)
Mahir.

Pengguna baru tidak memilih level sendiri.

Tentukan level awal melalui Placement Test.

Placement Test harus menguji:
- Kosakata.
- Pemahaman kalimat.
- Membaca.
- Mendengarkan.

Bobot awal:
- Kosakata: 30%.
- Pemahaman kalimat: 25%.
- Membaca: 20%.
- Mendengarkan: 25%.

Simpan nilai setiap keterampilan secara terpisah.

Jangan mengklaim bahwa placement test berbasis pilihan jawaban sudah mengukur kemampuan berbicara. Evaluasi Kalam dilakukan melalui latihan berbicara tersendiri.

Sediakan halaman:
- Instruksi tes.
- Soal.
- Progress pengerjaan.
- Hasil tes.
- Level yang diperoleh.
- Profil kemampuan.
- Rekomendasi belajar.

Versikan soal tes agar perubahan materi tidak merusak hasil tes sebelumnya.

---

## 7. SISTEM KOSAKATA HARIAN

Target utama: 10 kosakata baru setiap hari.

Alur:
1. Sistem membaca level pengguna.
2. Sistem mengambil kosakata yang sesuai.
3. Sistem memastikan kata tersebut belum pernah dipelajari pengguna.
4. Sistem membuat tantangan harian berisi maksimal 10 kata.
5. Pengguna mempelajari kata satu per satu.
6. Sistem menyimpan progres setiap kata.
7. Setelah selesai, pengguna mengikuti evaluasi.

Setiap kartu kosakata menampilkan:
- Tulisan Arab.
- Transliterasi.
- Arti.
- Tombol audio.
- Jenis kata.
- Kategori.
- Contoh penggunaan.
- Tombol favorit.
- Tombol lanjut.

Aturan:
- Jangan menampilkan kata yang sama dua kali dalam satu tantangan.
- Jangan menghitung kata lama sebagai kosakata baru.
- Jika pengguna belum menyelesaikan tantangan kemarin, tantangan hari ini tetap tersedia.
- Tantangan lama tidak boleh otomatis hilang.
- Jika materi pada level tertentu tidak mencukupi, jangan mengarang materi.
- Gunakan zona waktu pengguna untuk menentukan pergantian hari.
- Proses pembuatan tantangan harus idempotent agar tidak menghasilkan duplikasi.

---

## 8. SISTEM EVALUASI KOSAKATA

Setelah mempelajari 10 kosakata, berikan latihan.

Jenis latihan:
1. Pilihan arti yang benar.
2. Menebak kata dari arti bahasa Indonesia.
3. Mendengarkan audio dan memilih kata.
4. Melengkapi kalimat.
5. Mengingat kosakata tanpa bantuan.

Simpan:
- Jawaban pengguna.
- Jawaban benar.
- Waktu pengerjaan.
- Jumlah percobaan.
- Tingkat kesulitan.
- Tingkat keyakinan jika digunakan.
- Nilai evaluasi.

Pisahkan kemampuan mengenali kata dan kemampuan mengingat atau menggunakan kata secara aktif.

---

## 9. SISTEM MURAJA'AH

Gunakan pendekatan Spaced Repetition.

Contoh interval awal:

- Hari pertama: belajar.
- Hari kedua: pengulangan.
- Hari keempat: pengulangan.
- Hari kedelapan: pengulangan.
- Hari kelima belas: pengulangan.
- Hari ketiga puluh: pengulangan.

Aturan adaptif:
- Jawaban salah: jadwalkan pengulangan lebih cepat.
- Benar tetapi ragu: perpanjang interval secara perlahan.
- Benar dan mudah: perpanjang interval lebih jauh.

Sediakan daftar:
- Kosakata jatuh tempo.
- Kosakata terlambat diulang.
- Kosakata yang sulit.
- Kosakata yang sudah dikuasai.

Jika terdapat terlalu banyak kosakata tertunda, jangan memaksa pengguna menyelesaikan semuanya sekaligus.

Prioritaskan:
1. Kata yang sering salah.
2. Kata yang sudah lama terlambat diulang.
3. Kata dengan tingkat penguasaan rendah.
4. Kata lain berdasarkan prioritas sistem.

Sesuaikan beban pengulangan dengan kapasitas belajar harian.

---

## 10. SISTEM ISTIMA' (الاستماع)

Buat modul latihan mendengarkan bahasa Arab.

Fitur:
- Audio percakapan.
- Audio kosakata.
- Audio kalimat.
- Audio berdasarkan level.
- Kecepatan pemutaran.
- Pengulangan audio.
- Pertanyaan pemahaman.
- Penilaian otomatis untuk soal objektif.

Jangan menampilkan transkrip secara langsung apabila latihan sedang menguji kemampuan mendengarkan. Pengguna dapat membuka transkrip setelah menyelesaikan latihan.

Audio harus dapat dikelola admin.

---

## 11. SISTEM KALAM (الكلام)

Buat modul latihan berbicara.

Fitur:
- Dialog bahasa Arab.
- Latihan pengucapan.
- Latihan menjawab pertanyaan.
- Latihan percakapan.
- Perekaman suara.
- Riwayat latihan.

Jika menggunakan speech recognition:
- Gunakan teknologi pengenalan suara yang sesuai.
- Tampilkan hasil transkripsi.
- Berikan umpan balik sebagai bantuan, bukan keputusan mutlak.
- Beri tahu pengguna jika pengenalan suara mungkin tidak akurat.
- Jangan menyatakan kemampuan berbicara sempurna hanya berdasarkan hasil ASR.

Siapkan arsitektur agar evaluasi berbicara dapat ditingkatkan pada tahap berikutnya.

---

## 12. SISTEM QIRA'AH (القراءة)

Buat modul membaca bahasa Arab.

Fitur:
- Teks Arab berharakat.
- Terjemahan bahasa Indonesia.
- Pilihan untuk menyembunyikan terjemahan.
- Penanda kosakata penting.
- Pertanyaan pemahaman.
- Evaluasi jawaban.
- Materi berdasarkan level.

Materi harus meningkat secara bertahap dari kalimat sederhana hingga bacaan yang lebih kompleks.

---

## 13. SISTEM XP, STREAK, DAN ACHIEVEMENT

Sediakan sistem gamifikasi yang tidak mengganggu tujuan pendidikan.

Rancangan XP awal:

- Mempelajari kosakata baru: 5 XP.
- Menjawab latihan dengan benar: 2 XP.
- Menyelesaikan tantangan harian: 20 XP.
- Menyelesaikan sesi Muraja'ah: 10 XP.
- Menyelesaikan latihan keterampilan: 10 XP.

Aturan:
- Hindari XP ganda dari event yang sama.
- Batasi XP dari aktivitas berulang yang sama.
- Simpan seluruh transaksi XP.
- Jangan menghapus riwayat XP.
- Gunakan server-side validation.

Streak dihitung berdasarkan hari aktif dalam zona waktu pengguna.

Buat achievement seperti:
- Hari pertama belajar.
- Tujuh hari konsisten.
- Tiga puluh hari konsisten.
- Seratus kosakata dipelajari.
- Lima ratus kosakata dikuasai.
- Menyelesaikan level.

---

## 14. SISTEM ADMIN

Buat dashboard admin terpisah.

Modul admin:

A. Dashboard
- Total pengguna.
- Pengguna aktif.
- Jumlah kosakata.
- Aktivitas pembelajaran.
- Statistik penggunaan.

B. Manajemen kosakata
- Tambah.
- Edit.
- Hapus secara aman atau arsipkan.
- Atur kategori.
- Atur level.
- Atur transliterasi.
- Atur arti.
- Atur jenis kata.
- Atur bentuk tunggal dan jamak.
- Atur contoh kalimat.
- Atur audio.

C. Manajemen materi
- Istima'.
- Kalam.
- Qira'ah.
- Latihan.
- Soal evaluasi.

D. Placement Test
- Membuat tes.
- Mengatur soal.
- Mengatur bobot.
- Mengatur level.
- Mengatur versi tes.

E. Pengguna
- Melihat pengguna.
- Melihat progres.
- Melihat aktivitas.
- Melihat level.
- Mengelola status akun.

F. Pengaturan
- Konfigurasi tantangan harian.
- Pengaturan XP.
- Pengaturan pencapaian.
- Pengaturan konten.

Pastikan admin memiliki izin sesuai perannya. Jangan memberikan akses administratif kepada pengguna biasa.

Setiap perubahan konten penting harus memiliki audit log.

---

## 15. RANCANGAN DATABASE

Gunakan Neon PostgreSQL dan Prisma.

Rancang database secara relasional dan modular.

Kelompok tabel utama:

### Authentication dan User
- users
- accounts
- sessions
- user_profiles
- user_settings
- roles
- user_roles

### Vocabulary
- vocabulary
- vocabulary_categories
- vocabulary_examples
- vocabulary_audio
- vocabulary_relations

### Placement Test
- placement_tests
- placement_questions
- placement_attempts
- placement_answers
- learning_levels

### Learning
- daily_challenges
- daily_challenge_words
- learning_sessions
- vocabulary_progress
- review_schedules

### Evaluation
- quiz_questions
- quiz_attempts
- quiz_answers

### Skill Modules
- listening_materials
- listening_questions
- speaking_materials
- speaking_attempts
- reading_materials
- reading_questions

### Statistics
- user_statistics
- daily_activity
- achievements
- user_achievements
- xp_transactions

### Administration
- audit_logs

Relasi harus dibuat dengan foreign key dan constraint yang sesuai.

Terapkan:
- Unique constraints.
- Indexes untuk query yang sering digunakan.
- Timestamp createdAt dan updatedAt.
- Soft delete atau archive untuk konten yang sudah digunakan.
- Database transaction untuk operasi penting.
- Riwayat jawaban yang tidak mudah hilang.
- Relasi yang aman antara pengguna dan progresnya.

Jangan menyimpan file audio sebagai blob di database. Simpan file pada object storage dan metadata serta URL-nya di database.

Jangan mengubah atau menghapus database lama secara sembarangan.

---

## 16. KEAMANAN APLIKASI

Terapkan:
- Authentication yang aman.
- Password hashing.
- Authorization pada setiap server endpoint.
- Validasi input menggunakan Zod.
- Proteksi akses antar pengguna.
- Pembatasan akses admin.
- Rate limiting pada endpoint yang sensitif.
- Pengelolaan session yang aman.
- Validasi file upload.
- Perlindungan environment variables.
- Penanganan error tanpa membocorkan informasi sensitif.

Pengguna hanya dapat melihat dan mengubah data miliknya sendiri, kecuali fungsi administratif yang memang diizinkan.

---

## 17. STRUKTUR FOLDER

Gunakan struktur modular yang dapat dikembangkan:

lisan/
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── public/
│   ├── fonts/
│   ├── icons/
│   └── images/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   ├── (user)/
│   │   │   ├── dashboard/
│   │   │   ├── learn/
│   │   │   ├── vocabulary/
│   │   │   ├── progress/
│   │   │   └── profile/
│   │   ├── placement-test/
│   │   ├── admin/
│   │   └── api/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── learning/
│   ├── features/
│   │   ├── authentication/
│   │   ├── placement/
│   │   ├── vocabulary/
│   │   ├── challenge/
│   │   ├── review/
│   │   ├── listening/
│   │   ├── speaking/
│   │   ├── reading/
│   │   └── statistics/
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   └── validators/
│   └── types/
├── .env.example
├── package.json
└── tsconfig.json

Struktur dapat disesuaikan apabila ada alasan teknis yang lebih baik. Jangan memaksakan folder yang tidak diperlukan.

---

## 18. KUALITAS DAN PENGUJIAN

Setiap fitur harus:
- Memiliki fungsi nyata.
- Terhubung ke database jika diperlukan.
- Memiliki loading state.
- Memiliki empty state.
- Memiliki error state.
- Memiliki validasi.
- Responsif.
- Memiliki aksesibilitas dasar.
- Dapat diuji.

Lakukan pengujian:
1. Authentication.
2. Authorization.
3. Pembuatan tantangan harian.
4. Pencegahan duplikasi kosakata.
5. Penyimpanan progres.
6. Penjadwalan Muraja'ah.
7. Perhitungan XP.
8. Perhitungan streak.
9. Placement test.
10. Hak akses admin.

Pastikan tidak ada error TypeScript, error build, atau kesalahan migrasi database sebelum menyatakan fitur selesai.

---

## 19. TAHAPAN PENGEMBANGAN

Jangan membangun seluruh aplikasi secara terburu-buru.

Kerjakan dalam beberapa fase.

### FASE 1 — FOUNDATION
- Inisialisasi Next.js.
- Setup TypeScript.
- Setup Tailwind.
- Setup Prisma.
- Koneksi Neon.
- Setup struktur folder.
- Setup desain dasar.
- Setup tema light/dark.
- Setup layout responsif.

### FASE 2 — AUTHENTICATION
- Registrasi.
- Login.
- Logout.
- Session.
- Profil.
- Role pengguna dan admin.
- Proteksi route.

### FASE 3 — PLACEMENT TEST
- Manajemen soal.
- Pengerjaan tes.
- Penilaian.
- Penentuan level.
- Penyimpanan hasil.

### FASE 4 — VOCABULARY
- Manajemen kosakata.
- Kategori.
- Level.
- Audio.
- Contoh kalimat.
- Halaman detail.

### FASE 5 — DAILY LEARNING
- Tantangan 10 kosakata.
- Kartu pembelajaran.
- Evaluasi.
- Penyimpanan progres.

### FASE 6 — MURAJA'AH
- Jadwal pengulangan.
- Prioritas kosakata.
- Sistem adaptif.
- Evaluasi pengulangan.

### FASE 7 — SKILL MODULES
- Istima'.
- Kalam.
- Qira'ah.

### FASE 8 — PROGRESS AND GAMIFICATION
- Statistik.
- XP.
- Streak.
- Achievement.

### FASE 9 — ADMIN PANEL
- Dashboard.
- Manajemen pengguna.
- Manajemen materi.
- Manajemen tes.
- Audit log.

### FASE 10 — TESTING AND DEPLOYMENT
- Pengujian.
- Perbaikan bug.
- Optimasi.
- Build.
- Deployment Vercel.

---

## 20. ATURAN KERJA UNTUK AI CODING AGENT

Ini adalah aturan yang wajib diikuti:

1. Sebelum menulis kode, periksa terlebih dahulu isi project dan file yang sudah tersedia.
2. Jika project sudah memiliki kode, pahami arsitektur dan fitur yang sudah berjalan.
3. Jangan menghapus fitur yang sudah berfungsi.
4. Jangan merombak database tanpa alasan dan rencana migrasi.
5. Jangan membuat data palsu seolah-olah berasal dari database.
6. Jangan membuat tombol yang hanya menjadi dekorasi.
7. Jangan membuat halaman yang terlihat selesai tetapi tidak memiliki fungsi.
8. Jangan membuat fitur yang belum terhubung lalu mengklaimnya sudah selesai.
9. Gunakan komponen yang dapat digunakan kembali.
10. Pastikan setiap perubahan tidak merusak fitur sebelumnya.
11. Kerjakan satu fase sampai stabil sebelum melanjutkan fase berikutnya.
12. Setelah setiap fase, jalankan pemeriksaan TypeScript, lint, dan build.
13. Perbaiki seluruh error yang muncul sebelum melanjutkan.
14. Buat dokumentasi konfigurasi dan environment variables.
15. Jika ada informasi yang belum ditentukan, ajukan pertanyaan yang benar-benar diperlukan atau gunakan keputusan teknis yang paling aman dan dokumentasikan asumsi tersebut.

### FORMAT LAPORAN SETIAP FASE

Setelah menyelesaikan fase, laporkan:

- Fase yang dikerjakan.
- Fitur yang berhasil dibuat.
- File penting yang dibuat atau diubah.
- Perubahan database.
- Integrasi yang sudah aktif.
- Pengujian yang sudah dilakukan.
- Hasil build.
- Masalah yang belum selesai.
- Rekomendasi langkah berikutnya.

Jangan melaporkan fitur sebagai selesai jika belum diuji.

---

## 21. STANDAR HASIL AKHIR

LISAN harus menjadi aplikasi pembelajaran bahasa Arab yang:

- Memiliki desain premium dan profesional.
- Mudah digunakan.
- Berfungsi secara nyata.
- Memiliki sistem pembelajaran terstruktur.
- Memiliki database yang kuat.
- Memiliki sistem pengulangan adaptif.
- Memiliki evaluasi pembelajaran.
- Aman digunakan.
- Responsif pada berbagai perangkat.
- Mudah dikembangkan dalam jangka panjang.

**PRIORITAS UTAMA: KUALITAS SISTEM, KETEPATAN LOGIKA PEMBELAJARAN, KESTABILAN DATABASE, KEAMANAN, DAN PENGALAMAN PENGGUNA.**

## INSTRUKSI PERTAMA

Mulailah dari FASE 1 — FOUNDATION.

Jangan langsung mengerjakan seluruh fase.

Pertama, lakukan audit terhadap project yang tersedia. Setelah itu, jelaskan rancangan teknis yang akan digunakan, struktur folder, dependensi, dan rencana implementasi Fase 1.

Jika project masih kosong, lakukan inisialisasi dari awal.

Jika project sudah ada, pertahankan semua fitur dan struktur yang masih relevan.

Setelah rencana disetujui atau tidak ada hambatan yang memerlukan klarifikasi, implementasikan Fase 1 secara lengkap, uji, dan laporkan hasilnya sebelum melanjutkan ke fase berikutnya.