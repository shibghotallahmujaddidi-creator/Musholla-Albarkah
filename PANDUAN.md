# Musholla Albarkah: panduan singkat

## 1. Pasang di HP
Kirim `unduhan/Musholla-Albarkah.apk` ke HP, buka, lalu izinkan "Instal dari sumber ini". Butuh Android 7 ke atas dengan Android System WebView yang terbaru dari Play Store.

## 2. Hubungkan ke Google Sheet (sekali saja)
1. Buat Google Sheet kosong, buka Ekstensi > Apps Script.
2. Tempel seluruh isi `server/Kode.gs`, simpan.
3. Pilih fungsi `siapkan`, tekan Jalankan, izinkan akses. PIN petugas muncul di tab "Akses".
4. Terapkan > Deployment baru > Aplikasi web. Jalankan sebagai: Saya. Yang memiliki akses: Siapa saja.
5. Salin URL yang berakhiran `/exec`.
6. Di aplikasi: Setelan > Google Sheet, tempel URL dan PIN.

Google Sheet cukup dibuka oleh pengurus. HP warga mengambil data lewat URL tadi, tanpa nomor HP dan tanpa daftar rumah.

## 3. Bagikan ke warga
Isi URL itu di `docs/config.js`, lalu jalankan `android/bangun.sh` di Ubuntu. APK hasilnya langsung tersambung sebagai mode warga. Petugas masuk lewat Setelan > Mode petugas dengan PIN.
Folder `docs` juga bisa tampil lewat GitHub Pages untuk warga yang memakai iPhone.

## 4. Pembaruan
Naikkan `versionCode` di `android/AndroidManifest.xml` setiap membuat versi baru, dan selalu pakai `android/kunci.jks` yang sama. Simpan berkas kunci ini baik-baik dan jangan diunggah ke repo publik. Tanpa kunci ini, APK baru tidak bisa menimpa yang lama.
