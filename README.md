# NameTag Generator

Aplikasi web client-side untuk membuat dan mencetak label nama anak secara massal dengan ukuran fisik presisi **5 × 3,5 cm (50 × 35 mm)**, dilengkapi **12+ tema kawaii acak**, **automatic font sizing**, **live preview skala millimeter**, serta export siap cetak ke **PDF** dan **DOCX** tanpa login atau database.

## Fitur Utama

- **Input Nama Massal & Salinan Otomatis 2×**: Mendukung paste langsung dari Excel / Google Sheets (1 baris = 1 nama). Secara default 1 nama otomatis menghasilkan **2 label** berdampingan di kertas (dengan tema berbeda) dan bisa disesuaikan bebas (`1×`, `2×`, `3×`, `4×`, hingga `50×`).
- **Dimensi Fisik Presisi**: Default standar **5 × 3,5 cm** (`50 × 35 mm` / `141,73 × 99,21 pt`) yang dipertahankan konsisten antara pratinjau, PDF, dan DOCX (dapat dikonfigurasi bila diperlukan).
- **Kertas A4 & A5 + Orientasi**: Mendukung **A4** (`210 × 297 mm`) dan **A5** (`148 × 210 mm`) dalam orientasi **Portrait** maupun **Landscape**, lengkap dengan pengaturan margin halaman dan jarak antarlabel (horizontal & vertikal).
- **Perhitungan Grid & Multi-Halaman Otomatis**: Menghitung kolom, baris, kapasitas per halaman, serta jumlah halaman secara real-time dengan validasi konfigurasi cetak.
- **20 Tema Ikon 3D Puffy Soft-Clay + Acak Otomatis**:
  - Menggunakan 20 ikon 3D soft-clay dari [bagaspng/blender-puffy-icons-skill](https://github.com/bagaspng/blender-puffy-icons-skill) (MIT License) ditambah 1 tema *Klasik Minimalis*.
  - Mode default **Acak Otomatis** mendistribusikan tema secara seimbang (menghindari ikon/warna identik bersebelahan) lengkap dengan tombol **Acak Ulang**, pilihan koleksi tema (*Semua 20*, *Favorit 8*, *Custom*), atau mode **Satu Tema**.
- **Automatic Font Sizing**: Mengukur lebar karakter aktual (`Fredoka One`) menggunakan Canvas 2D, otomatis menyesuaikan ukuran font dan membungkus teks panjang tanpa memotong karakter, serta menampilkan peringatan pada preview bila teks terlalu panjang.
- **Export PDF & DOCX di Browser**:
  - **PDF (`jsPDF`)**: Acuan utama cetak presisi dengan font `Fredoka One` tertanam, ikon 3D puffy resolusi tinggi, koordinat millimeter murni, dan dukungan multi-halaman.
  - **DOCX (`docx`)**: Struktur tabel Word dengan ukuran halaman & cell presisi dalam satuan twips agar tetap mudah diedit di Microsoft Word.
- **Multi-Bahasa (ID / EN / 简体中文) + Transisi Teks Acak**: Tombol pemilih bahasa di sudut kanan atas untuk menerjemahkan seluruh antarmuka secara instan dengan animasi transisi huruf acak (*scramble decode*).
- **Responsif di Semua Perangkat**: Layout adaptif dari ponsel kompak (`320px`) hingga desktop lebar, dengan navigasi cepat mobile, panel pengaturan yang dapat dilipat, dan pratinjau sticky di desktop.

## Teknologi yang Digunakan

- **Frontend**: React 19, Vite 8, TypeScript
- **Styling**: Vanilla CSS (`src/index.css`)
- **PDF Export**: `jspdf` + embedded `FredokaOne-Regular.ttf`
- **DOCX Export**: `docx`
- **Ikon UI**: `lucide-react`
- **Testing**: `vitest`

## Struktur Folder

```text
nametag-generator/
├── public/
│   ├── favicon.svg
│   └── fonts/
│       └── FredokaOne-Regular.ttf
├── src/
│   ├── __tests__/
│   │   └── nametag.test.ts        # Unit & export tests (Vitest)
│   ├── components/
│   │   ├── ConfigPanel.tsx        # Pengaturan kertas, label, font & tema acak
│   │   ├── NameInputPanel.tsx     # Textarea input massal & live counter
│   │   └── NametagSheetPreview.tsx# Pratinjau kertas SVG presisi skala mm
│   ├── engine/
│   │   ├── fontSizing.ts          # Automatic font sizing & geometri label mm
│   │   └── layout.ts              # Kalkulasi grid, validasi & paginasi multi-halaman
│   ├── exporters/
│   │   ├── docxExporter.ts        # Generator dokumen Word (.docx)
│   │   └── pdfExporter.ts         # Generator dokumen cetak (.pdf)
│   ├── themes/
│   │   └── nametagThemes.ts       # 13 tema SVG kawaii + seeded theme randomizer
│   ├── types/
│   │   └── nametag.ts             # Tipe TypeScript inti
│   ├── utils/
│   │   └── renderAssets.ts        # Loader TTF, rasterisasi ikon PNG & fallback Unicode
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── vercel.json
└── package.json
```

## Instalasi & Menjalankan Secara Lokal

Pastikan Node.js v18+ sudah terpasang:

```bash
# 1. Clone repository
git clone https://github.com/Eugenewijaya/nametag-generator.git
cd nametag-generator

# 2. Install dependencies
npm install

# 3. Jalankan development server
npm run dev
```

Buka `http://localhost:5173` di browser.

## Perintah Lainnya

```bash
# Menjalankan seluruh pengujian unit & export
npm test

# Build production
npm run build

# Pratinjau hasil build production
npm run preview

# Linting
npm run lint
```

## Tips Akurasi Cetak

Saat mencetak file **PDF** hasil export, pastikan pengaturan skala cetak (*Print Scaling*) pada dialog printer diatur ke **100% / Actual Size** (bukan *Fit to Page*) agar ukuran fisik setiap label tetap tepat **5 × 3,5 cm**.
