# ULTRA COFFEE

Halaman toko dan dashboard admin ULTRA COFFEE dengan Next.js 16, TypeScript, dan Tailwind CSS 4. Semua data masih dummy: belum ada database, login, DOKU, maupun Biteship.

## Menjalankan

Butuh Node.js 20.9 atau lebih baru.

```bash
npm install
npm run dev
```

- Toko: http://localhost:3000
- Admin: http://localhost:3000/admin

Untuk versi produksi: `npm run build`, lalu `npm start`. Untuk memeriksa kode: `npm run lint`.

## Mencoba alurnya

1. Tambah kopi ke keranjang, checkout, lalu tekan "I've paid, show my order" di halaman pembayaran.
2. Buka `/admin/stock`. Stok varian itu sudah berkurang dan pesanannya tercatat di riwayat.
3. Buka pesanan itu di `/admin/orders`, simpan nomor resi, lalu tandai sebagai terkirim. Halaman pelacakan ikut berubah.

Contoh pesanan untuk `/track`:

| Nomor | Kontak | Status |
|---|---|---|
| `UC-261224-0187` | `rani@example.com` | Processing |
| `UC-261224-0183` | `made@example.com` | Shipped |

Mulai dari awal lagi: hapus `ultra-coffee-cart` dan `ultra-coffee-orders` dari localStorage di DevTools.

## Struktur

```
app/(shop)/        halaman customer
app/admin/         halaman admin
components/ui/     tombol, field, dialog, dan komponen dasar lain
components/shop/   komponen toko
components/admin/  komponen admin, termasuk AdminProvider
lib/types.ts       semua tipe data
lib/data/          data dummy
lib/services/      satu-satunya pintu untuk membaca data
lib/stores/        keranjang dan pesanan di localStorage
lib/inventory.ts   hitungan stok
design/            desain acuan dan aturan proyek (RULES.md)
```

## Menyambungkan backend nanti

1. **Membaca data:** ganti isi fungsi di `lib/services`. Nama dan hasil fungsinya tetap, jadi halaman tidak perlu diubah.
2. **Pesanan baru:** ganti `lib/stores/placed-orders.ts`. Harga, ongkir, dan stok harus dihitung ulang di server, jangan percaya angka dari browser.
3. **Perubahan di admin:** ganti isi fungsi di `components/admin/admin-provider.tsx`.
4. **Pembayaran:** `confirmPayment` di `components/shop/payment-view.tsx` diganti notifikasi dari DOKU.
5. **Ongkir:** `lib/shipping.ts` dan `lib/data/regions.ts` diganti data Biteship.

## Batasan saat ini

- **`/admin` belum punya login.** Jangan dipublikasikan sebelum ada autentikasi.
- Perubahan di admin hanya tersimpan di memori dan kembali ke awal saat halaman dimuat ulang, kecuali pada pesanan yang dibuat di browser yang sama. Perubahan itu juga belum terlihat di toko.
- Toko belum menolak pembelian yang melebihi stok.
- Tidak ada pesan WhatsApp atau email yang benar-benar terkirim. Kode QR dan nomor virtual account hanya contoh.
- Logo masih berupa teks "ULTRA COFFEE". Tempatnya: `site-header.tsx`, `site-footer.tsx`, `admin-nav.tsx`, dan `app/icon.svg`.
- Kontak, alamat, harga, dan foto kemasan adalah contoh.
