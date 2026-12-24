export type Locale = 'id' | 'en' | 'zh-CN';

export interface LocaleMeta {
  code: Locale;
  shortLabel: string;
  nativeName: string;
  htmlLang: string;
}

export const SUPPORTED_LOCALES: LocaleMeta[] = [
  { code: 'id', shortLabel: 'ID', nativeName: 'Bahasa Indonesia', htmlLang: 'id' },
  { code: 'en', shortLabel: 'EN', nativeName: 'English', htmlLang: 'en' },
  { code: 'zh-CN', shortLabel: '中文', nativeName: '简体中文', htmlLang: 'zh-CN' },
];

export interface TranslationDictionary {
  metaTitle: string;
  brandSubtitle: string;
  langSwitcherAria: string;
  downloadPdf: string;
  generatingPdf: string;
  downloadDocx: string;
  generatingDocx: string;
  printNow: string;
  printingNow: string;
  tooltipEnterNamesFirst: string;
  tooltipDownloadPdf: string;
  tooltipDownloadDocx: string;
  tooltipPrintNow: string;

  // Mobile 3-tab navigation
  mobileTabsAria: string;
  mobileTabNames: string;
  mobileTabStyle: string;
  mobileTabPreview: (totalLabels: number) => string;

  // Name input panel & smart tools
  nameListHeading: string;
  draftSaved: string;
  fillSample: string;
  fillSampleTooltip: string;
  cleanList: string;
  cleanListTooltip: string;
  importFile: string;
  importFileTooltip: string;
  clear: string;
  clearTooltip: string;
  textareaPlaceholder: string;
  textareaAria: string;
  inputHelper: string;
  duplicatesDetected: (count: number) => string;
  removeDuplicates: string;
  cleanedStatus: (count: number) => string;
  importedStatus: (count: number, filename: string) => string;
  importEmptyError: string;
  copiesLabel: string;
  copiesAria: string;
  copiesCustomAria: string;
  copiesHint: (copies: number) => string;
  statsAria: string;
  statNames: string;
  statLabels: string;
  statPerPage: string;
  statPages: string;
  sampleNames: string[];

  // Print config panel (Progressive Disclosure)
  paperAndThemeHeading: string;
  advancedSettingsHeading: string;
  advancedSummary: (wCm: number, hCm: number, marginMm: number, fontLabel: string) => string;
  resetLabelSize: string;
  resetLabelSizeTooltip: string;
  paperAndOrientation: string;
  paperSizeAria: string;
  orientationAria: string;
  portrait: string;
  landscape: string;
  physicalLabelDimensions: string;
  labelWidth: string;
  labelHeight: string;
  marginsAndSpacing: string;
  margin: string;
  horizontalGap: string;
  verticalGap: string;
  fontSizeHeading: string;
  fontSizeModeAria: string;
  fontAuto: string;
  fontAutoShort: string;
  fontManual: string;
  manualFontAria: string;

  // Theme panel
  themesHeading: string;
  reshuffle: string;
  reshuffleTooltip: string;
  themeModeAria: string;
  themeModeRandom: string;
  themeModeSingle: string;
  themePoolAria: string;
  poolAll: string;
  poolTemplate: string;
  poolCustom: string;
  themeGridAria: string;
  useThemeTooltip: (themeName: string) => string;
  toggleThemeTooltip: (themeName: string) => string;
  themeNames: Record<string, string>;

  // Interactive preview workspace
  previewSectionAria: string;
  labelShort: string;
  gridWord: string;
  perPageUnit: string;
  copiesPill: (copies: number) => string;
  showGuides: string;
  includeCutLines: string;
  zoomOutAria: string;
  zoomInAria: string;
  zoomResetAria: string;
  clickLabelHint: string;
  overrideCountBadge: (count: number) => string;
  resetAllOverrides: string;
  labelPopoverTitle: (labelNumber: number) => string;
  labelFontMeta: (pt: number) => string;
  resetLabelTheme: string;
  closePopoverAria: string;
  pagerAria: string;
  prevPageAria: string;
  nextPageAria: string;
  pageIndicator: (current: number, total: number) => string;
  sheetAria: (pageNumber: number, paperSize: string) => string;

  // Banners & status
  pdfSuccess: (filename: string, labels: number, pages: number) => string;
  docxSuccess: (filename: string) => string;
  pdfErrorFallback: string;
  docxErrorFallback: string;
  invalidConfigTitle: string;
  overflowTitle: (count: number) => string;
  overflowPrefix: string;
  overflowMore: (extra: number) => string;
  overflowSuffix: string;

  // Validation issue messages
  validationMinLabel: string;
  validationNegMargin: string;
  validationNegGap: string;
  validationMarginTooLarge: (paperSize: string, wMm: number, hMm: number) => string;
  validationLabelNoFit: (
    labelWCm: number,
    labelHCm: number,
    paperSize: string,
    orientationLabel: string
  ) => string;

  // Empty & error states
  emptyPreviewCaption: string;
  emptyTitle: string;
  emptyDesc: string;
  emptyCta: string;
  emptyImportCta: string;
  invalidLayoutTitle: string;
  invalidLayoutDesc: string;
  printTipPrefix: string;
  printTipScale: string;
  printTipMiddle: string;
  printTipUnit: string;
}

export const TRANSLATIONS: Record<Locale, TranslationDictionary> = {
  id: {
    metaTitle: 'NameTag Generator — Label Nama Siap Cetak 5 × 3,5 cm',
    brandSubtitle:
      'Buat & cetak label nama massal presisi 5 × 3,5 cm — PDF & DOCX langsung di browser',
    langSwitcherAria: 'Pilih bahasa antarmuka',
    downloadPdf: 'Download PDF',
    generatingPdf: 'Membuat PDF...',
    downloadDocx: 'Download DOCX',
    generatingDocx: 'Membuat DOCX...',
    printNow: 'Print',
    printingNow: 'Menyiapkan...',
    tooltipEnterNamesFirst: 'Masukkan daftar nama terlebih dahulu',
    tooltipDownloadPdf: 'Unduh dokumen PDF siap cetak presisi',
    tooltipDownloadDocx: 'Unduh dokumen Microsoft Word (.docx)',
    tooltipPrintNow: 'Cetak langsung dengan ukuran presisi',

    mobileTabsAria: 'Navigasi tampilan',
    mobileTabNames: 'Nama',
    mobileTabStyle: 'Atur & Tema',
    mobileTabPreview: (totalLabels) =>
      totalLabels > 0 ? `Preview (${totalLabels})` : 'Preview',

    nameListHeading: 'Daftar Nama',
    draftSaved: 'Tersimpan otomatis',
    fillSample: 'Contoh',
    fillSampleTooltip: 'Isi dengan daftar 12 contoh nama',
    cleanList: 'Rapikan WA',
    cleanListTooltip: 'Hapus nomor urut (1., 2), -) & rapikan kapitalisasi otomatis',
    importFile: 'CSV/TXT',
    importFileTooltip: 'Impor daftar nama dari file .csv atau .txt',
    clear: 'Hapus',
    clearTooltip: 'Hapus semua nama',
    textareaPlaceholder:
      'Masukkan atau tempel satu nama per baris...\n\nContoh (boleh dari WhatsApp / Excel):\n1. Andi Pratama\n2. BUDI SANTOSO\n3. Citra Maharani',
    textareaAria: 'Daftar nama satu per baris',
    inputHelper: 'Mendukung copy-paste dari WhatsApp, Excel, atau Google Sheets.',
    duplicatesDetected: (count) => `${count} nama duplikat terdeteksi`,
    removeDuplicates: 'Hapus Duplikat',
    cleanedStatus: (count) => `Daftar dirapikan (${count} nama siap dicetak).`,
    importedStatus: (count, filename) => `${count} nama diimpor dari ${filename}.`,
    importEmptyError: 'Tidak ada nama yang ditemukan di dalam file tersebut.',
    copiesLabel: 'Salinan per Nama',
    copiesAria: 'Jumlah label per nama',
    copiesCustomAria: 'Jumlah salinan custom per nama',
    copiesHint: (copies) => `1 nama → otomatis ${copies} label`,
    statsAria: 'Ringkasan jumlah label dan halaman',
    statNames: 'Nama',
    statLabels: 'Label',
    statPerPage: 'Per Hal.',
    statPages: 'Halaman',
    sampleNames: [
      'Andi Pratama',
      'Budi Santoso',
      'Citra Maharani',
      'Dewi Anggraini',
      'Eko Nugroho',
      'Fajar Ramadhan',
      'Gita Permata',
      'Hana Salsabila',
      'Irfan Hakim',
      'Kirana Putri',
      'Lutfi Hidayat',
      'Muhammad Fathan Alfarizi',
    ],

    paperAndThemeHeading: 'Kertas & Tema',
    advancedSettingsHeading: 'Pengaturan Lanjutan',
    advancedSummary: (w, h, m, font) => `${w}×${h} cm · Margin ${m} mm · ${font}`,
    resetLabelSize: 'Reset 5×3,5',
    resetLabelSizeTooltip: 'Kembalikan ke ukuran standar 5 × 3,5 cm',
    paperAndOrientation: 'Kertas & Orientasi',
    paperSizeAria: 'Ukuran Kertas',
    orientationAria: 'Orientasi Kertas',
    portrait: 'Portrait',
    landscape: 'Landscape',
    physicalLabelDimensions: 'Dimensi Fisik Label',
    labelWidth: 'Lebar Label',
    labelHeight: 'Tinggi Label',
    marginsAndSpacing: 'Margin & Jarak Antarlabel',
    margin: 'Margin',
    horizontalGap: 'Jarak H.',
    verticalGap: 'Jarak V.',
    fontSizeHeading: 'Ukuran Font',
    fontSizeModeAria: 'Mode Ukuran Font',
    fontAuto: 'Otomatis (Disarankan)',
    fontAutoShort: 'Font Auto',
    fontManual: 'Manual',
    manualFontAria: 'Ukuran font manual dalam point',

    themesHeading: 'Tema NameTag',
    reshuffle: 'Acak Tema',
    reshuffleTooltip: 'Acak ulang distribusi tema pada semua label',
    themeModeAria: 'Mode Tema',
    themeModeRandom: 'Acak Otomatis',
    themeModeSingle: 'Satu Tema',
    themePoolAria: 'Pilihan Koleksi Tema Acak',
    poolAll: 'Semua (12)',
    poolTemplate: 'Asli (4)',
    poolCustom: 'Custom',
    themeGridAria: 'Daftar tema nametag',
    useThemeTooltip: (name) => `Gunakan tema ${name}`,
    toggleThemeTooltip: (name) => `Klik untuk mengaktifkan/nonaktifkan ${name} dalam acakan`,
    themeNames: {
      backpack: 'Tas Sekolah Ungu',
      'pencil-cup': 'Wadah Pensil Merah',
      'paper-plane': 'Pesawat Kertas Pink',
      'happy-pencil': 'Pensil Ceria Kuning',
      'space-rocket': 'Roket Angkasa Biru',
      'happy-dino': 'Dino Lucu Hijau',
      'rainbow-cloud': 'Pelangi Awan Lavender',
      'sunny-star': 'Bintang Ceria Oranye',
      'ocean-whale': 'Paus Laut Tosca',
      'sweet-cupcake': 'Cupcake Manis Berry',
      'friendly-fox': 'Rubah Lucu Coral',
      'magic-book': 'Buku Pintar Indigo',
      'classic-minimal': 'Klasik Minimalis',
    },

    previewSectionAria: 'Pratinjau Cetak',
    labelShort: 'Label',
    gridWord: 'Grid',
    perPageUnit: 'hal',
    copiesPill: (copies) => `${copies}×/nama`,
    showGuides: 'Garis bantu',
    includeCutLines: 'Garis potong PDF',
    zoomOutAria: 'Perkecil pratinjau',
    zoomInAria: 'Perbesar pratinjau',
    zoomResetAria: 'Reset zoom ke 100%',
    clickLabelHint: 'Klik label mana saja di kertas untuk ganti tema satuan',
    overrideCountBadge: (count) => `${count} custom`,
    resetAllOverrides: 'Reset Custom',
    labelPopoverTitle: (num) => `Label #${num}`,
    labelFontMeta: (pt) => `Font ${pt} pt`,
    resetLabelTheme: 'Kembalikan ke Acak',
    closePopoverAria: 'Tutup pemilih tema label',
    pagerAria: 'Navigasi halaman pratinjau',
    prevPageAria: 'Halaman sebelumnya',
    nextPageAria: 'Halaman berikutnya',
    pageIndicator: (cur, total) => `Hal. ${cur} / ${total}`,
    sheetAria: (pageNum, paperSize) => `Pratinjau halaman ${pageNum} ukuran ${paperSize}`,

    pdfSuccess: (filename, labels, pages) =>
      `PDF berhasil diunduh (${filename}) — ${labels} label, ${pages} halaman.`,
    docxSuccess: (filename) =>
      `DOCX berhasil diunduh (${filename}) — siap dibuka & diedit di Microsoft Word.`,
    pdfErrorFallback: 'Gagal membuat file PDF.',
    docxErrorFallback: 'Gagal membuat file DOCX.',
    invalidConfigTitle: 'Konfigurasi cetak tidak valid',
    overflowTitle: (count) => `${count} nama terlalu panjang untuk ukuran label saat ini`,
    overflowPrefix:
      'Nama tetap ditampilkan utuh tanpa dipotong (ditandai garis putus-putus oranye):',
    overflowMore: (extra) => ` (+${extra} lainnya)`,
    overflowSuffix: '. Pertimbangkan memperpendek nama atau mengaktifkan mode font Otomatis.',

    validationMinLabel: 'Ukuran label minimal 1,5 × 1,2 cm agar teks dapat terbaca.',
    validationNegMargin: 'Margin halaman tidak boleh bernilai negatif.',
    validationNegGap: 'Jarak antarlabel tidak boleh bernilai negatif.',
    validationMarginTooLarge: (paper, w, h) =>
      `Margin terlalu besar untuk kertas ${paper} (${w} × ${h} mm).`,
    validationLabelNoFit: (lw, lh, paper, ori) =>
      `Label ukuran ${lw} × ${lh} cm tidak muat di area cetak kertas ${paper} ${ori}. Kurangi margin atau sesuaikan ukuran.`,

    emptyPreviewCaption: 'Contoh hasil label siap cetak 5 × 3,5 cm',
    emptyTitle: 'Siap cetak label nama anak dalam hitungan detik',
    emptyDesc:
      'Tempel daftar nama dari WhatsApp, Excel, atau Google Sheets. Setiap 1 nama otomatis menghasilkan 2 label berbeda warna dan siap dipotong.',
    emptyCta: 'Coba Contoh 12 Nama',
    emptyImportCta: 'Import CSV / TXT',
    invalidLayoutTitle: 'Layout tidak dapat ditampilkan',
    invalidLayoutDesc:
      'Periksa kembali pengaturan margin, ukuran label, atau ukuran kertas pada Pengaturan Lanjutan agar minimal 1 label muat di halaman.',
    printTipPrefix: 'Tips cetak presisi: Saat mencetak PDF, pastikan skala print diatur ke',
    printTipScale: '100% / Actual Size',
    printTipMiddle: 'agar dimensi fisik label tepat',
    printTipUnit: 'cm.',
  },

  en: {
    metaTitle: 'NameTag Generator — Print-Ready 5 × 3.5 cm Name Labels',
    brandSubtitle:
      'Create & print bulk 5 × 3.5 cm precision name labels — export PDF & DOCX right in your browser',
    langSwitcherAria: 'Select interface language',
    downloadPdf: 'Download PDF',
    generatingPdf: 'Generating PDF...',
    downloadDocx: 'Download DOCX',
    generatingDocx: 'Generating DOCX...',
    printNow: 'Print',
    printingNow: 'Preparing...',
    tooltipEnterNamesFirst: 'Enter a list of names first',
    tooltipDownloadPdf: 'Download print-ready precision PDF document',
    tooltipDownloadDocx: 'Download editable Microsoft Word (.docx) document',
    tooltipPrintNow: 'Print directly at exact physical scale',

    mobileTabsAria: 'View navigation',
    mobileTabNames: 'Names',
    mobileTabStyle: 'Style & Setup',
    mobileTabPreview: (totalLabels) => (totalLabels > 0 ? `Preview (${totalLabels})` : 'Preview'),

    nameListHeading: 'Name List',
    draftSaved: 'Auto-saved',
    fillSample: 'Sample',
    fillSampleTooltip: 'Fill with 12 sample names',
    cleanList: 'Clean List',
    cleanListTooltip: 'Strip numbered/bulleted markers (1., 2), -) & fix capitalization',
    importFile: 'CSV/TXT',
    importFileTooltip: 'Import names from a .csv or .txt file',
    clear: 'Clear',
    clearTooltip: 'Clear all names',
    textareaPlaceholder:
      'Type or paste one name per line...\n\nExample (WhatsApp / Excel paste works too):\n1. Emma Johnson\n2. LIAM CARTER\n3. Sophia Martinez',
    textareaAria: 'Name list, one per line',
    inputHelper: 'Supports pasting from WhatsApp, Excel, or Google Sheets.',
    duplicatesDetected: (count) => `${count} duplicate name${count === 1 ? '' : 's'} detected`,
    removeDuplicates: 'Remove Duplicates',
    cleanedStatus: (count) => `List cleaned (${count} names ready to print).`,
    importedStatus: (count, filename) => `Imported ${count} names from ${filename}.`,
    importEmptyError: 'No names were found in the uploaded file.',
    copiesLabel: 'Copies per Name',
    copiesAria: 'Labels generated per name',
    copiesCustomAria: 'Custom copies per name',
    copiesHint: (copies) => `1 name → auto ${copies} label${copies === 1 ? '' : 's'}`,
    statsAria: 'Label and page count summary',
    statNames: 'Names',
    statLabels: 'Labels',
    statPerPage: 'Per Page',
    statPages: 'Pages',
    sampleNames: [
      'Emma Johnson',
      'Liam Carter',
      'Sophia Martinez',
      'Noah Williams',
      'Olivia Brown',
      'Lucas Miller',
      'Ava Thompson',
      'Mason Anderson',
      'Mia Robinson',
      'Ethan Clark',
      'Amelia Walker',
      'Alexander Benjamin Brooks',
    ],

    paperAndThemeHeading: 'Paper & Themes',
    advancedSettingsHeading: 'Advanced Settings',
    advancedSummary: (w, h, m, font) => `${w}×${h} cm · Margin ${m} mm · ${font}`,
    resetLabelSize: 'Reset 5×3.5',
    resetLabelSizeTooltip: 'Reset to standard 5 × 3.5 cm size',
    paperAndOrientation: 'Paper & Orientation',
    paperSizeAria: 'Paper Size',
    orientationAria: 'Paper Orientation',
    portrait: 'Portrait',
    landscape: 'Landscape',
    physicalLabelDimensions: 'Physical Label Size',
    labelWidth: 'Label Width',
    labelHeight: 'Label Height',
    marginsAndSpacing: 'Margins & Spacing',
    margin: 'Margin',
    horizontalGap: 'H. Gap',
    verticalGap: 'V. Gap',
    fontSizeHeading: 'Font Size',
    fontSizeModeAria: 'Font Size Mode',
    fontAuto: 'Auto (Recommended)',
    fontAutoShort: 'Auto Font',
    fontManual: 'Manual',
    manualFontAria: 'Manual font size in points',

    themesHeading: 'NameTag Themes',
    reshuffle: 'Shuffle',
    reshuffleTooltip: 'Reshuffle theme distribution across all labels',
    themeModeAria: 'Theme Mode',
    themeModeRandom: 'Auto Random',
    themeModeSingle: 'Single Theme',
    themePoolAria: 'Random Theme Pool Selection',
    poolAll: 'All (12)',
    poolTemplate: 'Original (4)',
    poolCustom: 'Custom',
    themeGridAria: 'NameTag theme list',
    useThemeTooltip: (name) => `Use theme ${name}`,
    toggleThemeTooltip: (name) => `Click to include or exclude ${name} in shuffle`,
    themeNames: {
      backpack: 'Purple Backpack',
      'pencil-cup': 'Red Pencil Cup',
      'paper-plane': 'Pink Paper Plane',
      'happy-pencil': 'Sunny Pencil',
      'space-rocket': 'Space Rocket',
      'happy-dino': 'Cute Green Dino',
      'rainbow-cloud': 'Rainbow Cloud',
      'sunny-star': 'Happy Star',
      'ocean-whale': 'Ocean Whale',
      'sweet-cupcake': 'Berry Cupcake',
      'friendly-fox': 'Friendly Fox',
      'magic-book': 'Magic Book',
      'classic-minimal': 'Classic Minimal',
    },

    previewSectionAria: 'Print Preview',
    labelShort: 'Label',
    gridWord: 'Grid',
    perPageUnit: 'page',
    copiesPill: (copies) => `${copies}×/name`,
    showGuides: 'Guides',
    includeCutLines: 'PDF cut lines',
    zoomOutAria: 'Zoom out preview',
    zoomInAria: 'Zoom in preview',
    zoomResetAria: 'Reset zoom to 100%',
    clickLabelHint: 'Click any label on the sheet to customize its theme',
    overrideCountBadge: (count) => `${count} custom`,
    resetAllOverrides: 'Reset Custom',
    labelPopoverTitle: (num) => `Label #${num}`,
    labelFontMeta: (pt) => `Font ${pt} pt`,
    resetLabelTheme: 'Reset to Auto',
    closePopoverAria: 'Close label theme picker',
    pagerAria: 'Preview page navigation',
    prevPageAria: 'Previous page',
    nextPageAria: 'Next page',
    pageIndicator: (cur, total) => `Page ${cur} / ${total}`,
    sheetAria: (pageNum, paperSize) => `Preview page ${pageNum} (${paperSize})`,

    pdfSuccess: (filename, labels, pages) =>
      `PDF downloaded (${filename}) — ${labels} label${labels === 1 ? '' : 's'}, ${pages} page${pages === 1 ? '' : 's'}.`,
    docxSuccess: (filename) =>
      `DOCX downloaded (${filename}) — ready to open & edit in Microsoft Word.`,
    pdfErrorFallback: 'Failed to generate PDF file.',
    docxErrorFallback: 'Failed to generate DOCX file.',
    invalidConfigTitle: 'Invalid print configuration',
    overflowTitle: (count) =>
      `${count} name${count === 1 ? ' is' : 's are'} too long for the current label size`,
    overflowPrefix: 'Displayed in full without truncation (marked with orange dashed border):',
    overflowMore: (extra) => ` (+${extra} more)`,
    overflowSuffix: '. Consider shortening the name or enabling Auto font sizing.',

    validationMinLabel: 'Minimum label size is 1.5 × 1.2 cm so text remains legible.',
    validationNegMargin: 'Page margin cannot be negative.',
    validationNegGap: 'Label spacing cannot be negative.',
    validationMarginTooLarge: (paper, w, h) =>
      `Margin is too large for ${paper} paper (${w} × ${h} mm).`,
    validationLabelNoFit: (lw, lh, paper, ori) =>
      `A ${lw} × ${lh} cm label does not fit within ${paper} ${ori} printable area. Reduce margins or adjust dimensions.`,

    emptyPreviewCaption: 'Preview of print-ready 5 × 3.5 cm kids labels',
    emptyTitle: 'Ready to print kids name labels in seconds',
    emptyDesc:
      'Paste names from WhatsApp, Excel, or Google Sheets. Each entered name automatically generates 2 distinct themed labels ready for cutting.',
    emptyCta: 'Try 12 Sample Names',
    emptyImportCta: 'Import CSV / TXT',
    invalidLayoutTitle: 'Unable to display layout',
    invalidLayoutDesc:
      'Check your margins, label dimensions, or paper size under Advanced Settings so at least 1 label fits per page.',
    printTipPrefix: 'Print accuracy tip: When printing the PDF, set print scale to',
    printTipScale: '100% / Actual Size',
    printTipMiddle: 'so each label remains exactly',
    printTipUnit: 'cm.',
  },

  'zh-CN': {
    metaTitle: 'NameTag Generator — 5 × 3.5 厘米精准姓名贴生成器',
    brandSubtitle: '批量制作并打印精准 5 × 3.5 厘米姓名贴 — 浏览器本地导出 PDF 和 DOCX',
    langSwitcherAria: '选择界面语言',
    downloadPdf: '下载 PDF',
    generatingPdf: '正在生成 PDF...',
    downloadDocx: '下载 DOCX',
    generatingDocx: '正在生成 DOCX...',
    printNow: '打印',
    printingNow: '准备中...',
    tooltipEnterNamesFirst: '请先输入姓名列表',
    tooltipDownloadPdf: '下载精准可打印的 PDF 文档',
    tooltipDownloadDocx: '下载可编辑的 Microsoft Word (.docx) 文档',
    tooltipPrintNow: '直接以精准物理尺寸打印',

    mobileTabsAria: '页面视图切换',
    mobileTabNames: '姓名',
    mobileTabStyle: '主题与设置',
    mobileTabPreview: (totalLabels) => (totalLabels > 0 ? `预览 (${totalLabels})` : '预览'),

    nameListHeading: '姓名列表',
    draftSaved: '已自动保存',
    fillSample: '示例',
    fillSampleTooltip: '填入 12 个示例姓名',
    cleanList: '一键整理',
    cleanListTooltip: '自动清除序号（1.、2)、-）并规范英文大小写',
    importFile: '导入文件',
    importFileTooltip: '从 .csv 或 .txt 文件导入姓名名单',
    clear: '清空',
    clearTooltip: '清空所有姓名',
    textareaPlaceholder:
      '每行输入或粘贴一个姓名...\n\n示例（支持直接粘贴微信群/Excel名单）：\n1. 陈小明\n2. 林思涵\n3. 王子轩',
    textareaAria: '姓名列表，每行一个姓名',
    inputHelper: '支持从微信/WhatsApp、Excel 或 Google Sheets 直接粘贴。',
    duplicatesDetected: (count) => `检测到 ${count} 个重复姓名`,
    removeDuplicates: '一键去重',
    cleanedStatus: (count) => `名单已整理完成（共 ${count} 个姓名）。`,
    importedStatus: (count, filename) => `已从 ${filename} 导入 ${count} 个姓名。`,
    importEmptyError: '该文件中未识别到有效姓名。',
    copiesLabel: '每人标签份数',
    copiesAria: '每个姓名生成的标签份数',
    copiesCustomAria: '自定义每人份数',
    copiesHint: (copies) => `1 个姓名 → 自动生成 ${copies} 个标签`,
    statsAria: '标签与页数统计',
    statNames: '姓名数',
    statLabels: '标签数',
    statPerPage: '每页',
    statPages: '页数',
    sampleNames: [
      '陈小明',
      '林思涵',
      '王子轩',
      '张雨桐',
      '李浩宇',
      '周诗琪',
      '吴宇轩',
      '刘欣怡',
      '黄俊熙',
      '赵梓萱',
      '杨泽宇',
      '欧阳慕容子轩',
    ],

    paperAndThemeHeading: '纸张与主题',
    advancedSettingsHeading: '高级设置',
    advancedSummary: (w, h, m, font) => `${w}×${h} cm · 边距 ${m} mm · ${font}`,
    resetLabelSize: '重置 5×3.5',
    resetLabelSizeTooltip: '恢复标准 5 × 3.5 厘米尺寸',
    paperAndOrientation: '纸张与方向',
    paperSizeAria: '纸张尺寸',
    orientationAria: '纸张方向',
    portrait: '纵向',
    landscape: '横向',
    physicalLabelDimensions: '标签物理尺寸',
    labelWidth: '标签宽度',
    labelHeight: '标签高度',
    marginsAndSpacing: '页边距与间距',
    margin: '页边距',
    horizontalGap: '水平间距',
    verticalGap: '垂直间距',
    fontSizeHeading: '字体大小',
    fontSizeModeAria: '字体大小模式',
    fontAuto: '自动适配（推荐）',
    fontAutoShort: '自动字号',
    fontManual: '手动设置',
    manualFontAria: '手动设置字号（磅）',

    themesHeading: '姓名贴主题',
    reshuffle: '重新随机',
    reshuffleTooltip: '重新随机分配所有标签的主题样式',
    themeModeAria: '主题模式',
    themeModeRandom: '自动随机',
    themeModeSingle: '单一主题',
    themePoolAria: '随机主题池选择',
    poolAll: '全部 (12)',
    poolTemplate: '原版 (4)',
    poolCustom: '自定义',
    themeGridAria: '姓名贴主题列表',
    useThemeTooltip: (name) => `使用「${name}」主题`,
    toggleThemeTooltip: (name) => `点击启用或停用「${name}」参与随机分配`,
    themeNames: {
      backpack: '紫色书包',
      'pencil-cup': '红色笔筒',
      'paper-plane': '粉色纸飞机',
      'happy-pencil': '黄色开心铅笔',
      'space-rocket': '蓝色太空火箭',
      'happy-dino': '绿色可爱恐龙',
      'rainbow-cloud': '薰衣草彩虹云',
      'sunny-star': '橙色元气星星',
      'ocean-whale': '青色海洋小鲸',
      'sweet-cupcake': '莓果纸杯蛋糕',
      'friendly-fox': '珊瑚色小狐狸',
      'magic-book': '靛蓝魔法书',
      'classic-minimal': '经典极简',
    },

    previewSectionAria: '打印预览',
    labelShort: '标签',
    gridWord: '网格',
    perPageUnit: '页',
    copiesPill: (copies) => `每人 ${copies} 份`,
    showGuides: '参考线',
    includeCutLines: 'PDF 裁剪线',
    zoomOutAria: '缩小预览',
    zoomInAria: '放大预览',
    zoomResetAria: '重置缩放为 100%',
    clickLabelHint: '点击纸张上任意标签，可单独更换主题',
    overrideCountBadge: (count) => `${count} 项自定义`,
    resetAllOverrides: '恢复全部随机',
    labelPopoverTitle: (num) => `标签 #${num}`,
    labelFontMeta: (pt) => `字号 ${pt} pt`,
    resetLabelTheme: '恢复自动随机',
    closePopoverAria: '关闭标签主题选择器',
    pagerAria: '预览翻页导航',
    prevPageAria: '上一页',
    nextPageAria: '下一页',
    pageIndicator: (cur, total) => `第 ${cur} / ${total} 页`,
    sheetAria: (pageNum, paperSize) => `${paperSize} 第 ${pageNum} 页预览`,

    pdfSuccess: (filename, labels, pages) =>
      `PDF 已下载（${filename}）— 共 ${labels} 个标签，${pages} 页。`,
    docxSuccess: (filename) =>
      `DOCX 已下载（${filename}）— 可直接在 Microsoft Word 中打开编辑。`,
    pdfErrorFallback: '生成 PDF 文件失败。',
    docxErrorFallback: '生成 DOCX 文件失败。',
    invalidConfigTitle: '打印配置无效',
    overflowTitle: (count) => `有 ${count} 个姓名超出当前标签尺寸`,
    overflowPrefix: '姓名已完整显示且未被截断（已用橙色虚线框标出）：',
    overflowMore: (extra) => `（另有 ${extra} 个）`,
    overflowSuffix: '。建议缩短姓名或开启自动字体适配。',

    validationMinLabel: '标签尺寸最小为 1.5 × 1.2 厘米，以确保文字清晰可读。',
    validationNegMargin: '页边距不能为负数。',
    validationNegGap: '标签间距不能为负数。',
    validationMarginTooLarge: (paper, w, h) =>
      `页边距对于 ${paper} 纸张（${w} × ${h} mm）过大。`,
    validationLabelNoFit: (lw, lh, paper, ori) =>
      `${lw} × ${lh} 厘米的标签无法排入 ${paper} ${ori} 可打印区域，请减小页边距或调整尺寸。`,

    emptyPreviewCaption: '5 × 3.5 厘米可打印儿童姓名贴效果示例',
    emptyTitle: '几秒内批量制作儿童姓名贴',
    emptyDesc:
      '粘贴来自微信、WhatsApp 或 Excel 的姓名列表。输入 1 个姓名默认自动生成 2 个不同主题的姓名贴，裁剪更省心。',
    emptyCta: '试用 12 个示例姓名',
    emptyImportCta: '导入 CSV / TXT',
    invalidLayoutTitle: '无法显示排版',
    invalidLayoutDesc: '请在「高级设置」中检查页边距、标签尺寸或纸张设置，确保每页至少能容纳 1 个标签。',
    printTipPrefix: '精准打印提示：打印 PDF 文件时，请将打印缩放设为',
    printTipScale: '100% / 实际大小',
    printTipMiddle: '，以确保每个标签的物理尺寸精确为',
    printTipUnit: '厘米。',
  },
};
