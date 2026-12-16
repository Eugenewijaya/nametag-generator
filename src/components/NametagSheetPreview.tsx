import React from 'react';
import { computeLabelGeometryMm, PT_TO_MM } from '../engine/fontSizing';
import { useI18n } from '../i18n/useI18n';
import type { GridMetrics, PageLayout, PrintConfig } from '../types/nametag';

interface NametagSheetPreviewProps {
  page: PageLayout;
  metrics: GridMetrics;
  config: PrintConfig;
  showGuides: boolean;
}

/**
 * Renders the exact print sheet as a true-scale millimeter SVG (`viewBox="0 0 paperWidthMm paperHeightMm"`).
 * Shares identical geometry math (`computeLabelGeometryMm`) with the PDF exporter so preview == print.
 */
export const NametagSheetPreview: React.FC<NametagSheetPreviewProps> = ({
  page,
  metrics,
  config,
  showGuides,
}) => {
  const { t } = useI18n();
  const { paperWidthMm, paperHeightMm } = metrics;
  const isLandscape = paperWidthMm > paperHeightMm;
  const maxWidthPx = isLandscape ? 780 : 580;

  return (
    <div
      className="paper-sheet-frame"
      style={{ maxWidth: `${maxWidthPx}px` }}
      aria-label={t.sheetAria(page.pageNumber, config.paperSize)}
    >
      <svg
        className="paper-sheet-svg"
        viewBox={`0 0 ${paperWidthMm} ${paperHeightMm}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Paper sheet background */}
        <rect x={0} y={0} width={paperWidthMm} height={paperHeightMm} fill="#FFFFFF" />

        {/* Optional printable margin & empty grid slot guides */}
        {showGuides && (
          <g>
            <rect
              x={config.marginMm}
              y={config.marginMm}
              width={Math.max(0, paperWidthMm - config.marginMm * 2)}
              height={Math.max(0, paperHeightMm - config.marginMm * 2)}
              fill="none"
              stroke="#CBD5E1"
              strokeWidth={0.3}
              strokeDasharray="1.8 1.4"
            />
            {Array.from({ length: metrics.rows }).map((_, r) =>
              Array.from({ length: metrics.columns }).map((__, c) => {
                const gx = metrics.offsetXMm + c * (metrics.labelWidthMm + config.horizontalGapMm);
                const gy = metrics.offsetYMm + r * (metrics.labelHeightMm + config.verticalGapMm);
                return (
                  <rect
                    key={`slot-${r}-${c}`}
                    x={gx}
                    y={gy}
                    width={metrics.labelWidthMm}
                    height={metrics.labelHeightMm}
                    fill="none"
                    stroke="#E5E7EB"
                    strokeWidth={0.22}
                    strokeDasharray="1 1"
                  />
                );
              })
            )}
          </g>
        )}

        {/* Placed nametag labels */}
        {page.labels.map((label) => {
          const { xMm, yMm, widthMm, heightMm, theme, fittedText } = label;
          const geom = computeLabelGeometryMm(widthMm, heightMm, theme.hasIcon);
          const fontSizeMm = fittedText.fontSizePt * PT_TO_MM;
          const lineHeightMm = fontSizeMm * 1.16;

          const textCenterX = geom.textZoneXMm + geom.textZoneWidthMm / 2;
          const textCenterY = geom.textZoneTopMm + geom.textZoneHeightMm / 2;
          const totalBlockH = fittedText.lines.length * lineHeightMm;
          const firstLineY = textCenterY - totalBlockH / 2 + lineHeightMm / 2;

          return (
            <g key={`lbl-${label.index}`} transform={`translate(${xMm}, ${yMm})`}>
              {/* Outer colored rounded frame */}
              <rect
                x={0}
                y={0}
                width={widthMm}
                height={heightMm}
                rx={geom.outerRadiusMm}
                ry={geom.outerRadiusMm}
                fill={theme.frameColor}
              />

              {/* Subtle cut-line border when gap is 0 so adjacent labels remain distinguishable */}
              {showGuides && (
                <rect
                  x={0.1}
                  y={0.1}
                  width={widthMm - 0.2}
                  height={heightMm - 0.2}
                  rx={geom.outerRadiusMm}
                  ry={geom.outerRadiusMm}
                  fill="none"
                  stroke="rgba(15, 23, 42, 0.16)"
                  strokeWidth={0.2}
                />
              )}

              {/* Inner white rounded card with accent border */}
              <rect
                x={geom.innerXMm}
                y={geom.innerYMm}
                width={geom.innerWidthMm}
                height={geom.innerHeightMm}
                rx={geom.innerRadiusMm}
                ry={geom.innerRadiusMm}
                fill={theme.innerBg}
                stroke={theme.innerBorderColor}
                strokeWidth={geom.innerBorderWidthMm}
              />

              {/* Kawaii SVG icon inside nested svg viewport */}
              {theme.hasIcon && theme.iconSvg && (
                <svg
                  x={geom.iconBoxXMm}
                  y={geom.iconBoxYMm}
                  width={geom.iconSizeMm}
                  height={geom.iconSizeMm}
                  viewBox="0 0 80 80"
                  dangerouslySetInnerHTML={{
                    __html: theme.iconSvg
                      .replace(/^<svg[^>]*>/i, '')
                      .replace(/<\/svg>\s*$/i, ''),
                  }}
                />
              )}

              {/* Dashed horizontal line under name */}
              <line
                x1={geom.dashX1Mm}
                y1={geom.dashYmm}
                x2={geom.dashX2Mm}
                y2={geom.dashYmm}
                stroke={theme.dashColor}
                strokeWidth={0.35}
                strokeDasharray="1.2 0.9"
                strokeLinecap="round"
              />

              {/* Name text */}
              {fittedText.lines.map((line, lineIdx) => (
                <text
                  key={lineIdx}
                  x={textCenterX}
                  y={firstLineY + lineIdx * lineHeightMm}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={theme.textColor}
                  style={{
                    fontFamily:
                      '"Fredoka One", "Plus Jakarta Sans", "Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif',
                    fontSize: `${fontSizeMm}px`,
                    fontWeight: 400,
                  }}
                >
                  {line}
                </text>
              ))}

              {/* Overflow warning indicator overlay (non-destructive, visible in preview only) */}
              {fittedText.overflowWarning && (
                <g>
                  <rect
                    x={0.3}
                    y={0.3}
                    width={widthMm - 0.6}
                    height={heightMm - 0.6}
                    rx={geom.outerRadiusMm}
                    ry={geom.outerRadiusMm}
                    fill="none"
                    stroke="#D97706"
                    strokeWidth={0.65}
                    strokeDasharray="1.6 1"
                  />
                  <circle cx={widthMm - 2.6} cy={2.6} r={2} fill="#F59E0B" />
                  <text
                    x={widthMm - 2.6}
                    y={2.7}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#FFFFFF"
                    style={{
                      fontFamily: 'sans-serif',
                      fontSize: '2.5px',
                      fontWeight: 700,
                    }}
                  >
                    !
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
