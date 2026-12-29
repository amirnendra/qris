# QRISPay (pemakaian pribadi)

Kode disimpan di GitHub, dijalankan di Cloudflare Workers. Seluruh situs dikunci kata sandi.

## Deploy

1. Di GitHub, buat repository baru dan pilih **Private**.
2. Upload semua isi folder ini (struktur `src/` dan `public/` harus tetap).
3. Di dashboard Cloudflare: **Workers & Pages** > **Create** > hubungkan repository GitHub tadi.
   Nama Worker harus `qrispay-cf`. Deploy command: `npx wrangler deploy`.
4. Buka Worker tersebut: **Settings** > **Variables and Secrets** > tambah **Secret**
   bernama `APP_PASSWORD`, isi minimal 12 karakter.
5. Buka alamat `workers.dev`. Nama pengguna boleh diisi apa saja, kata sandinya `APP_PASSWORD`.

Setelah itu, setiap push ke branch utama otomatis di-deploy.

## Yang perlu diketahui

- Data (tagihan, rekening, riwayat) hanya tersimpan di browser yang dipakai.
  Tidak tersinkron antar perangkat, dan hilang kalau data browser dihapus.
- Aplikasi ini tidak memindahkan uang. Menu pencairan hanya catatan.
- Status "Lunas" ditandai manual. Cek dulu mutasi di aplikasi bank atau QRIS resmi Anda.
- Jangan pernah menulis kata sandi atau API key di dalam repository.
