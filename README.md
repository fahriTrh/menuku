# MenuKu — Aplikasi Pemesanan Makanan & Minuman

MVP aplikasi mobile (Expo + React Native + TypeScript + Expo Router).

## Menjalankan di Expo Go

1. Install dependency:
   ```bash
   npm install
   ```
2. Jalankan dev server:
   ```bash
   npx expo start
   ```
3. Scan QR code dengan aplikasi Expo Go (Android/iOS), atau tekan `a` untuk Android emulator / `i` untuk iOS simulator.

## Fitur
- Menu dengan banner promo, pencarian, filter kategori.
- Detail menu dengan varian, catatan, jumlah.
- Keranjang & checkout (tipe pesanan, metode pembayaran, biaya layanan 5%).
- Pelacakan & riwayat pesanan dengan stepper status.
- Profil: toggle mode Penjual/Pembeli, reset data demo.

## Struktur
- `app/` — rute Expo Router (tabs + detail menu)
- `components/` — MenuCard, FoodImage
- `data/menu.ts` — data dummy menu
- `store/` — Zustand + AsyncStorage (cart, order, app)
- `types/` — tipe TypeScript
- `utils/format.ts` — format Rupiah

## Catatan
- Mode mock/offline: data disimpan lokal via AsyncStorage, siap dihubungkan ke REST API.
- Mode Penjual diaktifkan di tab Profil untuk melihat tombol lanjut status pesanan.