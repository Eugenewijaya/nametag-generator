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
  tooltipEnterNamesFirst: string;
  tooltipDownloadPdf: string;
  tooltipDownloadDocx: string;

  // Mobile quick nav
  mobileNavInput: string;
  mobileNavPreview: (totalLabels: number) => string;

  // Name input panel
  nameListHeading: string;
  fillSample: string;
  fillSampleTooltip: string;
  clear: string;
  clearTooltip: string;
  textareaPlaceholder: string;
  textareaAria: string;
  inputHelper: string;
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

  // Print config panel
  printSettingsHeading: string;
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
  poolFeatured: string;
  poolCustom: string;
  themeGridAria: string;
  useThemeTooltip: (themeName: string) => string;
  toggleThemeTooltip: (themeName: string) => string;
  themeNames: Record<string, string>;

  // Preview toolbar & canvas
  previewSectionAria: string;
  labelShort: string;
  gridWord: string;
  perPageUnit: string;
  copiesPill: (copies: number) => string;
  showGuides: string;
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
  emptyTitle: string;
  emptyDesc: string;
  emptyCta: string;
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
      'Buat & cetak label nama massal presisi 5 × 3,5 cm — ikon 3D puffy, PDF & DOCX di browser',
    langSwitcherAria: 'Pilih bahasa antarmuka',
    downloadPdf: 'Download PDF',
    generatingPdf: 'Membuat PDF...',
    downloadDocx: 'Download DOCX',
    generatingDocx: 'Membuat DOCX...',
    tooltipEnterNamesFirst: 'Masukkan daftar nama terlebih dahulu',
    tooltipDownloadPdf: 'Unduh dokumen PDF siap cetak presisi',
    tooltipDownloadDocx: 'Unduh dokumen Microsoft Word (.docx)',

    mobileNavInput: 'Input & Pengaturan',
    mobileNavPreview: (totalLabels) =>
      totalLabels > 0 ? `Pratinjau (${totalLabels})` : 'Pratinjau',

    nameListHeading: 'Daftar Nama',
    fillSample: 'Isi Contoh',
    fillSampleTooltip: 'Isi dengan daftar contoh nama',
    clear: 'Hapus',
    clearTooltip: 'Hapus semua nama',
    textareaPlaceholder:
      'Masukkan satu nama per baris...\n\nContoh:\nAndi Pratama\nBudi Santoso\nCitra Maharani\nDewi Anggraini\n\nMendukung copy-paste langsung dari Excel atau Google Sheets.',
    textareaAria: 'Daftar nama satu per baris',
    inputHelper: 'Satu baris = satu nama. Baris kosong & spasi berlebih dibersihkan otomatis.',
    copiesLabel: 'Salinan per Nama',
    copiesAria: 'Jumlah label per nama',
    copiesCustomAria: 'Jumlah salinan custom per nama',
    copiesHint: (copies) => `1 nama → otomatis ${copies} label di kertas`,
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

    printSettingsHeading: 'Pengaturan Cetak',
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
    fontManual: 'Manual',
    manualFontAria: 'Ukuran font manual dalam point',

    themesHeading: 'Tema 3D Puffy',
    reshuffle: 'Acak Ulang',
    reshuffleTooltip: 'Acak ulang distribusi tema pada semua label',
    themeModeAria: 'Mode Tema',
    themeModeRandom: 'Acak Otomatis',
    themeModeSingle: 'Satu Tema',
    themePoolAria: 'Pilihan Koleksi Tema Acak',
    poolAll: 'Semua (20)',
    poolFeatured: 'Favorit (8)',
    poolCustom: 'Custom',
    themeGridAria: 'Daftar tema nametag 3D puffy',
    useThemeTooltip: (name) => `Gunakan tema ${name}`,
    toggleThemeTooltip: (name) => `Klik untuk mengaktifkan/nonaktifkan ${name} dalam acakan`,
    themeNames: {
      trophy: 'Piala Juara',
      'piggy-bank': 'Celengan Pink',
      'grad-cap': 'Topi Wisuda',
      microscope: 'Mikroskop',
      gamepad: 'Gamepad Ungu',
      compass: 'Kompas Biru',
      sprout: 'Tunas Hijau',
      bell: 'Lonceng Emas',
      padlock: 'Gembok Coral',
      dice: 'Dadu Merah',
      megaphone: 'Megafon Ungu',
      'coffee-mug': 'Cangkir Biru',
      headphones: 'Headphone',
      dumbbell: 'Barbel Berry',
      'house-key': 'Kunci Emas',
      battery: 'Baterai Hijau',
      toggle: 'Saklar Tosca',
      'studio-mic': 'Mikrofon',
      wallet: 'Dompet Karamel',
      'delivery-box': 'Kotak Paket',
      'classic-minimal': 'Klasik Minimalis',
    },

    previewSectionAria: 'Pratinjau Cetak',
    labelShort: 'Label',
    gridWord: 'Grid',
    perPageUnit: 'hal',
    copiesPill: (copies) => `${copies}×/nama`,
    showGuides: 'Garis bantu',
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

    emptyTitle: 'Belum ada nama dimasukkan',
    emptyDesc:
      'Ketik atau tempel (paste) daftar nama dari Excel / Google Sheets. Setiap 1 nama otomatis menghasilkan 2 label di kertas dan bisa disesuaikan.',
    emptyCta: 'Coba Contoh 12 Nama',
    invalidLayoutTitle: 'Layout tidak dapat ditampilkan',
    invalidLayoutDesc:
      'Periksa kembali pengaturan margin, ukuran label, atau ukuran kertas pada panel pengaturan agar minimal 1 label muat di halaman.',
    printTipPrefix: 'Tips cetak presisi: Saat mencetak file PDF, pastikan skala print diatur ke',
    printTipScale: '100% / Actual Size',
    printTipMiddle: 'agar dimensi fisik label tetap tepat',
    printTipUnit: 'cm.',
  },

  en: {
    metaTitle: 'NameTag Generator — Print-Ready 5 × 3.5 cm Name Labels',
    brandSubtitle:
      'Create & print bulk 5 × 3.5 cm precision name labels — 3D puffy icons, PDF & DOCX in browser',
    langSwitcherAria: 'Select interface language',
    downloadPdf: 'Download PDF',
    generatingPdf: 'Generating PDF...',
    downloadDocx: 'Download DOCX',
    generatingDocx: 'Generating DOCX...',
    tooltipEnterNamesFirst: 'Enter a list of names first',
    tooltipDownloadPdf: 'Download print-ready precision PDF document',
    tooltipDownloadDocx: 'Download editable Microsoft Word (.docx) document',

    mobileNavInput: 'Input & Settings',
    mobileNavPreview: (totalLabels) => (totalLabels > 0 ? `Preview (${totalLabels})` : 'Preview'),

    nameListHeading: 'Name List',
    fillSample: 'Fill Sample',
    fillSampleTooltip: 'Fill with sample names',
    clear: 'Clear',
    clearTooltip: 'Clear all names',
    textareaPlaceholder:
      'Enter one name per line...\n\nExample:\nEmma Johnson\nLiam Carter\nSophia Martinez\nNoah Williams\n\nSupports direct copy-paste from Excel or Google Sheets.',
    textareaAria: 'Name list, one per line',
    inputHelper: 'One line = one name. Blank lines & extra spaces are cleaned automatically.',
    copiesLabel: 'Copies per Name',
    copiesAria: 'Labels generated per name',
    copiesCustomAria: 'Custom copies per name',
    copiesHint: (copies) => `1 name → auto ${copies} label${copies === 1 ? '' : 's'} on sheet`,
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

    printSettingsHeading: 'Print Settings',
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
    fontManual: 'Manual',
    manualFontAria: 'Manual font size in points',

    themesHeading: '3D Puffy Themes',
    reshuffle: 'Reshuffle',
    reshuffleTooltip: 'Reshuffle theme distribution across all labels',
    themeModeAria: 'Theme Mode',
    themeModeRandom: 'Auto Random',
    themeModeSingle: 'Single Theme',
    themePoolAria: 'Random Theme Pool Selection',
    poolAll: 'All (20)',
    poolFeatured: 'Favorites (8)',
    poolCustom: 'Custom',
    themeGridAria: '3D puffy nametag theme list',
    useThemeTooltip: (name) => `Use theme ${name}`,
    toggleThemeTooltip: (name) => `Click to include or exclude ${name} in shuffle`,
    themeNames: {
      trophy: 'Gold Trophy',
      'piggy-bank': 'Pink Piggy',
      'grad-cap': 'Grad Cap',
      microscope: 'Microscope',
      gamepad: 'Gamepad',
      compass: 'Compass',
      sprout: 'Plant Sprout',
      bell: 'Golden Bell',
      padlock: 'Coral Padlock',
      dice: 'Red Dice',
      megaphone: 'Megaphone',
      'coffee-mug': 'Coffee Mug',
      headphones: 'Headphones',
      dumbbell: 'Berry Dumbbell',
      'house-key': 'House Key',
      battery: 'Green Battery',
      toggle: 'Teal Toggle',
      'studio-mic': 'Studio Mic',
      wallet: 'Warm Wallet',
      'delivery-box': 'Delivery Box',
      'classic-minimal': 'Classic Minimal',
    },

    previewSectionAria: 'Print Preview',
    labelShort: 'Label',
    gridWord: 'Grid',
    perPageUnit: 'page',
    copiesPill: (copies) => `${copies}×/name`,
    showGuides: 'Print guides',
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

    emptyTitle: 'No names entered yet',
    emptyDesc:
      'Type or paste names from Excel or Google Sheets. Each entered name automatically generates 2 labels on the sheet and can be customized anytime.',
    emptyCta: 'Try 12 Sample Names',
    invalidLayoutTitle: 'Unable to display layout',
    invalidLayoutDesc:
      'Check your margins, label dimensions, or paper size in Print Settings so at least 1 label fits per page.',
    printTipPrefix: 'Print accuracy tip: When printing the PDF, set print scale to',
    printTipScale: '100% / Actual Size',
    printTipMiddle: 'so each label remains exactly',
    printTipUnit: 'cm.',
  },

  'zh-CN': {
    metaTitle: 'NameTag Generator — 5 × 3.5 厘米精准姓名贴生成器',
    brandSubtitle: '批量制作并打印精准 5 × 3.5 厘米姓名贴 — 3D 软陶图标，浏览器导出 PDF 和 DOCX',
    langSwitcherAria: '选择界面语言',
    downloadPdf: '下载 PDF',
    generatingPdf: '正在生成 PDF...',
    downloadDocx: '下载 DOCX',
    generatingDocx: '正在生成 DOCX...',
    tooltipEnterNamesFirst: '请先输入姓名列表',
    tooltipDownloadPdf: '下载精准可打印的 PDF 文档',
    tooltipDownloadDocx: '下载可编辑的 Microsoft Word (.docx) 文档',

    mobileNavInput: '输入与设置',
    mobileNavPreview: (totalLabels) => (totalLabels > 0 ? `预览 (${totalLabels})` : '预览'),

    nameListHeading: '姓名列表',
    fillSample: '填充示例',
    fillSampleTooltip: '填入示例姓名列表',
    clear: '清空',
    clearTooltip: '清空所有姓名',
    textareaPlaceholder:
      '每行输入一个姓名...\n\n示例：\n陈小明\n林思涵\n王子轩\n张雨桐\n\n支持直接从 Excel 或 Google Sheets 复制粘贴。',
    textareaAria: '姓名列表，每行一个姓名',
    inputHelper: '每行输入一个姓名。空行和多余空格将自动清理。',
    copiesLabel: '每人标签份数',
    copiesAria: '每个姓名生成的标签份数',
    copiesCustomAria: '自定义每人份数',
    copiesHint: (copies) => `输入 1 个姓名 → 纸张自动生成 ${copies} 个标签`,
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

    printSettingsHeading: '打印设置',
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
    fontManual: '手动设置',
    manualFontAria: '手动设置字号（磅）',

    themesHeading: '3D 软陶主题',
    reshuffle: '重新随机',
    reshuffleTooltip: '重新随机分配所有标签的 3D 图标主题',
    themeModeAria: '主题模式',
    themeModeRandom: '自动随机',
    themeModeSingle: '单一主题',
    themePoolAria: '随机主题池选择',
    poolAll: '全部 (20)',
    poolFeatured: '精选 (8)',
    poolCustom: '自定义',
    themeGridAria: '3D 软陶姓名贴主题列表',
    useThemeTooltip: (name) => `使用「${name}」主题`,
    toggleThemeTooltip: (name) => `点击启用或停用「${name}」参与随机分配`,
    themeNames: {
      trophy: '金色奖杯',
      'piggy-bank': '粉色小猪',
      'grad-cap': '学士帽',
      microscope: '显微镜',
      gamepad: '游戏手柄',
      compass: '指南针',
      sprout: '绿色嫩芽',
      bell: '金色铃铛',
      padlock: '珊瑚挂锁',
      dice: '红色骰子',
      megaphone: '紫色喇叭',
      'coffee-mug': '天蓝水杯',
      headphones: '头戴耳机',
      dumbbell: '莓果哑铃',
      'house-key': '金色钥匙',
      battery: '能量电池',
      toggle: '青色开关',
      'studio-mic': '播客话筒',
      wallet: '焦糖钱包',
      'delivery-box': '快递纸箱',
      'classic-minimal': '经典极简',
    },

    previewSectionAria: '打印预览',
    labelShort: '标签',
    gridWord: '网格',
    perPageUnit: '页',
    copiesPill: (copies) => `每人 ${copies} 份`,
    showGuides: '辅助参考线',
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

    emptyTitle: '尚未输入姓名',
    emptyDesc:
      '输入或粘贴来自 Excel / Google Sheets 的姓名列表。输入 1 个姓名默认自动生成 2 个标签，随时可自由调整份数。',
    emptyCta: '试用 12 个示例姓名',
    invalidLayoutTitle: '无法显示排版',
    invalidLayoutDesc: '请检查打印设置中的页边距、标签尺寸或纸张设置，确保每页至少能容纳 1 个标签。',
    printTipPrefix: '精准打印提示：打印 PDF 文件时，请将打印缩放设为',
    printTipScale: '100% / 实际大小',
    printTipMiddle: '，以确保每个标签的物理尺寸精确为',
    printTipUnit: '厘米。',
  },
};
