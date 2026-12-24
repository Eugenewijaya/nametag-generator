import { assignThemes, COLORFUL_THEMES, getThemeById } from '../themes/nametagThemes';
import type {
  DocumentLayout,
  GridMetrics,
  Orientation,
  PageLayout,
  PaperDimensionsMm,
  PaperSize,
  PlacedLabel,
  PrintConfig,
  ValidationIssue,
} from '../types/nametag';
import { fitNameToLabel, MM_TO_PT } from './fontSizing';

export const PAPER_SIZES_MM: Record<PaperSize, PaperDimensionsMm> = {
  A4: { widthMm: 210, heightMm: 297 },
  A5: { widthMm: 148, heightMm: 210 },
};

export const MIN_COPIES_PER_NAME = 1;
export const MAX_COPIES_PER_NAME = 50;

export const DEFAULT_PRINT_CONFIG: PrintConfig = {
  paperSize: 'A4',
  orientation: 'portrait',
  copiesPerName: 2,
  labelWidthCm: 5,
  labelHeightCm: 3.5,
  marginMm: 5,
  horizontalGapMm: 0,
  verticalGapMm: 0,
  fontSizeMode: 'auto',
  manualFontSizePt: 13,
  includeCutLines: true,
  themeMode: 'random',
  themePool: 'all',
  customThemeIds: COLORFUL_THEMES.map((t) => t.id),
  selectedThemeId: 'backpack',
  themeOverrides: {},
  shuffleSeed: 4201,
};

export function clampCopiesPerName(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_PRINT_CONFIG.copiesPerName;
  return Math.max(MIN_COPIES_PER_NAME, Math.min(MAX_COPIES_PER_NAME, Math.floor(value)));
}

export function getPaperDimensionsMm(
  paperSize: PaperSize,
  orientation: Orientation
): PaperDimensionsMm {
  const base = PAPER_SIZES_MM[paperSize];
  if (orientation === 'landscape') {
    return { widthMm: base.heightMm, heightMm: base.widthMm };
  }
  return { widthMm: base.widthMm, heightMm: base.heightMm };
}

/**
 * Parses bulk name input (supports paste from Excel / Google Sheets).
 * - One line = one name
 * - Removes empty/whitespace-only lines
 * - Trims leading/trailing whitespace and collapses internal tabs to single space
 * - Preserves input order and all Unicode characters
 */
export function parseNames(rawInput: string): string[] {
  if (!rawInput) return [];
  return rawInput
    .split(/\r?\n/)
    .map((line) => line.replace(/\t+/g, ' ').trim())
    .filter((line) => line.length > 0);
}

/**
 * Computes exact grid capacity & printable geometry in millimeters using the PRD formula:
 *   columns = floor((paperWidth - 2 * margin + horizontalGap) / (labelWidth + horizontalGap))
 *   rows    = floor((paperHeight - 2 * margin + verticalGap) / (labelHeight + verticalGap))
 */
export function calculateGridMetrics(config: PrintConfig): GridMetrics {
  const { widthMm: paperWidthMm, heightMm: paperHeightMm } = getPaperDimensionsMm(
    config.paperSize,
    config.orientation
  );

  const labelWidthMm = Number((config.labelWidthCm * 10).toFixed(4));
  const labelHeightMm = Number((config.labelHeightCm * 10).toFixed(4));
  const labelWidthPt = Number((labelWidthMm * MM_TO_PT).toFixed(2));
  const labelHeightPt = Number((labelHeightMm * MM_TO_PT).toFixed(2));

  const issues: ValidationIssue[] = [];

  if (
    !Number.isFinite(labelWidthMm) ||
    labelWidthMm < 15 ||
    !Number.isFinite(labelHeightMm) ||
    labelHeightMm < 12
  ) {
    issues.push({
      field: 'label',
      code: 'min_label_size',
      message: 'Ukuran label minimal 1,5 × 1,2 cm agar teks dapat terbaca.',
    });
  }

  if (!Number.isFinite(config.marginMm) || config.marginMm < 0) {
    issues.push({
      field: 'margin',
      code: 'negative_margin',
      message: 'Margin halaman tidak boleh bernilai negatif.',
    });
  }

  if (
    !Number.isFinite(config.horizontalGapMm) ||
    config.horizontalGapMm < 0 ||
    !Number.isFinite(config.verticalGapMm) ||
    config.verticalGapMm < 0
  ) {
    issues.push({
      field: 'gap',
      code: 'negative_gap',
      message: 'Jarak antarlabel tidak boleh bernilai negatif.',
    });
  }

  const printableWidthMm = paperWidthMm - 2 * config.marginMm;
  const printableHeightMm = paperHeightMm - 2 * config.marginMm;

  if (printableWidthMm <= 0 || printableHeightMm <= 0) {
    issues.push({
      field: 'margin',
      code: 'margin_too_large',
      message: `Margin terlalu besar untuk kertas ${config.paperSize} (${paperWidthMm} × ${paperHeightMm} mm).`,
    });
  }

  let columns = 0;
  let rows = 0;

  if (
    printableWidthMm > 0 &&
    printableHeightMm > 0 &&
    labelWidthMm > 0 &&
    labelHeightMm > 0 &&
    config.horizontalGapMm >= 0 &&
    config.verticalGapMm >= 0
  ) {
    // Small epsilon (1e-6) guards against IEEE-754 rounding like 199.9999999999 / 50 = 3
    columns = Math.floor(
      (printableWidthMm + config.horizontalGapMm + 1e-6) / (labelWidthMm + config.horizontalGapMm)
    );
    rows = Math.floor(
      (printableHeightMm + config.verticalGapMm + 1e-6) / (labelHeightMm + config.verticalGapMm)
    );
  }

  if (issues.length === 0 && (columns < 1 || rows < 1)) {
    issues.push({
      field: 'layout',
      code: 'label_does_not_fit',
      message: `Label ukuran ${config.labelWidthCm} × ${config.labelHeightCm} cm tidak muat di area cetak kertas ${config.paperSize} ${config.orientation === 'portrait' ? 'Portrait' : 'Landscape'}. Kurangi margin atau sesuaikan ukuran.`,
    });
  }

  const capacityPerPage = Math.max(0, columns * rows);
  const gridWidthMm =
    columns > 0 ? columns * labelWidthMm + (columns - 1) * config.horizontalGapMm : 0;
  const gridHeightMm =
    rows > 0 ? rows * labelHeightMm + (rows - 1) * config.verticalGapMm : 0;

  // Center the grid within the page; mathematically guaranteed >= marginMm because grid <= printable
  const offsetXMm = columns > 0 ? (paperWidthMm - gridWidthMm) / 2 : config.marginMm;
  const offsetYMm = rows > 0 ? (paperHeightMm - gridHeightMm) / 2 : config.marginMm;

  return {
    paperWidthMm,
    paperHeightMm,
    labelWidthMm,
    labelHeightMm,
    labelWidthPt,
    labelHeightPt,
    printableWidthMm: Math.max(0, printableWidthMm),
    printableHeightMm: Math.max(0, printableHeightMm),
    columns,
    rows,
    capacityPerPage,
    gridWidthMm,
    gridHeightMm,
    offsetXMm,
    offsetYMm,
    isValid: issues.length === 0 && capacityPerPage > 0,
    issues,
  };
}

/**
 * Generates full multi-page document layout with exact mm positions, copies-per-name expansion
 * (default 2× so 1 input name automatically outputs 2 labels side-by-side), randomized/chosen
 * 3D puffy themes, and automatic font sizing per label.
 */
export function buildDocumentLayout(names: string[], config: PrintConfig): DocumentLayout {
  const metrics = calculateGridMetrics(config);
  const copiesPerName = clampCopiesPerName(config.copiesPerName);

  // Expand each entered name into `copiesPerName` adjacent labels (e.g. ["Andi", "Andi", ...])
  const expandedNames: string[] = [];
  for (const name of names) {
    for (let copy = 0; copy < copiesPerName; copy++) {
      expandedNames.push(name);
    }
  }

  const totalLabels = expandedNames.length;

  if (!metrics.isValid || totalLabels === 0) {
    return {
      metrics,
      names,
      copiesPerName,
      totalLabels,
      totalPages: 0,
      pages: [],
      overflowCount: 0,
      overflowNames: [],
    };
  }

  const assignedThemes = assignThemes(totalLabels, config, metrics.columns);
  const totalPages = Math.ceil(totalLabels / metrics.capacityPerPage);
  const pages: PageLayout[] = [];
  const overflowSet = new Set<string>();
  const overflowNames: string[] = [];

  for (let p = 0; p < totalPages; p++) {
    const startIdx = p * metrics.capacityPerPage;
    const endIdx = Math.min(startIdx + metrics.capacityPerPage, totalLabels);
    const labels: PlacedLabel[] = [];

    for (let i = startIdx; i < endIdx; i++) {
      const localIndex = i - startIdx;
      const row = Math.floor(localIndex / metrics.columns);
      const col = localIndex % metrics.columns;
      const overrideId = config.themeOverrides?.[i];
      const theme = overrideId ? getThemeById(overrideId) : assignedThemes[i];
      const labelName = expandedNames[i];

      const xMm = metrics.offsetXMm + col * (metrics.labelWidthMm + config.horizontalGapMm);
      const yMm = metrics.offsetYMm + row * (metrics.labelHeightMm + config.verticalGapMm);

      const fittedText = fitNameToLabel(labelName, {
        labelWidthMm: metrics.labelWidthMm,
        labelHeightMm: metrics.labelHeightMm,
        hasIcon: theme.hasIcon,
        fontSizeMode: config.fontSizeMode,
        manualFontSizePt: config.manualFontSizePt,
      });

      if (fittedText.overflowWarning && !overflowSet.has(labelName)) {
        overflowSet.add(labelName);
        overflowNames.push(labelName);
      }

      labels.push({
        index: i,
        name: labelName,
        theme,
        isThemeOverridden: Boolean(overrideId),
        row,
        col,
        xMm,
        yMm,
        widthMm: metrics.labelWidthMm,
        heightMm: metrics.labelHeightMm,
        fittedText,
      });
    }

    pages.push({
      pageNumber: p + 1,
      labels,
    });
  }

  return {
    metrics,
    names,
    copiesPerName,
    totalLabels,
    totalPages,
    pages,
    overflowCount: overflowNames.length,
    overflowNames,
  };
}
