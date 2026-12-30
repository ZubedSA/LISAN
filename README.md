# LISAN (لِسَانٌ) — Platform Pembelajaran Bahasa Arab

LISAN adalah platform pembelajaran bahasa Arab berbasis Next.js (App Router), TypeScript, Tailwind CSS, Prisma, Neon PostgreSQL, dan Auth.js v5.

## Fitur Utama

1. **Autentikasi & RBAC** — Registrasi, login, manajemen profil/pengaturan, serta pemisahan hak akses `USER` dan `ADMIN` melalui `src/proxy.ts` dan helper server-side.
2. **Placement Test 4 Keterampilan** — Penilaian tertimbang (Kosakata 30%, Pemahaman Kalimat 25%, Qira'ah 20%, Istima' 25%) untuk menentukan 5 level (`Mubtadi'`, `Asasi`, `Mutawassith`, `Mutaqaddim`, `Mumtaz`).
3. **Kamus & Detail Kosakata** — Pencarian Arab berharakat & tanpa harakat, filter kategori/level/status penguasaan, favorit, contoh kalimat, dan audio.
4. **Tantangan Harian (10 Kosakata Baru)** — Pembuatan tantangan harian idempoten berdasarkan zona waktu pengguna, kartu belajar, dan evaluasi 5 tipe soal (termasuk active recall).
5. **Muraja'ah Spaced Repetition** — Penjadwalan pengulangan adaptif (1, 2, 4, 8, 15, 30 hari) dengan prioritas kata sulit & terlambat.
6. **Modul Keterampilan** — Istima' (transkrip tersembunyi hingga evaluasi selesai), Kalam (perekaman suara & alat bantu transkripsi), dan Qira'ah (teks berharakat & terjemahan opsional).
7. **Progres, XP, Streak & Achievements** — Transaksi XP idempoten, pelacakan streak harian sesuai zona waktu, dan pencapaian otomatis.
8. **Panel Admin & Audit Log** — Manajemen kosakata, manajemen pengguna, presigned upload S3 untuk audio, dan audit log perubahan.

## Konfigurasi Environment Variables

Salin `.env.example` menjadi `.env` dan isi kredensial berikut:

- `DATABASE_URL` — Connection string pooled Neon PostgreSQL.
- `DIRECT_URL` — Connection string direct Neon PostgreSQL (untuk migrasi Prisma).
- `AUTH_SECRET` — Secret acak untuk Auth.js (`npx auth secret`).
- `AUTH_URL` — URL aplikasi (contoh: `http://localhost:3000` atau domain Vercel).
- `NEXT_PUBLIC_APP_URL` — URL publik aplikasi.
- `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_URL` — Kredensial object storage S3-compatible untuk file audio.

## Menjalankan Secara Lokal

```bash
pnpm install
pnpm exec prisma generate
pnpm exec prisma db push
pnpm run db:seed
pnpm run dev
```

Akun admin awal hasil seed: `admin@lisan.app` / `AdminLisan123!` (segera ubah setelah login pertama).

## Pengujian & Build

```bash
pnpm run test
pnpm run typecheck
pnpm run lint
pnpm exec next build --webpack
```
# LISAN
