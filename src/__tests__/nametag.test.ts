import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { fitNameToLabel, MM_TO_PT } from '../engine/fontSizing';
import {
  buildDocumentLayout,
  calculateGridMetrics,
  DEFAULT_PRINT_CONFIG,
  parseNames,
} from '../engine/layout';
import {
  cleanWhatsAppAndFormatNames,
  deduplicateNamesText,
  findDuplicateNames,
  parseCsvOrTextFile,
} from '../engine/nameTools';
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
    const a4Portrait = calculateGridMetrics({
      ...DEFAULT_PRINT_CONFIG,
      paperSize: 'A4',
      orientation: 'portrait',
    });
    expect(a4Portrait.columns).toBe(4);
    expect(a4Portrait.rows).toBe(8);
    expect(a4Portrait.capacityPerPage).toBe(32);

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
    const a5Portrait = calculateGridMetrics({
      ...DEFAULT_PRINT_CONFIG,
      paperSize: 'A5',
      orientation: 'portrait',
    });
    expect(a5Portrait.columns).toBe(2);
    expect(a5Portrait.rows).toBe(5);
    expect(a5Portrait.capacityPerPage).toBe(10);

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

describe('Copies Per Name (Auto 2x + Customizable) & Multi-Page Pagination', () => {
  it('defaults to 2 labels per entered name with distinct adjacent themes', () => {
    expect(DEFAULT_PRINT_CONFIG.copiesPerName).toBe(2);

    const oneNameAutoTwo = buildDocumentLayout(['Andi'], DEFAULT_PRINT_CONFIG);
    expect(oneNameAutoTwo.names).toEqual(['Andi']);
    expect(oneNameAutoTwo.copiesPerName).toBe(2);
    expect(oneNameAutoTwo.totalLabels).toBe(2);
    expect(oneNameAutoTwo.totalPages).toBe(1);
    expect(oneNameAutoTwo.pages[0].labels.map((l) => l.name)).toEqual(['Andi', 'Andi']);
    // Side-by-side copies receive distinct randomized 3D puffy themes
    expect(oneNameAutoTwo.pages[0].labels[0].theme.id).not.toBe(
      oneNameAutoTwo.pages[0].labels[1].theme.id
    );
    expect(oneNameAutoTwo.pages[0].labels[0].widthMm).toBe(50);
    expect(oneNameAutoTwo.pages[0].labels[0].heightMm).toBe(35);
  });

  it('supports customizable copiesPerName (1x, 3x, etc.) and 100 names across pages cleanly', () => {
    const cfg1x: PrintConfig = { ...DEFAULT_PRINT_CONFIG, copiesPerName: 1 };
    const ten1x = buildDocumentLayout(
      Array.from({ length: 10 }, (_, i) => `Siswa ${i + 1}`),
      cfg1x
    );
    expect(ten1x.totalLabels).toBe(10);
    expect(ten1x.totalPages).toBe(1);

    const cfg3x: PrintConfig = { ...DEFAULT_PRINT_CONFIG, copiesPerName: 3 };
    const twoNames3x = buildDocumentLayout(['Andi', 'Budi'], cfg3x);
    expect(twoNames3x.totalLabels).toBe(6);
    expect(twoNames3x.pages[0].labels.map((l) => l.name)).toEqual([
      'Andi',
      'Andi',
      'Andi',
      'Budi',
      'Budi',
      'Budi',
    ]);

    // 100 names × 1 copy on A4 Portrait (32/page) => 4 pages (32, 32, 32, 4)
    const hundred1x = buildDocumentLayout(
      Array.from({ length: 100 }, (_, i) => `Peserta Nomor ${i + 1}`),
      cfg1x
    );
    expect(hundred1x.totalLabels).toBe(100);
    expect(hundred1x.totalPages).toBe(4);
    expect(hundred1x.pages.map((p) => p.labels.length)).toEqual([32, 32, 32, 4]);
    expect(hundred1x.pages[3].labels[3].name).toBe('Peserta Nomor 100');

    // 100 names × 2 copies (default) => 200 labels => ceil(200/32) = 7 pages
    const hundred2x = buildDocumentLayout(
      Array.from({ length: 100 }, (_, i) => `Peserta Nomor ${i + 1}`),
      DEFAULT_PRINT_CONFIG
    );
    expect(hundred2x.totalLabels).toBe(200);
    expect(hundred2x.totalPages).toBe(7);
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

describe('Kawaii Kids Nametag Themes & 3D Puffy Web UI Icons', () => {
  it('keeps the original 12 kawaii kids nametag SVG themes (4 template + 8 kids) and ships 6 3D puffy web UI PNGs', () => {
    expect(COLORFUL_THEMES.length).toBe(12);
    expect(TEMPLATE_THEMES.length).toBe(4);

    for (const theme of COLORFUL_THEMES) {
      expect(theme.hasIcon).toBe(true);
      expect(theme.iconSvg.includes('<svg')).toBe(true);
    }

    const webPuffyIcons = [
      '03_trophy_win.png',
      '06_compass_navigate.png',
      '07_megaphone_announce.png',
      '08_toggle_switch.png',
      '11_dice_roll.png',
      '17_graduation_cap.png',
    ];
    const puffyDir = path.resolve(process.cwd(), 'public', 'icons', 'puffy');
    for (const file of webPuffyIcons) {
      const diskPath = path.join(puffyDir, file);
      expect(fs.existsSync(diskPath)).toBe(true);
      const header = fs.readFileSync(diskPath).subarray(0, 4);
      expect(Array.from(header)).toEqual([0x89, 0x50, 0x4e, 0x47]);
    }
  });

  it('randomizes kawaii kids themes across labels, avoids adjacent duplicates, and stays deterministic per seed', () => {
    const runA = assignThemes(32, { ...DEFAULT_PRINT_CONFIG, shuffleSeed: 12345 }, 4);
    const runB = assignThemes(32, { ...DEFAULT_PRINT_CONFIG, shuffleSeed: 12345 }, 4);
    const runC = assignThemes(32, { ...DEFAULT_PRINT_CONFIG, shuffleSeed: 99999 }, 4);

    expect(runA.map((t) => t.id)).toEqual(runB.map((t) => t.id));
    expect(runA.map((t) => t.id)).not.toEqual(runC.map((t) => t.id));

    const uniqueIds = new Set(runA.map((t) => t.id));
    expect(uniqueIds.size).toBe(COLORFUL_THEMES.length);

    for (let i = 1; i < runA.length; i++) {
      if (i % 4 !== 0) {
        expect(runA[i].id).not.toBe(runA[i - 1].id);
      }
    }
  });
});

describe('PDF & DOCX Document Generation', () => {
  it('generates a valid multi-page PDF binary for A4 Portrait and A5 Landscape', async () => {
    const names = Array.from({ length: 20 }, (_, i) =>
      i === 0 ? 'Andi Pratama' : i === 1 ? 'José María' : `Anak Hebat ${i + 1}`
    );

    // 20 names × 2 default copies = 40 labels across 2 A4 Portrait pages
    const a4Layout = buildDocumentLayout(names, DEFAULT_PRINT_CONFIG);
    expect(a4Layout.totalLabels).toBe(40);
    expect(a4Layout.totalPages).toBe(2);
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
    const a5Layout = buildDocumentLayout(names.slice(0, 8), a5LandscapeCfg);
    expect(a5Layout.totalLabels).toBe(16);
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
    expect(layout.totalLabels).toBe(10);
    const { blob: docxBlob, filename } = await generateDocxBlob(layout, DEFAULT_PRINT_CONFIG);

    expect(filename).toBe('nametag-a4-portrait-10label.docx');
    expect(docxBlob.size).toBeGreaterThan(2000);

    const magic = new Uint8Array(await docxBlob.arrayBuffer()).slice(0, 4);
    expect(Array.from(magic)).toEqual([0x50, 0x4b, 0x03, 0x04]);

    const a5GapCfg: PrintConfig = {
      ...DEFAULT_PRINT_CONFIG,
      paperSize: 'A5',
      orientation: 'landscape',
      horizontalGapMm: 2,
      verticalGapMm: 2,
    };
    const multiNames = Array.from({ length: 10 }, (_, i) => `Murid ${i + 1}`);
    const multiLayout = buildDocumentLayout(multiNames, a5GapCfg);
    expect(multiLayout.totalLabels).toBe(20);
    expect(multiLayout.totalPages).toBeGreaterThan(1);
    const { blob: multiDocx } = await generateDocxBlob(multiLayout, a5GapCfg);
    expect(multiDocx.size).toBeGreaterThan(2500);
  });
});

describe('Multi-Language Support (ID, EN, Simplified Chinese)', () => {
  it('provides complete translations and all 21 theme names for ID, EN, and zh-CN', () => {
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

describe('Smart Name Tools (WhatsApp Cleaner, Duplicates, CSV Import) & Per-Label Override', () => {
  it('strips WhatsApp numbering/bullets and applies smart Title Case without breaking mixed case or CJK', () => {
    const messy = `
      1. andi pratama
      2) BUDI SANTOSO
      - Citra McDonald
      • 陈小明
      [5] dewi   anggraini
    `;
    const res = cleanWhatsAppAndFormatNames(messy);
    expect(res.changed).toBe(true);
    expect(res.lineCount).toBe(5);
    expect(res.cleanedText.split('\n')).toEqual([
      'Andi Pratama',
      'Budi Santoso',
      'Citra McDonald',
      '陈小明',
      'Dewi Anggraini',
    ]);
  });

  it('detects and removes duplicate names case-insensitively while preserving order', () => {
    const raw = 'Andi\nBudi\nandi\nCitra\nBUDI';
    const dup = findDuplicateNames(parseNames(raw));
    expect(dup.extraCount).toBe(2);
    expect(dup.duplicateNames).toEqual(['andi', 'BUDI']);
    expect(deduplicateNamesText(raw)).toBe('Andi\nBudi\nCitra');
  });

  it('imports CSV rosters with No,Nama headers and semicolon delimiters cleanly', () => {
    const csv = 'No;Nama Lengkap;Kelas\n1;Andi Pratama;1A\n2;"Budi Santoso";1A\n3;Citra Maharani;1B';
    expect(parseCsvOrTextFile(csv)).toEqual(['Andi Pratama', 'Budi Santoso', 'Citra Maharani']);
  });

  it('applies per-label manual theme overrides without altering sibling labels', () => {
    const cfg: PrintConfig = {
      ...DEFAULT_PRINT_CONFIG,
      themeOverrides: { 1: 'happy-dino' },
    };
    const layout = buildDocumentLayout(['Andi'], cfg);
    expect(layout.totalLabels).toBe(2);
    expect(layout.pages[0].labels[0].isThemeOverridden).toBe(false);
    expect(layout.pages[0].labels[1].isThemeOverridden).toBe(true);
    expect(layout.pages[0].labels[1].theme.id).toBe('happy-dino');
  });
});

