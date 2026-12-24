# NameTag Generator

Aplikasi web client-side untuk membuat dan mencetak label nama anak secara massal dengan ukuran fisik presisi **5 × 3,5 cm (50 × 35 mm)**, dilengkapi **12+ tema kawaii acak**, **automatic font sizing**, **live preview skala millimeter**, serta export siap cetak ke **PDF** dan **DOCX** tanpa login atau database.

## Fitur Utama

- **Smart Input Nama Massal & Salinan Otomatis 2×**: Mendukung paste dari WhatsApp, Excel, atau Google Sheets, tombol 1-klik **Rapikan WA** (hapus nomor urut `1.`/`2)`/`-` & otomatis *Title Case*), deteksi + hapus duplikat, impor file `.csv`/`.txt`, serta **Auto-Save Draft** lokal di browser. Secara default 1 nama otomatis menghasilkan **2 label** berdampingan dan bisa disesuaikan bebas (`1×`–`50×`).
- **Dimensi Fisik Presisi**: Default standar **5 × 3,5 cm** (`50 × 35 mm` / `141,73 × 99,21 pt`) dengan pengaturan lanjutan (ukuran label, margin, jarak H/V, font manual) yang tersusun ringkas.
- **Pratinjau Interaktif & Cetak Praktis**: Dilengkapi kontrol **Zoom (`70%–160%`)**, **Acak Tema**, **Print Langsung**, **Garis Potong PDF (*Cut Lines*)**, serta **klik langsung label di kertas** untuk mengganti tema per individu.
- **12+ Tema NameTag Anak Kawaii + Acak Otomatis**:
  - 4 tema referensi template asli (*Tas Sekolah Ungu*, *Wadah Pensil Merah*, *Pesawat Kertas Pink*, *Pensil Ceria Kuning*) + 8 tema anak tambahan + 1 *Klasik Minimalis*.
- **Ikon UI Web 3D Puffy Soft-Clay**: Antarmuka web (logo header, favicon, ikon panel, dan showcase) menggunakan ikon 3D soft-clay dari [bagaspng/blender-puffy-icons-skill](https://github.com/bagaspng/blender-puffy-icons-skill) (MIT License), sementara ilustrasi label nama anak tetap mempertahankan gaya kawaii aslinya.
- **Export PDF & DOCX di Browser**:
  - **PDF (`jsPDF`)**: Acuan cetak presisi dengan font `Fredoka One` tertanam, opsi garis potong tipis, dan dukungan multi-halaman.
  - **DOCX (`docx`)**: Struktur tabel Word dengan ukuran halaman & cell presisi dalam satuan twips agar tetap mudah diedit di Microsoft Word.
- **Multi-Bahasa (ID / EN / 简体中文) + Transisi Layar Penuh (*Preloader Curtain*)**: Tombol pemilih bahasa di sudut kanan atas memicu tirai transisi layar penuh yang berfungsi sebagai preloader sementara bahasa & font diperbarui, lalu langsung membuka tampilan bahasa baru secara mulus.
- **Pengalaman Native di Semua Perangkat**: Desktop 2-kolom dengan pratinjau sticky, dan di HP/Tablet menggunakan **3-Tab fokus (`Nama` · `Atur & Tema` · `Preview`)** + **Bottom Action Bar** di jangkauan ibu jari.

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
