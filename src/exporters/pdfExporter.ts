import { jsPDF } from 'jspdf';
import { computeLabelGeometryMm, PT_TO_MM } from '../engine/fontSizing';
import type { DocumentLayout, PrintConfig } from '../types/nametag';
import {
  loadFredokaFontBase64,
  needsUnicodeCanvasFallback,
  renderThemeIconPng,
  renderUnicodeTextBlockPng,
  triggerFileDownload,
} from '../utils/renderAssets';

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export async function generatePdfBlob(
  layout: DocumentLayout,
  config: PrintConfig
): Promise<{ blob: Blob; filename: string }> {
  if (!layout.metrics.isValid || layout.totalLabels === 0) {
    throw new Error('Tidak ada label yang valid untuk diekspor ke PDF.');
  }

  const { paperWidthMm, paperHeightMm } = layout.metrics;
  const doc = new jsPDF({
    orientation: config.orientation,
    unit: 'mm',
    format: [paperWidthMm, paperHeightMm],
    compress: true,
  });

  // Embed FredokaOne-Regular.ttf for exact parity with the reference template & preview
  const fontBase64 = await loadFredokaFontBase64();
  let activeFontName = 'helvetica';
  let activeFontStyle: 'normal' | 'bold' = 'bold';

  if (fontBase64) {
    try {
      doc.addFileToVFS('FredokaOne-Regular.ttf', fontBase64);
      doc.addFont('FredokaOne-Regular.ttf', 'FredokaOne', 'normal');
      activeFontName = 'FredokaOne';
      activeFontStyle = 'normal';
    } catch {
      activeFontName = 'helvetica';
      activeFontStyle = 'bold';
    }
  }

  // Pre-rasterize all unique theme icons used in this document (cached at high DPI)
  const uniqueThemes = new Map<string, (typeof layout.pages)[0]['labels'][0]['theme']>();
  for (const page of layout.pages) {
    for (const label of page.labels) {
      if (label.theme.hasIcon && !uniqueThemes.has(label.theme.id)) {
        uniqueThemes.set(label.theme.id, label.theme);
      }
    }
  }

  const iconPngMap = new Map<string, string>();
  await Promise.all(
    Array.from(uniqueThemes.values()).map(async (theme) => {
      const rendered = await renderThemeIconPng(theme, 256);
      if (rendered) {
        iconPngMap.set(theme.id, rendered.dataUrl);
      }
    })
  );

  layout.pages.forEach((page, pageIdx) => {
    if (pageIdx > 0) {
      doc.addPage([paperWidthMm, paperHeightMm], config.orientation);
    }

    for (const label of page.labels) {
      const { xMm, yMm, widthMm, heightMm, theme, fittedText } = label;
      const geom = computeLabelGeometryMm(widthMm, heightMm, theme.hasIcon);

      // 1. Outer colored rounded frame (exact physical dimensions: widthMm × heightMm)
      const [fr, fg, fb] = hexToRgb(theme.frameColor);
      doc.setFillColor(fr, fg, fb);
      doc.roundedRect(xMm, yMm, widthMm, heightMm, geom.outerRadiusMm, geom.outerRadiusMm, 'F');

      // 1b. Optional subtle hairline outer cut guide for clean scissor / paper-cutter trimming
      if (config.includeCutLines) {
        doc.setDrawColor(180, 188, 200);
        doc.setLineWidth(0.16);
        doc.setLineDashPattern([1.2, 1.0], 0);
        doc.rect(xMm, yMm, widthMm, heightMm, 'S');
        doc.setLineDashPattern([], 0);
      }

      // 2. Inner white rounded card with colored accent border
      const [br, bg, bb] = hexToRgb(theme.innerBg);
      const [sr, sg, sb] = hexToRgb(theme.innerBorderColor);
      doc.setFillColor(br, bg, bb);
      doc.setDrawColor(sr, sg, sb);
      doc.setLineWidth(geom.innerBorderWidthMm);
      doc.setLineDashPattern([], 0);
      doc.roundedRect(
        xMm + geom.innerXMm,
        yMm + geom.innerYMm,
        geom.innerWidthMm,
        geom.innerHeightMm,
        geom.innerRadiusMm,
        geom.innerRadiusMm,
        'FD'
      );

      // 3. Cute vector-rasterized icon on the left side
      if (theme.hasIcon) {
        const iconDataUrl = iconPngMap.get(theme.id);
        if (iconDataUrl) {
          doc.addImage(
            iconDataUrl,
            'PNG',
            xMm + geom.iconBoxXMm,
            yMm + geom.iconBoxYMm,
            geom.iconSizeMm,
            geom.iconSizeMm,
            `icon-${theme.id}`,
            'FAST'
          );
        }
      }

      // 4. Dashed horizontal underline below name (matching reference template)
      const [dr, dg, db] = hexToRgb(theme.dashColor);
      doc.setDrawColor(dr, dg, db);
      doc.setLineWidth(0.35);
      doc.setLineDashPattern([1.2, 0.9], 0);
      doc.line(
        xMm + geom.dashX1Mm,
        yMm + geom.dashYmm,
        xMm + geom.dashX2Mm,
        yMm + geom.dashYmm
      );
      doc.setLineDashPattern([], 0);

      // 5. Name text (centered inside text zone above dashed line)
      const textCenterX = xMm + geom.textZoneXMm + geom.textZoneWidthMm / 2;
      const textCenterY = yMm + geom.textZoneTopMm + geom.textZoneHeightMm / 2;
      const useCanvasFallback = needsUnicodeCanvasFallback(label.name);

      if (useCanvasFallback) {
        const renderedBlock = renderUnicodeTextBlockPng(
          fittedText.lines,
          fittedText.fontSizePt,
          geom.textZoneWidthMm,
          geom.textZoneHeightMm,
          theme.textColor
        );
        if (renderedBlock) {
          doc.addImage(
            renderedBlock.dataUrl,
            'PNG',
            xMm + geom.textZoneXMm,
            yMm + geom.textZoneTopMm,
            renderedBlock.widthMm,
            renderedBlock.heightMm,
            undefined,
            'FAST'
          );
          continue;
        }
      }

      const [tr, tg, tb] = hexToRgb(theme.textColor);
      doc.setTextColor(tr, tg, tb);
      doc.setFont(activeFontName, activeFontStyle);
      doc.setFontSize(fittedText.fontSizePt);

      const lineHeightMm = fittedText.fontSizePt * PT_TO_MM * 1.16;
      const totalBlockH = fittedText.lines.length * lineHeightMm;
      const firstLineCenterY = textCenterY - totalBlockH / 2 + lineHeightMm / 2;

      fittedText.lines.forEach((line, lineIdx) => {
        const lineY = firstLineCenterY + lineIdx * lineHeightMm;
        doc.text(line, textCenterX, lineY, {
          align: 'center',
          baseline: 'middle',
        });
      });
    }
  });

  const blob = doc.output('blob');
  const filename = `nametag-${config.paperSize.toLowerCase()}-${config.orientation}-${layout.totalLabels}label.pdf`;
  return { blob, filename };
}

export async function exportLayoutToPdf(
  layout: DocumentLayout,
  config: PrintConfig
): Promise<string> {
  const { blob, filename } = await generatePdfBlob(layout, config);
  triggerFileDownload(blob, filename);
  return filename;
}

/**
 * Generates the exact millimeter PDF and opens the browser's print dialog directly
 * (falls back to opening the PDF blob in a new tab if blocked).
 */
export async function printLayoutPdf(
  layout: DocumentLayout,
  config: PrintConfig
): Promise<void> {
  const { blob } = await generatePdfBlob(layout, config);
  const url = URL.createObjectURL(blob);

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.src = url;

  document.body.appendChild(iframe);
  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch {
      window.open(url, '_blank', 'noopener');
    }
    setTimeout(() => {
      iframe.remove();
      URL.revokeObjectURL(url);
    }, 60_000);
  };
}
