# Prompt per tahap

Jalankan satu per satu di Claude Code. Cek hasilnya di browser dan commit sebelum lanjut.

## 1. Fondasi

```
Baca design/RULES.md dan semua file di design/. Tambahkan baris "@design/RULES.md" ke CLAUDE.md, lalu keluarkan folder design/ dari TypeScript dan lint.

Tahap ini hanya fondasi:
1. Token warna, font Archivo, dan style dasar.
2. lib/types.ts, lib/data, lib/services, dan lib/format.ts. Ambil datanya dari file desain. Lengkapi varian, harga, dan stok untuk 9 produk dari AdminStock dan AdminProducts.
3. Komponen di components/ui.
4. SiteHeader, SiteFooter, ProductCard, AdminNav, dan kedua layout.

Buat rencananya dulu dan tunggu persetujuan saya sebelum menulis kode. Jangan buat halaman apa pun selain halaman sementara untuk melihat komponen.
```

## 2. Halaman belanja

```
Bangun /, /shop, dan /product/[slug] dari Main, Shop, dan Product. Halaman produk harus jalan untuk ke-9 produk, bukan hanya Gayo Natural. Filter, pencarian, sorting, drawer filter mobile, pilihan varian, dan galeri harus berfungsi.

Setelah selesai, buka di lebar 390, 834, dan 1440 px, bandingkan dengan desainnya, perbaiki yang berbeda, lalu jalankan lint dan build. Sebutkan perbedaan yang tersisa.
```

## 3. Alur pembelian

```
Bangun /cart, /checkout, /payment/[orderNumber], dan /track. Keranjang harus terbawa dari halaman produk sampai checkout, dan totalnya dihitung dari isi keranjang. Place Order membuat pesanan dummy di browser, mengosongkan keranjang, lalu membuka halaman payment untuk pesanan itu. Halaman track bisa mencari pesanan tersebut dan pesanan contoh UC-261224-0187.

Lakukan pengecekan yang sama seperti tahap 2, lalu coba seluruh alur dari produk sampai track.
```

## 4. Admin: pesanan

```
Bangun /admin, /admin/orders, dan /admin/orders/[orderNumber]. Angka di overview dihitung dari data dummy, jadi harus cocok dengan tabel pesanan dan stok. Aturan status dan resi mengikuti AdminOrder.

Cek di lebar 1024 dan 1440 px, lalu jalankan lint dan build.
```

## 5. Admin: produk, stok, dan pengaturan

```
Bangun /admin/products, form tambah dan ubah produk, /admin/stock, dan /admin/settings. Form tambah dan ubah memakai satu komponen yang sama. Dialog hapus harus bisa ditutup dengan Escape dan mengembalikan fokus ke tombol asalnya.

Cek di lebar 1024 dan 1440 px, lalu jalankan lint dan build.
```

## 6. Pemeriksaan akhir

```
Periksa seluruh aplikasi terhadap design/RULES.md tanpa mengubah kode dulu. Cari: halaman yang berbeda dari desain, komponen yang terduplikasi, impor lib/data langsung dari halaman, warna di luar token, "use client" yang tidak perlu, link mati, error di console, dan masalah keyboard atau kontras. Urutkan dari yang paling penting, lalu tunggu saya memilih mana yang diperbaiki.
```
