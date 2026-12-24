# ULTRA COFFEE: aturan membangun halaman

Folder `design/` adalah acuan visual. Bangun ulang sebagai halaman Next.js yang rapi, bukan menyalin file mentahnya.

## Batas pekerjaan

- Hanya halaman dan interaksi di browser, dengan data dummy.
- Jangan buat database, ORM, API route, autentikasi, integrasi DOKU atau Biteship, maupun file `.env`.
- Jangan menambah halaman atau fitur yang tidak ada di desain. Kalau ada yang kurang jelas, tanyakan dulu.
- Teks antarmuka tetap bahasa Inggris, persis seperti di desain.

## Teknologi

- Next.js App Router, TypeScript strict, Tailwind CSS.
- Server Component secara default. Pakai `"use client"` hanya di komponen yang punya state atau event.
- Jangan pasang library komponen UI. Library tambahan lain harus disetujui dulu.

## Cara membaca file `.dc.html`

- `{{ nama }}` diisi dari `renderVals()` di bagian `<script>` bawah file.
- `<sc-for list as>` menjadi `.map()`, `<sc-if value>` menjadi kondisi JSX, `<dc-import name>` menjadi komponen React.
- `state` dan handler di `class Component` menjadi `useState` dan fungsi biasa. Logika filter, hitung total, dan validasinya sudah benar, jadi pertahankan perilakunya.
- `onInput` menjadi `onChange`. `style="..."` menjadi class Tailwind.
- Abaikan `support.js`, `helmet`, `hint-*`, `data-props`, dan prop `sfx` (hanya untuk versi mobile di kanvas).
- Satu file sudah responsif. Aturannya ada di blok `@container` pada `<style>`: customer berubah di sekitar 1000px dan 700px, admin di 1100px.

## Token desain

| Token | Nilai | Dipakai untuk |
|---|---|---|
| orange | `#F9A21B` | Tombol utama dan penekanan. Teks di atasnya selalu navy |
| navy | `#132034` | Teks, bidang gelap, status aktif |
| cream | `#FFF6DB` | Latar halaman customer |
| white | `#FFFFFF` | Kartu, input |
| neutral | `#F5F2E9` | Latar admin |
| muted | `#4A5466` | Teks sekunder di latar terang |
| muted-dark | `#C9CDD2` | Teks sekunder di atas navy |
| line | `#E8DEBD`, `#DCD2B0`, `#E4DFD2` | Garis tipis di cream dan putih |
| field | `#8B8672` | Garis input |
| danger | `#B3261E` | Error dan hapus |

- Radius selalu 4px. Tanpa shadow dan tanpa gradient.
- Jangan pakai teks orange di atas cream atau putih, karena kontrasnya kurang.
- Font hanya Archivo. Filenya ada di `app/fonts` dan dipasang lewat `next/font/local`.
- Judul besar: weight 900, `font-stretch: 62%`, huruf kapital, `word-spacing: 0.06em` sampai `0.08em`, line-height 0.84 sampai 0.95.
- Warna kemasan dan kotak kecil menandai roast: Light cream, Medium orange, Dark navy.

## Rute

| File desain | Rute |
|---|---|
| `Main` | `/` |
| `Shop` | `/shop` |
| `Product` | `/product/[slug]` |
| `Cart` | `/cart` |
| `Checkout` | `/checkout` |
| `Payment` | `/payment/[orderNumber]` |
| `Tracking` | `/track` |
| `AdminOverview` | `/admin` |
| `AdminProducts` | `/admin/products` |
| `AdminProduct` (`mode="new"`) | `/admin/products/new` |
| `AdminProduct` (`mode="edit"`) | `/admin/products/[slug]/edit` |
| `AdminStock` | `/admin/stock` |
| `AdminOrders` | `/admin/orders` |
| `AdminOrder` | `/admin/orders/[orderNumber]` |
| `AdminSettings` | `/admin/settings` |

About mengarah ke `/#story` dan Contact ke footer. Halaman customer dan admin memakai layout terpisah.

## Struktur

```
app/(shop)/...        halaman customer, layout berisi SiteHeader dan SiteFooter
app/admin/...         halaman admin, layout berisi AdminNav
components/ui/        Button, Field, Select, Switch, StatusChip, QtyStepper, Dialog
components/shop/      SiteHeader, SiteFooter, ProductCard, ...
components/admin/     AdminNav, tabel, form, ...
lib/types.ts          tipe Product, Variant, Order, Customer, Courier, StoreSettings
lib/data/*.ts         data dummy, satu sumber untuk semua halaman
lib/services/*.ts     getProducts(), getProduct(slug), getOrders(), ...
lib/format.ts         formatRupiah(), formatDate()
```

- Komponen dan halaman mengambil data hanya lewat `lib/services`, tidak mengimpor `lib/data` langsung. Pengecualiannya daftar wilayah (`regions.ts`) dan contoh QR (`sample-qr.ts`), yang nanti diganti data Biteship dan DOKU. Semua fungsinya `async`, supaya nanti cukup isi fungsinya yang diganti ke API.
- Harga disimpan sebagai angka bulat rupiah, bukan teks.
- Varian punya `weightGrams`, `parcelGrams`, `price`, `stockOnShelf`, dan `grind` opsional. `grind` kosong berarti semua gilingan berbagi stok yang sama. Stok yang bisa dijual tidak disimpan, tetapi dihitung di `lib/inventory.ts`: `stockOnShelf` dikurangi kantong di pesanan yang belum dikirim.
- Angka yang sama di beberapa halaman (stok rendah, jumlah pesanan) dihitung dari data, bukan diketik ulang.

## State di browser

- Keranjang dan pesanan yang dibuat di browser disimpan di `localStorage` lewat `lib/stores`. Pesanan itu dibaca oleh halaman payment, tracking, dan admin.
- Perubahan di admin cukup di state memori dan boleh kembali ke awal saat halaman dimuat ulang.
- Tanggal dummy dibuat tetap. Baca `localStorage` dan jalankan countdown setelah komponen tampil di browser, supaya tidak muncul hydration error.

## Selesai artinya

- `npm run lint` dan `npm run build` lolos tanpa error.
- Tidak ada scroll horizontal di lebar 390, 834, 1024, dan 1440 px. Tabel admin boleh scroll di dalam kotaknya.
- Semua kontrol bisa dipakai lewat keyboard dan fokusnya terlihat. Input punya label.
- Keadaan kosong, error, dan sukses dari desain ikut dibuat.
