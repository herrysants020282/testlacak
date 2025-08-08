Paket Location Tracking (Node.js)

Isi paket:
- public/consent_track.html     -> client untuk target, minta izin & kirim lokasi
- public/wa_manual_instructions.html -> instruksi mengirim lokasi via WhatsApp manual
- public/dashboard.html         -> dashboard peta real-time dengan polyline
- server.js                     -> server Node.js (Express) menerima lokasi, SSE stream
- package.json
- data/ (diciptakan saat server dijalankan)
- README.txt                    -> file ini

LANGKAH INSTALASI (lokal / VPS):
1. Pastikan Node.js (v16+) terinstall.
2. Upload folder ini ke server atau jalankan secara lokal.
3. Di folder project, jalankan:
   npm install
4. Set environment variable API_KEY (sangat disarankan):
   export API_KEY="token_rahasia_anda"
   (Windows CMD: set API_KEY=token_rahasia_anda)
5. Jalankan server:
   npm start
6. Buka di browser:
   - Dashboard: http://your-server:3000/dashboard.html
   - Client (untuk target): http://your-server:3000/consent_track.html
   - Manual WA instruksi: http://your-server:3000/wa_manual_instructions.html

CATATAN PENTING:
- Gunakan HTTPS (TLS) di production. Jangan mengirim data lokasi lewat HTTP publik.
- Ganti API_KEY di client (consent_track.html) jika Anda menaruh file client di domain yang berbeda; atau host client dan server di domain yang sama agar relatif path /api/locations dipakai.
- Pastikan target diberikan penjelasan & persetujuan. Jangan melakukan pelacakan tanpa izin.
- Untuk deployment production, pertimbangkan:
  - Gunakan reverse proxy (nginx) dan SSL certificate (Let's Encrypt).
  - Gunakan database untuk penyimpanan (Postgres/MongoDB).
  - Tambahkan autentikasi/akses control pada dashboard.

Jika mau, saya bisa:
- Mengemas paket ini sebagai ZIP dan berikan link download.
- Membantu deploy ke VPS/Render/Heroku/Cloud VM dengan langkah-langkah terperinci.
