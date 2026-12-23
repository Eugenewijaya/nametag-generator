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

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? '';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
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
 * Rasterizes a theme's vector SVG icon into a crisp high-DPI transparent PNG (256x256).
 * Cached per theme ID for fast export of hundreds of labels.
 */
export async function renderThemeIconPng(
  theme: NametagTheme,
  sizePx = 256
): Promise<RenderedIconAsset | null> {
  if (!theme.hasIcon || !theme.iconSvg) return null;

  const cacheKey = `${theme.id}:${sizePx}`;
  const existing = iconAssetCache.get(cacheKey);
  if (existing) return existing;

  if (typeof document === 'undefined' || typeof Image === 'undefined') {
    return null;
  }

  return new Promise<RenderedIconAsset | null>((resolve) => {
    const svgBlob = new Blob([theme.iconSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = sizePx;
        canvas.height = sizePx;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(url);
          resolve(null);
          return;
        }
        ctx.clearRect(0, 0, sizePx, sizePx);
        ctx.drawImage(img, 0, 0, sizePx, sizePx);
        const dataUrl = canvas.toDataURL('image/png');
        const asset: RenderedIconAsset = {
          dataUrl,
          bytes: dataUrlToUint8Array(dataUrl),
          widthPx: sizePx,
          heightPx: sizePx,
        };
        iconAssetCache.set(cacheKey, asset);
        URL.revokeObjectURL(url);
        resolve(asset);
      } catch {
        URL.revokeObjectURL(url);
        resolve(null);
      }
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };

    img.src = url;
  });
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
 * Renders multi-line Unicode text cleanly at 600 DPI onto a transparent PNG canvas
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
