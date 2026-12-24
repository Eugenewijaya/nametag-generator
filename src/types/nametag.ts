export type PaperSize = 'A4' | 'A5';

export type Orientation = 'portrait' | 'landscape';

export type FontSizeMode = 'auto' | 'manual';

export type ThemeMode = 'random' | 'single';

export type ThemePoolPreset = 'all' | 'template' | 'custom';

export interface PrintConfig {
  paperSize: PaperSize;
  orientation: Orientation;
  /** Number of printed labels generated per input name (default: 2) */
  copiesPerName: number;
  /** Label physical width in cm (default: 5 cm = 50 mm) */
  labelWidthCm: number;
  /** Label physical height in cm (default: 3.5 cm = 35 mm) */
  labelHeightCm: number;
  /** Page margin in mm (default: 5 mm) */
  marginMm: number;
  /** Horizontal gap between labels in mm (default: 0 mm) */
  horizontalGapMm: number;
  /** Vertical gap between labels in mm (default: 0 mm) */
  verticalGapMm: number;
  /** Auto-fit font size or fixed manual size */
  fontSizeMode: FontSizeMode;
  /** Manual font size in pt (used when fontSizeMode === 'manual') */
  manualFontSizePt: number;
  /** Include hairline outer cut guides in exported PDF for easier scissor/cutter trimming */
  includeCutLines: boolean;
  /** Randomize themes across labels or use one specific theme */
  themeMode: ThemeMode;
  /** Which pool of themes to draw from in random mode */
  themePool: ThemePoolPreset;
  /** Enabled theme IDs when themePool === 'custom' */
  customThemeIds: string[];
  /** Selected theme ID when themeMode === 'single' */
  selectedThemeId: string;
  /** Optional per-label manual theme overrides keyed by 0-based label index */
  themeOverrides: Record<number, string>;
  /** Seed for deterministic random theme assignment across preview/PDF/DOCX */
  shuffleSeed: number;
}

export interface NametagTheme {
  id: string;
  name: string;
  category: 'template' | 'kids' | 'minimal';
  frameColor: string;
  innerBg: string;
  innerBorderColor: string;
  dashColor: string;
  textColor: string;
  hasIcon: boolean;
  /** Crisp self-contained kawaii SVG markup (viewBox="0 0 80 80") */
  iconSvg: string;
}

export interface PaperDimensionsMm {
  widthMm: number;
  heightMm: number;
}

export type ValidationIssueCode =
  | 'min_label_size'
  | 'negative_margin'
  | 'negative_gap'
  | 'margin_too_large'
  | 'label_does_not_fit';

export interface ValidationIssue {
  field: 'margin' | 'label' | 'gap' | 'layout';
  code?: ValidationIssueCode;
  message: string;
}

export interface GridMetrics {
  paperWidthMm: number;
  paperHeightMm: number;
  labelWidthMm: number;
  labelHeightMm: number;
  labelWidthPt: number;
  labelHeightPt: number;
  printableWidthMm: number;
  printableHeightMm: number;
  columns: number;
  rows: number;
  capacityPerPage: number;
  gridWidthMm: number;
  gridHeightMm: number;
  offsetXMm: number;
  offsetYMm: number;
  isValid: boolean;
  issues: ValidationIssue[];
}

export interface FittedTextResult {
  lines: string[];
  fontSizePt: number;
  overflowWarning: boolean;
  estimatedWidthMm: number;
}

export interface PlacedLabel {
  index: number;
  name: string;
  theme: NametagTheme;
  isThemeOverridden: boolean;
  row: number;
  col: number;
  xMm: number;
  yMm: number;
  widthMm: number;
  heightMm: number;
  fittedText: FittedTextResult;
}

export interface PageLayout {
  pageNumber: number;
  labels: PlacedLabel[];
}

export interface DocumentLayout {
  metrics: GridMetrics;
  names: string[];
  copiesPerName: number;
  totalLabels: number;
  totalPages: number;
  pages: PageLayout[];
  overflowCount: number;
  overflowNames: string[];
}
