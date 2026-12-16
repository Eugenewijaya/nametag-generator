import { describe, expect, it } from 'vitest';
import { fitNameToLabel, MM_TO_PT } from '../engine/fontSizing';
import {
  buildDocumentLayout,
  calculateGridMetrics,
  DEFAULT_PRINT_CONFIG,
  parseNames,
} from '../engine/layout';
import { generateDocxBlob } from '../exporters/docxExporter';
import { generatePdfBlob } from '../exporters/pdfExporter';
import { SUPPORTED_LOCALES, TRANSLATIONS } from '../i18n/translations';
import {
  assignThemes,
  COLORFUL_THEMES,
  NAMETAG_THEMES,
  TEMPLATE_THEMES,
} from '../themes/nametagThemes';
import type { PrintConfig } from '../types/nametag';

describe('Name Input Management', () => {
  it('parses bulk names, trims whitespace, ignores blank lines, and preserves order & Unicode', () => {
    const raw = `
      Andi Pratama

      Budi Santoso\t
      \r\n
      Citra Maharani
      José María García
      さくら 太郎
      محمد علي
    `;
    const parsed = parseNames(raw);
    expect(parsed).toEqual([
      'Andi Pratama',
      'Budi Santoso',
      'Citra Maharani',
      'José María García',
      'さくら 太郎',
      'محمد علي',
    ]);
  });

  it('returns empty array for empty or whitespace-only input', () => {
    expect(parseNames('')).toEqual([]);
    expect(parseNames('   \n\n  \t  ')).toEqual([]);
  });
});

describe('Physical Label Dimensions & Grid Calculation Engine', () => {
  it('preserves exact 5 × 3.5 cm (50 × 35 mm / 141.73 × 99.21 pt) default label dimensions', () => {
    const metrics = calculateGridMetrics(DEFAULT_PRINT_CONFIG);
    expect(metrics.isValid).toBe(true);
    expect(metrics.labelWidthMm).toBe(50);
    expect(metrics.labelHeightMm).toBe(35);
    expect(metrics.labelWidthPt).toBeCloseTo(141.73, 1);
    expect(metrics.labelHeightPt).toBeCloseTo(99.21, 1);
    expect(50 * MM_TO_PT).toBeCloseTo(141.73, 1);
    expect(35 * MM_TO_PT).toBeCloseTo(99.21, 1);
  });

  it('calculates A4 Portrait & Landscape capacities accurately', () => {
    // A4 Portrait: 210x297mm, margin 5mm => printable 200x287mm => floor(200/50)=4 cols, floor(287/35)=8 rows => 32
    const a4Portrait = calculateGridMetrics({
      ...DEFAULT_PRINT_CONFIG,
      paperSize: 'A4',
      orientation: 'portrait',
    });
    expect(a4Portrait.columns).toBe(4);
    expect(a4Portrait.rows).toBe(8);
    expect(a4Portrait.capacityPerPage).toBe(32);

    // A4 Landscape: 297x210mm, margin 5mm => printable 287x200mm => floor(287/50)=5 cols, floor(200/35)=5 rows => 25
    const a4Landscape = calculateGridMetrics({
      ...DEFAULT_PRINT_CONFIG,
      paperSize: 'A4',
      orientation: 'landscape',
    });
    expect(a4Landscape.columns).toBe(5);
    expect(a4Landscape.rows).toBe(5);
    expect(a4Landscape.capacityPerPage).toBe(25);
  });

  it('calculates A5 Portrait & Landscape capacities accurately', () => {
    // A5 Portrait: 148x210mm, margin 5mm => printable 138x200mm => floor(138/50)=2 cols, floor(200/35)=5 rows => 10
    const a5Portrait = calculateGridMetrics({
      ...DEFAULT_PRINT_CONFIG,
      paperSize: 'A5',
      orientation: 'portrait',
    });
    expect(a5Portrait.columns).toBe(2);
    expect(a5Portrait.rows).toBe(5);
    expect(a5Portrait.capacityPerPage).toBe(10);

    // A5 Landscape: 210x148mm, margin 5mm => printable 200x138mm => floor(200/50)=4 cols, floor(138/35)=3 rows => 12
    const a5Landscape = calculateGridMetrics({
      ...DEFAULT_PRINT_CONFIG,
      paperSize: 'A5',
      orientation: 'landscape',
    });
    expect(a5Landscape.columns).toBe(4);
    expect(a5Landscape.rows).toBe(3);
    expect(a5Landscape.capacityPerPage).toBe(12);
  });

  it('adjusts capacity for different margins and gaps without ever overflowing printable bounds', () => {
    const cfg: PrintConfig = {
      ...DEFAULT_PRINT_CONFIG,
      paperSize: 'A4',
      orientation: 'portrait',
      marginMm: 10,
      horizontalGapMm: 4,
      verticalGapMm: 3,
    };
    const m = calculateGridMetrics(cfg);
    // printable 190x277 => cols: floor((190+4)/(50+4))=3, rows: floor((277+3)/(35+3))=7 => 21
    expect(m.columns).toBe(3);
    expect(m.rows).toBe(7);
    expect(m.capacityPerPage).toBe(21);
    expect(m.offsetXMm).toBeGreaterThanOrEqual(cfg.marginMm - 1e-6);
    expect(m.offsetYMm).toBeGreaterThanOrEqual(cfg.marginMm - 1e-6);
    expect(m.offsetXMm + m.gridWidthMm).toBeLessThanOrEqual(m.paperWidthMm - cfg.marginMm + 1e-6);
    expect(m.offsetYMm + m.gridHeightMm).toBeLessThanOrEqual(m.paperHeightMm - cfg.marginMm + 1e-6);
  });

  it('flags validation error when margin is too large or label does not fit on paper', () => {
    const hugeMargin = calculateGridMetrics({ ...DEFAULT_PRINT_CONFIG, marginMm: 120 });
    expect(hugeMargin.isValid).toBe(false);
    expect(hugeMargin.issues.length).toBeGreaterThan(0);

    const hugeLabel = calculateGridMetrics({
      ...DEFAULT_PRINT_CONFIG,
      paperSize: 'A5',
      labelWidthCm: 20,
    });
    expect(hugeLabel.isValid).toBe(false);
    expect(hugeLabel.issues.length).toBeGreaterThan(0);
  });
});

describe('Pagination & Multi-Page Layout (1, 10, 100 names)', () => {
  it('handles 1 name, 10 names, and 100 names across multiple pages cleanly', () => {
    const one = buildDocumentLayout(['Andi'], DEFAULT_PRINT_CONFIG);
    expect(one.totalLabels).toBe(1);
    expect(one.totalPages).toBe(1);
    expect(one.pages[0].labels[0].widthMm).toBe(50);
    expect(one.pages[0].labels[0].heightMm).toBe(35);

    const ten = buildDocumentLayout(
      Array.from({ length: 10 }, (_, i) => `Siswa ${i + 1}`),
      DEFAULT_PRINT_CONFIG
    );
    expect(ten.totalPages).toBe(1);
    expect(ten.pages[0].labels.length).toBe(10);

    // 100 names on A4 Portrait (32/page) => ceil(100/32) = 4 pages (32, 32, 32, 4)
    const hundred = buildDocumentLayout(
      Array.from({ length: 100 }, (_, i) => `Peserta Nomor ${i + 1}`),
      DEFAULT_PRINT_CONFIG
    );
    expect(hundred.totalLabels).toBe(100);
    expect(hundred.totalPages).toBe(4);
    expect(hundred.pages.map((p) => p.labels.length)).toEqual([32, 32, 32, 4]);
    expect(hundred.pages[3].labels[3].name).toBe('Peserta Nomor 100');
  });
});

describe('Automatic Font Sizing', () => {
  it('uses larger font for short names and smaller/wrapped font for long names without truncation', () => {
    const shortFit = fitNameToLabel('Budi', {
      labelWidthMm: 50,
      labelHeightMm: 35,
      hasIcon: true,
      fontSizeMode: 'auto',
      manualFontSizePt: 13,
    });
    const longFit = fitNameToLabel('Muhammad Fathan Alfarizi Pratama', {
      labelWidthMm: 50,
      labelHeightMm: 35,
      hasIcon: true,
      fontSizeMode: 'auto',
      manualFontSizePt: 13,
    });

    expect(shortFit.fontSizePt).toBeGreaterThan(longFit.fontSizePt);
    expect(shortFit.overflowWarning).toBe(false);
    // Ensure zero characters were dropped during wrapping
    expect(longFit.lines.join(' ')).toBe('Muhammad Fathan Alfarizi Pratama');
  });

  it('sets overflowWarning for impossibly long unbroken text without truncating it', () => {
    const giantWord = 'SupercalifragilisticexpialidociousPneumonoultramicroscopicsilicovolcanoconiosis';
    const fit = fitNameToLabel(giantWord, {
      labelWidthMm: 50,
      labelHeightMm: 35,
      hasIcon: true,
      fontSizeMode: 'auto',
      manualFontSizePt: 13,
    });
    expect(fit.overflowWarning).toBe(true);
    expect(fit.lines.join('')).toBe(giantWord);
  });
});

describe('Multi-Theme Randomizer', () => {
  it('randomizes themes across labels, avoids adjacent duplicates, and stays deterministic per seed', () => {
    expect(COLORFUL_THEMES.length).toBeGreaterThanOrEqual(12);
    expect(TEMPLATE_THEMES.length).toBe(4);

    const runA = assignThemes(32, { ...DEFAULT_PRINT_CONFIG, shuffleSeed: 12345 }, 4);
    const runB = assignThemes(32, { ...DEFAULT_PRINT_CONFIG, shuffleSeed: 12345 }, 4);
    const runC = assignThemes(32, { ...DEFAULT_PRINT_CONFIG, shuffleSeed: 99999 }, 4);

    // Deterministic for same seed (so preview == PDF == DOCX)
    expect(runA.map((t) => t.id)).toEqual(runB.map((t) => t.id));
    // Different seeds yield different random orders
    expect(runA.map((t) => t.id)).not.toEqual(runC.map((t) => t.id));

    // Uses multiple distinct themes
    const uniqueIds = new Set(runA.map((t) => t.id));
    expect(uniqueIds.size).toBe(COLORFUL_THEMES.length);

    // No horizontal adjacent duplicates
    for (let i = 1; i < runA.length; i++) {
      if (i % 4 !== 0) {
        expect(runA[i].id).not.toBe(runA[i - 1].id);
      }
    }
  });
});

describe('PDF & DOCX Document Generation', () => {
  it('generates a valid multi-page PDF binary for A4 Portrait and A5 Landscape', async () => {
    const names = Array.from({ length: 40 }, (_, i) =>
      i === 0 ? 'Andi Pratama' : i === 1 ? 'José María' : `Anak Hebat ${i + 1}`
    );

    const a4Layout = buildDocumentLayout(names, DEFAULT_PRINT_CONFIG);
    const { blob: pdfBlob, filename } = await generatePdfBlob(a4Layout, DEFAULT_PRINT_CONFIG);
    expect(filename).toBe('nametag-a4-portrait-40label.pdf');
    expect(pdfBlob.size).toBeGreaterThan(1500);

    const header = new TextDecoder().decode(new Uint8Array(await pdfBlob.arrayBuffer()).slice(0, 8));
    expect(header.startsWith('%PDF-')).toBe(true);

    const a5LandscapeCfg: PrintConfig = {
      ...DEFAULT_PRINT_CONFIG,
      paperSize: 'A5',
      orientation: 'landscape',
    };
    const a5Layout = buildDocumentLayout(names.slice(0, 15), a5LandscapeCfg);
    expect(a5Layout.totalPages).toBe(2);
    const { blob: a5Pdf } = await generatePdfBlob(a5Layout, a5LandscapeCfg);
    expect(a5Pdf.size).toBeGreaterThan(1000);
  });

  it('generates a valid multi-page DOCX (OOXML ZIP) for A4 Portrait and A5 Landscape', async () => {
    const names = [
      'Andi Pratama',
      'Budi Santoso',
      'Citra Maharani',
      'Dewi Anggraini',
      'さくら 太郎',
    ];
    const layout = buildDocumentLayout(names, DEFAULT_PRINT_CONFIG);
    const { blob: docxBlob, filename } = await generateDocxBlob(layout, DEFAULT_PRINT_CONFIG);

    expect(filename).toBe('nametag-a4-portrait-5label.docx');
    expect(docxBlob.size).toBeGreaterThan(2000);

    // Valid OOXML .docx starts with PK\x03\x04 zip magic bytes
    const magic = new Uint8Array(await docxBlob.arrayBuffer()).slice(0, 4);
    expect(Array.from(magic)).toEqual([0x50, 0x4b, 0x03, 0x04]);

    // Multi-page DOCX test with gaps
    const a5GapCfg: PrintConfig = {
      ...DEFAULT_PRINT_CONFIG,
      paperSize: 'A5',
      orientation: 'landscape',
      horizontalGapMm: 2,
      verticalGapMm: 2,
    };
    const multiNames = Array.from({ length: 20 }, (_, i) => `Murid ${i + 1}`);
    const multiLayout = buildDocumentLayout(multiNames, a5GapCfg);
    expect(multiLayout.totalPages).toBeGreaterThan(1);
    const { blob: multiDocx } = await generateDocxBlob(multiLayout, a5GapCfg);
    expect(multiDocx.size).toBeGreaterThan(2500);
  });
});

describe('Multi-Language Support (ID, EN, Simplified Chinese)', () => {
  it('provides complete translations and all 13 theme names for ID, EN, and zh-CN', () => {
    expect(SUPPORTED_LOCALES.map((l) => l.code)).toEqual(['id', 'en', 'zh-CN']);

    for (const localeMeta of SUPPORTED_LOCALES) {
      const dict = TRANSLATIONS[localeMeta.code];
      expect(dict.brandSubtitle.length).toBeGreaterThan(10);
      expect(dict.downloadPdf.length).toBeGreaterThan(3);
      expect(dict.downloadDocx.length).toBeGreaterThan(3);
      expect(dict.sampleNames.length).toBe(12);

      for (const theme of NAMETAG_THEMES) {
        expect(dict.themeNames[theme.id]).toBeTruthy();
      }
    }

    // Verify Simplified Chinese dictionary contains Chinese characters
    expect(/[\u4e00-\u9fff]/.test(TRANSLATIONS['zh-CN'].nameListHeading)).toBe(true);
    expect(/[\u4e00-\u9fff]/.test(TRANSLATIONS['zh-CN'].sampleNames[0])).toBe(true);
  });

  it('attaches structured validation codes so errors localize cleanly', () => {
    const hugeMargin = calculateGridMetrics({ ...DEFAULT_PRINT_CONFIG, marginMm: 120 });
    expect(hugeMargin.issues.some((i) => i.code === 'margin_too_large')).toBe(true);

    const tinyLabel = calculateGridMetrics({ ...DEFAULT_PRINT_CONFIG, labelWidthCm: 0.5 });
    expect(tinyLabel.issues.some((i) => i.code === 'min_label_size')).toBe(true);
  });
});

