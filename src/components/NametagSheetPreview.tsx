import React from 'react';
import { computeLabelGeometryMm, PT_TO_MM } from '../engine/fontSizing';
import { useI18n } from '../i18n/useI18n';
import type { GridMetrics, PageLayout, PrintConfig } from '../types/nametag';

interface NametagSheetPreviewProps {
  page: PageLayout;
  metrics: GridMetrics;
  config: PrintConfig;
  showGuides: boolean;
  zoomPercent: number;
  selectedLabelIndex: number | null;
  onSelectLabel: (labelIndex: number) => void;
}

/**
 * Renders the exact print sheet as a true-scale millimeter SVG (`viewBox="0 0 paperWidthMm paperHeightMm"`).
 * Shares identical geometry math (`computeLabelGeometryMm`) with the PDF exporter so preview == print,
 * and allows clicking any individual label to customize its theme in place.
 */
export const NametagSheetPreview: React.FC<NametagSheetPreviewProps> = ({
  page,
  metrics,
  config,
  showGuides,
  zoomPercent,
  selectedLabelIndex,
  onSelectLabel,
}) => {
  const { t } = useI18n();
  const { paperWidthMm, paperHeightMm } = metrics;
  const isLandscape = paperWidthMm > paperHeightMm;
  const baseWidthPx = isLandscape ? 780 : 580;
  const scaledMaxWidthPx = Math.round((baseWidthPx * zoomPercent) / 100);

  return (
    <div className="paper-zoom-scroll">
      <div
        className="paper-sheet-frame"
        style={{
          maxWidth: `${scaledMaxWidthPx}px`,
          width: zoomPercent > 100 ? `${scaledMaxWidthPx}px` : '100%',
        }}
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
                  const gx =
                    metrics.offsetXMm + c * (metrics.labelWidthMm + config.horizontalGapMm);
                  const gy =
                    metrics.offsetYMm + r * (metrics.labelHeightMm + config.verticalGapMm);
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

          {/* Placed nametag labels (clickable to customize individual theme) */}
          {page.labels.map((label) => {
            const { xMm, yMm, widthMm, heightMm, theme, fittedText } = label;
            const geom = computeLabelGeometryMm(widthMm, heightMm, theme.hasIcon);
            const fontSizeMm = fittedText.fontSizePt * PT_TO_MM;
            const lineHeightMm = fontSizeMm * 1.16;
            const isSelected = selectedLabelIndex === label.index;

            const textCenterX = geom.textZoneXMm + geom.textZoneWidthMm / 2;
            const textCenterY = geom.textZoneTopMm + geom.textZoneHeightMm / 2;
            const totalBlockH = fittedText.lines.length * lineHeightMm;
            const firstLineY = textCenterY - totalBlockH / 2 + lineHeightMm / 2;

            return (
              <g
                key={`lbl-${label.index}`}
                className={`svg-label-group ${isSelected ? 'is-selected' : ''}`}
                transform={`translate(${xMm}, ${yMm})`}
                role="button"
                tabIndex={0}
                aria-label={`${label.name} — ${t.themeNames[theme.id] ?? theme.name}`}
                onClick={() => onSelectLabel(label.index)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectLabel(label.index);
                  }
                }}
              >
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

                {/* Cut lines preview matching PDF includeCutLines */}
                {(config.includeCutLines || showGuides) && (
                  <rect
                    x={0.1}
                    y={0.1}
                    width={widthMm - 0.2}
                    height={heightMm - 0.2}
                    fill="none"
                    stroke={config.includeCutLines ? '#94A3B8' : 'rgba(15, 23, 42, 0.14)'}
                    strokeWidth={0.22}
                    strokeDasharray={config.includeCutLines ? '1.2 1.0' : undefined}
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

                {/* Original kawaii SVG icon inside nested svg viewport */}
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

                {/* Active selection highlight ring (preview only) */}
                {isSelected && (
                  <rect
                    x={0.4}
                    y={0.4}
                    width={widthMm - 0.8}
                    height={heightMm - 0.8}
                    rx={geom.outerRadiusMm}
                    ry={geom.outerRadiusMm}
                    fill="none"
                    stroke="#2563EB"
                    strokeWidth={0.95}
                  />
                )}

                {/* Subtle pinned dot when user manually picked a custom theme for this label */}
                {label.isThemeOverridden && !fittedText.overflowWarning && (
                  <circle cx={widthMm - 2.4} cy={2.4} r={1.35} fill="#2563EB" stroke="#FFFFFF" strokeWidth={0.45} />
                )}

                {/* Overflow warning indicator overlay (preview only) */}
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
    </div>
  );
};
