import type { NametagTheme } from '../types/nametag';

export interface RenderedIconAsset {
  dataUrl: string;
  bytes: Uint8Array;
  widthPx: number;
  heightPx: number;
}

let cachedFontBase64: string | null = null;
const iconAssetCache = new Map<string, RenderedIconAsset>();

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

/**
 * Loads bundled FredokaOne-Regular.ttf from /fonts/ as base64 for jsPDF embedding.
 */
export async function loadFredokaFontBase64(): Promise<string | null> {
  if (cachedFontBase64) return cachedFontBase64;
  if (typeof fetch === 'undefined') return null;

  try {
    const response = await fetch('/fonts/FredokaOne-Regular.ttf');
    if (!response.ok) return null;
    const buffer = await response.arrayBuffer();
    cachedFontBase64 = arrayBufferToBase64(buffer);
    return cachedFontBase64;
  } catch {
    return null;
  }
}

/**
 * Loads a theme's 3D puffy PNG icon asset (from /icons/puffy/*.png) into cached bytes + dataUrl
 * for crisp embedding into both jsPDF and Microsoft Word DOCX exports.
 */
export async function renderThemeIconPng(
  theme: NametagTheme,
  sizePx = 256
): Promise<RenderedIconAsset | null> {
  if (!theme.hasIcon || !theme.iconUrl) return null;

  const existing = iconAssetCache.get(theme.iconUrl);
  if (existing) return existing;

  if (typeof fetch === 'undefined') {
    return null;
  }

  try {
    const response = await fetch(theme.iconUrl);
    if (!response.ok) return null;
    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const base64 = arrayBufferToBase64(buffer);
    const asset: RenderedIconAsset = {
      dataUrl: `data:image/png;base64,${base64}`,
      bytes,
      widthPx: sizePx,
      heightPx: sizePx,
    };
    iconAssetCache.set(theme.iconUrl, asset);
    return asset;
  } catch {
    return null;
  }
}

/**
 * Returns true if the string contains characters outside Fredoka One's Basic Latin + Latin-1 range
 * (e.g., Arabic, CJK, Korean, Thai, Cyrillic, Emoji), so PDF export can render it via high-DPI canvas.
 */
export function needsUnicodeCanvasFallback(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    // Allow printable ASCII and standard Latin-1 Supplement accented letters
    if (code > 0x00ff) {
      return true;
    }
  }
  return false;
}

/**
 * Renders multi-line Unicode text cleanly at 400 DPI onto a transparent PNG canvas
 * for lossless insertion into jsPDF when a name uses non-Latin scripts or emoji.
 */
export function renderUnicodeTextBlockPng(
  lines: string[],
  fontSizePt: number,
  boxWidthMm: number,
  boxHeightMm: number,
  colorHex: string
): { dataUrl: string; widthMm: number; heightMm: number } | null {
  if (typeof document === 'undefined') return null;

  const dpi = 400;
  const pxPerMm = dpi / 25.4;
  const pxPerPt = dpi / 72;

  const canvasW = Math.max(32, Math.ceil(boxWidthMm * pxPerMm));
  const canvasH = Math.max(24, Math.ceil(boxHeightMm * pxPerMm));

  const canvas = document.createElement('canvas');
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvasW, canvasH);
  const fontPx = fontSizePt * pxPerPt;
  ctx.font = `700 ${fontPx}px "Fredoka One", "Fredoka", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", "Noto Sans", system-ui, sans-serif`;
  ctx.fillStyle = colorHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lineH = fontPx * 1.16;
  const totalH = lines.length * lineH;
  const startY = (canvasH - totalH) / 2 + lineH / 2;

  lines.forEach((line, idx) => {
    ctx.fillText(line, canvasW / 2, startY + idx * lineH, canvasW * 0.98);
  });

  return {
    dataUrl: canvas.toDataURL('image/png'),
    widthMm: boxWidthMm,
    heightMm: boxHeightMm,
  };
}

export function triggerFileDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
