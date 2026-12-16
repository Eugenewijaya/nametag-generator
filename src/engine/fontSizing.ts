import type { FittedTextResult, FontSizeMode } from '../types/nametag';

export const MM_TO_PT = 72 / 25.4; // 2.8346456693 pt per mm
export const PT_TO_MM = 25.4 / 72; // 0.3527777778 mm per pt
export const MM_TO_PX = 96 / 25.4; // 3.7795275591 px per mm
export const PT_TO_PX = 96 / 72; // 1.3333333333 px per pt

export interface FontSizingOptions {
  labelWidthMm: number;
  labelHeightMm: number;
  hasIcon: boolean;
  fontSizeMode: FontSizeMode;
  manualFontSizePt: number;
  minFontPt?: number;
  maxFontPt?: number;
  singleLineMinPt?: number;
}

/** Shared geometry constants so Preview, PDF, and DOCX stay 100% aligned */
export interface LabelGeometryMm {
  outerRadiusMm: number;
  insetXMm: number;
  insetYMm: number;
  innerXMm: number;
  innerYMm: number;
  innerWidthMm: number;
  innerHeightMm: number;
  innerRadiusMm: number;
  innerBorderWidthMm: number;
  iconBoxXMm: number;
  iconBoxYMm: number;
  iconSizeMm: number;
  textZoneXMm: number;
  textZoneWidthMm: number;
  textZoneTopMm: number;
  textZoneHeightMm: number;
  dashYmm: number;
  dashX1Mm: number;
  dashX2Mm: number;
}

export function computeLabelGeometryMm(
  labelWidthMm: number,
  labelHeightMm: number,
  hasIcon: boolean
): LabelGeometryMm {
  const minDim = Math.min(labelWidthMm, labelHeightMm);
  const outerRadiusMm = Math.min(2.0, minDim * 0.055);
  const insetXMm = Math.max(1.8, Math.min(4.2, labelWidthMm * 0.055));
  const insetYMm = Math.max(1.8, Math.min(4.2, labelHeightMm * 0.095));

  const innerXMm = insetXMm;
  const innerYMm = insetYMm;
  const innerWidthMm = Math.max(4, labelWidthMm - insetXMm * 2);
  const innerHeightMm = Math.max(4, labelHeightMm - insetYMm * 2);
  const innerRadiusMm = Math.min(1.6, Math.min(innerWidthMm, innerHeightMm) * 0.06);
  const innerBorderWidthMm = Math.max(0.28, Math.min(0.65, minDim * 0.013));

  const padX = Math.max(1.2, innerWidthMm * 0.04);
  const padY = Math.max(1.2, innerHeightMm * 0.07);

  let iconBoxXMm = innerXMm + padX;
  let iconBoxYMm = innerYMm + padY;
  let iconSizeMm = 0;

  let textZoneXMm = innerXMm + padX;
  let textZoneWidthMm = Math.max(4, innerWidthMm - padX * 2);

  if (hasIcon) {
    const maxIconW = innerWidthMm * 0.30;
    const maxIconH = innerHeightMm * 0.78;
    iconSizeMm = Math.max(4, Math.min(maxIconW, maxIconH));
    iconBoxXMm = innerXMm + padX;
    iconBoxYMm = innerYMm + (innerHeightMm - iconSizeMm) / 2;

    const iconGap = Math.max(1.0, innerWidthMm * 0.03);
    textZoneXMm = iconBoxXMm + iconSizeMm + iconGap;
    textZoneWidthMm = Math.max(4, innerXMm + innerWidthMm - padX - textZoneXMm);
  }

  const dashYmm = innerYMm + innerHeightMm - Math.max(2.6, innerHeightMm * 0.16);
  const dashMargin = Math.max(0.4, textZoneWidthMm * 0.03);
  const dashX1Mm = textZoneXMm + dashMargin;
  const dashX2Mm = textZoneXMm + textZoneWidthMm - dashMargin;

  const textZoneTopMm = innerYMm + padY;
  const textZoneHeightMm = Math.max(4, dashYmm - textZoneTopMm - 1.2);

  return {
    outerRadiusMm,
    insetXMm,
    insetYMm,
    innerXMm,
    innerYMm,
    innerWidthMm,
    innerHeightMm,
    innerRadiusMm,
    innerBorderWidthMm,
    iconBoxXMm,
    iconBoxYMm,
    iconSizeMm,
    textZoneXMm,
    textZoneWidthMm,
    textZoneTopMm,
    textZoneHeightMm,
    dashYmm,
    dashX1Mm,
    dashX2Mm,
  };
}

let cachedMeasureCtx: CanvasRenderingContext2D | null | undefined;

function getMeasureContext(): CanvasRenderingContext2D | null {
  if (cachedMeasureCtx !== undefined) return cachedMeasureCtx;
  if (typeof document === 'undefined') {
    cachedMeasureCtx = null;
    return null;
  }
  try {
    const canvas = document.createElement('canvas');
    cachedMeasureCtx = canvas.getContext('2d');
  } catch {
    cachedMeasureCtx = null;
  }
  return cachedMeasureCtx;
}

/**
 * Measures actual rendered text width in millimeters using Canvas 2D (`Fredoka One`),
 * with a calibrated proportional fallback for non-DOM test environments (Vitest/Node).
 */
export function measureTextWidthMm(text: string, fontSizePt: number): number {
  if (!text) return 0;

  const ctx = getMeasureContext();
  if (ctx) {
    const px = fontSizePt * PT_TO_PX;
    ctx.font = `400 ${px}px "Fredoka One", "Fredoka", "Nunito", sans-serif`;
    const metrics = ctx.measureText(text);
    // Add a tiny 3% safety margin so PDF & Canvas glyphs never clip at edge
    return (metrics.width / MM_TO_PX) * 1.03;
  }

  // Proportional fallback for Node/Vitest (calibrated against Fredoka One metrics)
  let emUnits = 0;
  for (const ch of text) {
    if (ch === ' ') emUnits += 0.34;
    else if ('ilIj1|!.,:;\'"`'.includes(ch)) emUnits += 0.36;
    else if ('mwMW@#%'.includes(ch)) emUnits += 0.88;
    else if (ch >= 'A' && ch <= 'Z') emUnits += 0.68;
    else if (ch.charCodeAt(0) > 0x2e80) emUnits += 1.0; // CJK / wide glyphs
    else emUnits += 0.58;
  }
  return emUnits * fontSizePt * PT_TO_MM * 1.04;
}

/**
 * Splits a multi-word name into the most balanced 2 lines without truncating any character.
 */
function splitIntoTwoBalancedLines(name: string, fontSizePt: number): [string, string] | null {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length < 2) return null;

  let bestSplit: [string, string] | null = null;
  let bestMaxWidth = Infinity;

  for (let i = 1; i < words.length; i++) {
    const line1 = words.slice(0, i).join(' ');
    const line2 = words.slice(i).join(' ');
    const maxW = Math.max(
      measureTextWidthMm(line1, fontSizePt),
      measureTextWidthMm(line2, fontSizePt)
    );
    if (maxW < bestMaxWidth) {
      bestMaxWidth = maxW;
      bestSplit = [line1, line2];
    }
  }

  return bestSplit;
}

/**
 * Wraps an unbroken overflowing string across multiple lines by character width
 * without truncating a single character, keeping text strictly inside the label's text zone.
 */
function wrapByCharacters(text: string, fontSizePt: number, maxWidthMm: number): string[] {
  const lines: string[] = [];
  let current = '';

  for (const ch of text) {
    const candidate = current + ch;
    if (current.length > 0 && measureTextWidthMm(candidate, fontSizePt) > maxWidthMm) {
      lines.push(current);
      current = ch;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [text];
}

/**
 * Fits a name inside a label's text zone using actual character-width measurement.
 * Never truncates characters; flags `overflowWarning` if text cannot fit cleanly even at `minFontPt`.
 */
export function fitNameToLabel(name: string, options: FontSizingOptions): FittedTextResult {
  const geom = computeLabelGeometryMm(options.labelWidthMm, options.labelHeightMm, options.hasIcon);
  const availW = Math.max(4, geom.textZoneWidthMm - 0.8);
  const availH = Math.max(4, geom.textZoneHeightMm);

  // Scale default max font proportionally to label height (at 35mm height -> 15pt standard)
  const heightScale = options.labelHeightMm / 35;
  const maxFontPt = options.maxFontPt ?? Math.max(8, Math.min(28, 15 * heightScale));
  const minFontPt = options.minFontPt ?? 6.5;
  // Prefer crisp 2-line wrapping for medium/long multi-word names instead of shrinking too tiny on 1 line
  const singleLineMinPt =
    options.singleLineMinPt ?? Math.max(minFontPt, Math.min(10.5, maxFontPt * 0.7));

  const lineHeightFactor = 1.16;

  // Manual font mode: respect user's chosen pt size, wrap if overflowing, flag if still too big
  if (options.fontSizeMode === 'manual') {
    const pt = Math.max(5, Math.min(48, options.manualFontSizePt));
    const singleW = measureTextWidthMm(name, pt);
    const singleH = pt * PT_TO_MM * lineHeightFactor;

    if (singleW <= availW && singleH <= availH) {
      return {
        lines: [name],
        fontSizePt: pt,
        overflowWarning: false,
        estimatedWidthMm: singleW,
      };
    }

    const twoLines = splitIntoTwoBalancedLines(name, pt);
    if (twoLines) {
      const maxW = Math.max(
        measureTextWidthMm(twoLines[0], pt),
        measureTextWidthMm(twoLines[1], pt)
      );
      const twoH = pt * PT_TO_MM * lineHeightFactor * 2;
      if (maxW <= availW) {
        return {
          lines: twoLines,
          fontSizePt: pt,
          overflowWarning: twoH > availH,
          estimatedWidthMm: maxW,
        };
      }
    }

    const wrapped = wrapByCharacters(name, pt, availW);
    const wrappedMaxW = Math.max(...wrapped.map((l) => measureTextWidthMm(l, pt)));
    return {
      lines: wrapped,
      fontSizePt: pt,
      overflowWarning: true,
      estimatedWidthMm: wrappedMaxW,
    };
  }

  // Auto mode — Phase 1: Try fitting on 1 crisp line from maxFontPt down to singleLineMinPt
  const maxSingleByHeight = availH / (PT_TO_MM * lineHeightFactor);
  const startSinglePt = Math.min(maxFontPt, maxSingleByHeight);

  if (startSinglePt >= singleLineMinPt) {
    for (let pt = startSinglePt; pt >= singleLineMinPt - 0.001; pt -= 0.25) {
      const clampedPt = Math.max(singleLineMinPt, Number(pt.toFixed(2)));
      const w = measureTextWidthMm(name, clampedPt);
      if (w <= availW) {
        return {
          lines: [name],
          fontSizePt: clampedPt,
          overflowWarning: false,
          estimatedWidthMm: w,
        };
      }
    }
  }

  // Auto mode — Phase 2: If multi-word, try 2 balanced lines for maximum legibility
  const maxTwoByHeight = availH / (PT_TO_MM * lineHeightFactor * 2);
  const startTwoPt = Math.min(maxFontPt * 0.85, maxTwoByHeight);
  const words = name.trim().split(/\s+/).filter(Boolean);

  if (words.length >= 2 && startTwoPt >= minFontPt) {
    for (let pt = startTwoPt; pt >= minFontPt - 0.001; pt -= 0.25) {
      const clampedPt = Math.max(minFontPt, Number(pt.toFixed(2)));
      const split = splitIntoTwoBalancedLines(name, clampedPt);
      if (split) {
        const maxW = Math.max(
          measureTextWidthMm(split[0], clampedPt),
          measureTextWidthMm(split[1], clampedPt)
        );
        if (maxW <= availW) {
          return {
            lines: split,
            fontSizePt: clampedPt,
            overflowWarning: false,
            estimatedWidthMm: maxW,
          };
        }
      }
    }
  }

  // Auto mode — Phase 3: Single word step down all the way to minFontPt
  const fallbackStart = Math.min(singleLineMinPt, maxSingleByHeight);
  for (let pt = fallbackStart; pt >= minFontPt - 0.001; pt -= 0.25) {
    const clampedPt = Math.max(minFontPt, Number(pt.toFixed(2)));
    const w = measureTextWidthMm(name, clampedPt);
    if (w <= availW) {
      return {
        lines: [name],
        fontSizePt: clampedPt,
        overflowWarning: false,
        estimatedWidthMm: w,
      };
    }
  }

  // Still doesn't fit cleanly at minFontPt -> DO NOT truncate and DO NOT spill outside label bounds;
  // wrap cleanly by characters inside the text zone and flag `overflowWarning: true`
  const wrappedLines = wrapByCharacters(name, minFontPt, availW);
  const maxAllowedLines = Math.max(2, Math.floor(availH / (minFontPt * PT_TO_MM * lineHeightFactor)));
  const finalPt =
    wrappedLines.length > maxAllowedLines
      ? Math.max(4.5, Number((minFontPt * (maxAllowedLines / wrappedLines.length)).toFixed(2)))
      : minFontPt;
  const finalLines = wrapByCharacters(name, finalPt, availW);
  const finalMaxW = Math.max(...finalLines.map((l) => measureTextWidthMm(l, finalPt)));

  return {
    lines: finalLines,
    fontSizePt: finalPt,
    overflowWarning: true,
    estimatedWidthMm: finalMaxW,
  };
}
