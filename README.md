# Afterglow

Kamar belajar 3D dengan pemandangan kota saat senja. Geser kamera, pilih musik, lalu mulai sesi fokus bersama Mochi.

![Kamar Afterglow](preview.jpg)

## Menjalankan aplikasi

Gunakan Node.js 22.12+ dan browser dengan WebGL 2.

```sh
git clone https://github.com/rrasa/afterglow.git
cd afterglow
npm ci
npm run dev
```

Buka alamat lokal yang dicetak Vite. Untuk mencoba di HP pada Wi-Fi yang sama, jalankan `npm run dev -- --host` dan buka alamat Network. Untuk produksi, gunakan `npm run build` lalu sajikan folder `dist` di root situs.

## Di dalam kamar

- **Suara** — putar tiga komposisi lo-fi, atur volume musik, hujan dan angin secara terpisah. Audio dimulai setelah interaksi.
- **Fokus** — pilih 25 menit fokus, 5 menit istirahat, atau 15 menit jeda panjang. Ketuk ikon di atas laptop untuk membuka timer.
- **Catatan** — simpan hingga 4.000 karakter di browser perangkat ini melalui localStorage.
- **Suasana** — pilih pagi, senja atau malam, atur hujan visual, warna lampu dan bantal.
- **Mochi** — elus kucing atau ajak berjalan di atas meja.

Geser layar secara horizontal untuk mengarahkan kamera. Di desktop, tekan Escape untuk menutup panel.

<img src="mobile.jpg" alt="Afterglow di layar ponsel" width="280">

## Implementasi

Three.js menggambar objek kamar dan menggabungkan geometri furnitur statis berdasarkan material. Aplikasi membatasi resolusi render di layar kecil, menghentikan render saat tab tersembunyi, dan menyesuaikan kualitas saat frame awal lambat. Musik dan suara alam disintesis di browser menggunakan Web Audio API. Ilustrasi kota di luar jendela dibuat dengan bantuan AI.
