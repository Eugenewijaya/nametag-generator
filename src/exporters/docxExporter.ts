import {
  AlignmentType,
  BorderStyle,
  Document,
  HeightRule,
  ImageRun,
  Packer,
  PageOrientation,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import { computeLabelGeometryMm } from '../engine/fontSizing';
import type { DocumentLayout, PlacedLabel, PrintConfig } from '../types/nametag';
import {
  renderThemeIconPng,
  triggerFileDownload,
  type RenderedIconAsset,
} from '../utils/renderAssets';

/** 1 inch = 25.4 mm = 1440 twips (DXA) */
const MM_TO_TWIPS = 1440 / 25.4;
const MM_TO_PX = 96 / 25.4;

function mmToTwips(mm: number): number {
  return Math.max(0, Math.round(mm * MM_TO_TWIPS));
}

function stripHash(hex: string): string {
  return hex.replace('#', '').toUpperCase();
}

const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' } as const;

function buildEmptyCell(widthTwips: number): TableCell {
  return new TableCell({
    width: { size: widthTwips, type: WidthType.DXA },
    borders: {
      top: NO_BORDER,
      bottom: NO_BORDER,
      left: NO_BORDER,
      right: NO_BORDER,
    },
    children: [new Paragraph({ text: '' })],
  });
}

function buildLabelCell(
  label: PlacedLabel,
  widthTwips: number,
  iconAsset: RenderedIconAsset | null
): TableCell {
  const { theme, fittedText, widthMm, heightMm } = label;
  const frameHex = stripHash(theme.frameColor);
  const dashHex = stripHash(theme.dashColor);
  const textHex = stripHash(theme.textColor);
  const geom = computeLabelGeometryMm(widthMm, heightMm, theme.hasIcon);

  // Outer thick colored border matching theme's frameColor (~4pt = 32 eighths of pt)
  const frameBorder = {
    style: BorderStyle.SINGLE,
    size: 32,
    color: frameHex,
  } as const;

  const fontHalfPoints = Math.max(12, Math.round(fittedText.fontSizePt * 2));

  const nameRuns: TextRun[] = [];
  fittedText.lines.forEach((line, idx) => {
    if (idx > 0) {
      nameRuns.push(new TextRun({ break: 1 }));
    }
    nameRuns.push(
      new TextRun({
        text: line,
        font: 'Fredoka One',
        bold: true,
        size: fontHalfPoints,
        color: textHex,
      })
    );
  });

  const nameParagraph = new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 0, after: 40, line: 240 },
    border: {
      bottom: {
        style: BorderStyle.DASHED,
        size: 6,
        color: dashHex,
        space: 3,
      },
    },
    children: nameRuns,
  });

  // Inner usable width (minus ~3.5mm border & cell margins)
  const innerWidthTwips = Math.max(400, widthTwips - mmToTwips(4));

  if (theme.hasIcon && iconAsset) {
    const iconColWidth = Math.round(innerWidthTwips * 0.32);
    const textColWidth = innerWidthTwips - iconColWidth;
    const iconDisplayPx = Math.max(18, Math.min(54, Math.round(geom.iconSizeMm * MM_TO_PX * 0.88)));

    const innerTable = new Table({
      width: { size: innerWidthTwips, type: WidthType.DXA },
      layout: TableLayoutType.FIXED,
      alignment: AlignmentType.CENTER,
      borders: {
        top: NO_BORDER,
        bottom: NO_BORDER,
        left: NO_BORDER,
        right: NO_BORDER,
        insideHorizontal: NO_BORDER,
        insideVertical: NO_BORDER,
      },
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: iconColWidth, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              margins: { top: 0, bottom: 0, left: 20, right: 20 },
              borders: {
                top: NO_BORDER,
                bottom: NO_BORDER,
                left: NO_BORDER,
                right: NO_BORDER,
              },
              children: [
                new Paragraph({
                  alignment: AlignmentType.CENTER,
                  spacing: { before: 0, after: 0 },
                  children: [
                    new ImageRun({
                      data: iconAsset.bytes,
                      type: 'png',
                      transformation: {
                        width: iconDisplayPx,
                        height: iconDisplayPx,
                      },
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: textColWidth, type: WidthType.DXA },
              verticalAlign: VerticalAlign.CENTER,
              margins: { top: 0, bottom: 0, left: 40, right: 40 },
              borders: {
                top: NO_BORDER,
                bottom: NO_BORDER,
                left: NO_BORDER,
                right: NO_BORDER,
              },
              children: [nameParagraph],
            }),
          ],
        }),
      ],
    });

    return new TableCell({
      width: { size: widthTwips, type: WidthType.DXA },
      verticalAlign: VerticalAlign.CENTER,
      shading: {
        type: ShadingType.CLEAR,
        fill: stripHash(theme.innerBg),
        color: 'auto',
      },
      margins: {
        top: mmToTwips(1.2),
        bottom: mmToTwips(1.2),
        left: mmToTwips(1.2),
        right: mmToTwips(1.2),
      },
      borders: {
        top: frameBorder,
        bottom: frameBorder,
        left: frameBorder,
        right: frameBorder,
      },
      children: [innerTable],
    });
  }

  // Minimal / no-icon label cell (or fallback when icon asset unavailable in non-DOM test env)
  return new TableCell({
    width: { size: widthTwips, type: WidthType.DXA },
    verticalAlign: VerticalAlign.CENTER,
    shading: {
      type: ShadingType.CLEAR,
      fill: stripHash(theme.innerBg),
      color: 'auto',
    },
    margins: {
      top: mmToTwips(2),
      bottom: mmToTwips(2),
      left: mmToTwips(3),
      right: mmToTwips(3),
    },
    borders: {
      top: frameBorder,
      bottom: frameBorder,
      left: frameBorder,
      right: frameBorder,
    },
    children: [nameParagraph],
  });
}

export async function generateDocxBlob(
  layout: DocumentLayout,
  config: PrintConfig
): Promise<{ blob: Blob; filename: string }> {
  if (!layout.metrics.isValid || layout.totalLabels === 0) {
    throw new Error('Tidak ada label yang valid untuk diekspor ke DOCX.');
  }

  const { metrics } = layout;
  const labelW = mmToTwips(metrics.labelWidthMm);
  const labelH = mmToTwips(metrics.labelHeightMm);
  const gapX = mmToTwips(config.horizontalGapMm);
  const gapY = mmToTwips(config.verticalGapMm);

  // Pre-rasterize unique icons for Word embedding
  const iconMap = new Map<string, RenderedIconAsset>();
  const uniqueThemes = new Map<string, PlacedLabel['theme']>();
  for (const page of layout.pages) {
    for (const label of page.labels) {
      if (label.theme.hasIcon && !uniqueThemes.has(label.theme.id)) {
        uniqueThemes.set(label.theme.id, label.theme);
      }
    }
  }

  await Promise.all(
    Array.from(uniqueThemes.values()).map(async (theme) => {
      const asset = await renderThemeIconPng(theme, 192);
      if (asset) iconMap.set(theme.id, asset);
    })
  );

  // Build explicit column widths array (interleaving gap columns when horizontalGapMm > 0)
  const columnWidths: number[] = [];
  for (let c = 0; c < metrics.columns; c++) {
    columnWidths.push(labelW);
    if (gapX > 0 && c < metrics.columns - 1) {
      columnWidths.push(gapX);
    }
  }
  const totalTableWidth = columnWidths.reduce((sum, w) => sum + w, 0);

  // Create one Document section per page (or page break) with exact physical page size & margins
  const baseWidthMm = config.paperSize === 'A4' ? 210 : 148;
  const baseHeightMm = config.paperSize === 'A4' ? 297 : 210;

  const marginLeftRight = Math.max(mmToTwips(config.marginMm), mmToTwips(metrics.offsetXMm) - 20);
  const marginTopBottom = Math.max(mmToTwips(config.marginMm), mmToTwips(metrics.offsetYMm) - 20);

  const sections = layout.pages.map((page) => {
    const labelGrid = new Map<string, PlacedLabel>();
    let maxRowOnPage = 0;
    for (const lbl of page.labels) {
      labelGrid.set(`${lbl.row}:${lbl.col}`, lbl);
      if (lbl.row > maxRowOnPage) maxRowOnPage = lbl.row;
    }

    const tableRows: TableRow[] = [];

    for (let r = 0; r <= maxRowOnPage; r++) {
      const cells: TableCell[] = [];
      for (let c = 0; c < metrics.columns; c++) {
        const lbl = labelGrid.get(`${r}:${c}`);
        if (lbl) {
          cells.push(buildLabelCell(lbl, labelW, iconMap.get(lbl.theme.id) ?? null));
        } else {
          cells.push(buildEmptyCell(labelW));
        }

        if (gapX > 0 && c < metrics.columns - 1) {
          cells.push(buildEmptyCell(gapX));
        }
      }

      tableRows.push(
        new TableRow({
          cantSplit: true,
          height: { value: labelH, rule: HeightRule.EXACT },
          children: cells,
        })
      );

      if (gapY > 0 && r < maxRowOnPage) {
        const spacerCells = columnWidths.map((w) => buildEmptyCell(w));
        tableRows.push(
          new TableRow({
            cantSplit: true,
            height: { value: gapY, rule: HeightRule.EXACT },
            children: spacerCells,
          })
        );
      }
    }

    const pageTable = new Table({
      width: { size: totalTableWidth, type: WidthType.DXA },
      columnWidths,
      layout: TableLayoutType.FIXED,
      alignment: AlignmentType.CENTER,
      borders: {
        top: NO_BORDER,
        bottom: NO_BORDER,
        left: NO_BORDER,
        right: NO_BORDER,
        insideHorizontal: NO_BORDER,
        insideVertical: NO_BORDER,
      },
      rows: tableRows,
    });

    return {
      properties: {
        page: {
          size: {
            width: mmToTwips(baseWidthMm),
            height: mmToTwips(baseHeightMm),
            orientation:
              config.orientation === 'landscape'
                ? PageOrientation.LANDSCAPE
                : PageOrientation.PORTRAIT,
          },
          margin: {
            top: marginTopBottom,
            bottom: marginTopBottom,
            left: marginLeftRight,
            right: marginLeftRight,
            header: 0,
            footer: 0,
          },
        },
      },
      children: [pageTable],
    };
  });

  const doc = new Document({
    creator: 'NameTag Generator',
    title: `NameTag ${config.paperSize} (${layout.totalLabels} label)`,
    description: 'Generated by NameTag Generator — Label 5 × 3.5 cm siap cetak',
    sections,
  });

  const blob = await Packer.toBlob(doc);
  const filename = `nametag-${config.paperSize.toLowerCase()}-${config.orientation}-${layout.totalLabels}label.docx`;
  return { blob, filename };
}

export async function exportLayoutToDocx(
  layout: DocumentLayout,
  config: PrintConfig
): Promise<string> {
  const { blob, filename } = await generateDocxBlob(layout, config);
  triggerFileDownload(blob, filename);
  return filename;
}
