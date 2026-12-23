import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Loader2,
  SlidersHorizontal,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { ConfigPanel } from './components/ConfigPanel';
import { LanguageSwitcher } from './components/LanguageSwitcher';
import { NameInputPanel } from './components/NameInputPanel';
import { NametagSheetPreview } from './components/NametagSheetPreview';
import { ScrambleText } from './components/ScrambleText';
import {
  buildDocumentLayout,
  clampCopiesPerName,
  DEFAULT_PRINT_CONFIG,
  parseNames,
} from './engine/layout';
import { exportLayoutToDocx } from './exporters/docxExporter';
import { exportLayoutToPdf } from './exporters/pdfExporter';
import { useI18n } from './i18n/useI18n';
import type { PrintConfig, ValidationIssue } from './types/nametag';

type StatusMessage =
  | { type: 'success'; kind: 'pdf'; filename: string; labels: number; pages: number }
  | { type: 'success'; kind: 'docx'; filename: string }
  | { type: 'error'; kind: 'pdf' | 'docx'; customMessage?: string };

export function App() {
  const { t } = useI18n();
  const [rawInput, setRawInput] = useState<string>('');
  const [config, setConfig] = useState<PrintConfig>(() => ({
    ...DEFAULT_PRINT_CONFIG,
    shuffleSeed: Math.floor(Math.random() * 900000) + 100000,
  }));
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [fontReadyTick, setFontReadyTick] = useState<number>(0);
  const [exportingType, setExportingType] = useState<'pdf' | 'docx' | null>(null);
  const [statusMessage, setStatusMessage] = useState<StatusMessage | null>(null);
  const [mobileFocus, setMobileFocus] = useState<'input' | 'preview'>('input');

  const inputSectionRef = useRef<HTMLElement | null>(null);
  const previewSectionRef = useRef<HTMLElement | null>(null);

  // Re-run font width measurement once bundled Fredoka One finishes loading
  useEffect(() => {
    let cancelled = false;
    if (typeof document !== 'undefined' && 'fonts' in document) {
      document.fonts
        .load('400 16px "Fredoka One"')
        .then(() => {
          if (!cancelled) setFontReadyTick((v) => v + 1);
        })
        .catch(() => {
          // Ignore font load errors; fallback metrics still work cleanly
        });
    }
    return () => {
      cancelled = true;
    };
  }, []);

  const names = useMemo(() => parseNames(rawInput), [rawInput]);

  const layout = useMemo(() => {
    void fontReadyTick;
    return buildDocumentLayout(names, config);
  }, [names, config, fontReadyTick]);

  // Clamp active preview page when totalPages shrinks
  const safePageNumber = useMemo(() => {
    if (layout.totalPages <= 0) return 1;
    return Math.min(Math.max(1, currentPage), layout.totalPages);
  }, [currentPage, layout.totalPages]);

  const activePage = layout.pages[safePageNumber - 1] ?? null;

  const canExport = layout.metrics.isValid && layout.totalLabels > 0 && exportingType === null;

  const handleUpdateConfig = (partial: Partial<PrintConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
    setStatusMessage(null);
  };

  const handleChangeCopies = (copies: number) => {
    setConfig((prev) => ({ ...prev, copiesPerName: clampCopiesPerName(copies) }));
    setStatusMessage(null);
  };

  const handleShuffleThemes = () => {
    setConfig((prev) => ({
      ...prev,
      themeMode: 'random',
      shuffleSeed: Math.floor(Math.random() * 9000000) + 1000,
    }));
  };

  const handleResetLabelSize = () => {
    setConfig((prev) => ({
      ...prev,
      labelWidthCm: 5,
      labelHeightCm: 3.5,
    }));
  };

  const handleJumpMobile = (target: 'input' | 'preview') => {
    setMobileFocus(target);
    const node = target === 'input' ? inputSectionRef.current : previewSectionRef.current;
    if (node && typeof node.scrollIntoView === 'function') {
      node.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleExportPdf = async () => {
    if (!canExport) return;
    setExportingType('pdf');
    setStatusMessage(null);
    try {
      const filename = await exportLayoutToPdf(layout, config);
      setStatusMessage({
        type: 'success',
        kind: 'pdf',
        filename,
        labels: layout.totalLabels,
        pages: layout.totalPages,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        kind: 'pdf',
        customMessage: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setExportingType(null);
    }
  };

  const handleExportDocx = async () => {
    if (!canExport) return;
    setExportingType('docx');
    setStatusMessage(null);
    try {
      const filename = await exportLayoutToDocx(layout, config);
      setStatusMessage({
        type: 'success',
        kind: 'docx',
        filename,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        kind: 'docx',
        customMessage: err instanceof Error ? err.message : undefined,
      });
    } finally {
      setExportingType(null);
    }
  };

  const getLocalizedValidationMessage = (issue: ValidationIssue): string => {
    switch (issue.code) {
      case 'min_label_size':
        return t.validationMinLabel;
      case 'negative_margin':
        return t.validationNegMargin;
      case 'negative_gap':
        return t.validationNegGap;
      case 'margin_too_large':
        return t.validationMarginTooLarge(
          config.paperSize,
          layout.metrics.paperWidthMm,
          layout.metrics.paperHeightMm
        );
      case 'label_does_not_fit':
        return t.validationLabelNoFit(
          config.labelWidthCm,
          config.labelHeightCm,
          config.paperSize,
          config.orientation === 'portrait' ? t.portrait : t.landscape
        );
      default:
        return issue.message;
    }
  };

  const resolvedStatusText = statusMessage
    ? statusMessage.type === 'success'
      ? statusMessage.kind === 'pdf'
        ? t.pdfSuccess(statusMessage.filename, statusMessage.labels, statusMessage.pages)
        : t.docxSuccess(statusMessage.filename)
      : statusMessage.customMessage ||
        (statusMessage.kind === 'pdf' ? t.pdfErrorFallback : t.docxErrorFallback)
    : null;

  const orientationLabel = config.orientation === 'portrait' ? t.portrait : t.landscape;

  return (
    <div className="app-shell">
      {/* Sticky Top Header — responsive across phone, tablet, laptop & desktop */}
      <header className="app-header">
        <div className="header-inner">
          <div className="brand-group">
            <div className="brand-mark" aria-hidden="true">
              <img
                src="/icons/puffy/17_graduation_cap.png"
                alt=""
                className="puffy-brand-icon"
              />
            </div>
            <div className="brand-text">
              <h1 className="brand-title">NameTag Generator</h1>
              <p className="brand-subtitle">
                <ScrambleText text={t.brandSubtitle} />
              </p>
            </div>
          </div>

          <div className="header-lang-slot">
            <LanguageSwitcher />
          </div>

          <div className="header-actions">
            <button
              id="btn-download-pdf"
              type="button"
              className="btn btn-primary"
              onClick={handleExportPdf}
              disabled={!canExport}
              title={
                layout.totalLabels === 0 ? t.tooltipEnterNamesFirst : t.tooltipDownloadPdf
              }
            >
              {exportingType === 'pdf' ? (
                <Loader2 size={15} className="spinner" />
              ) : (
                <Download size={15} />
              )}
              <ScrambleText
                text={exportingType === 'pdf' ? t.generatingPdf : t.downloadPdf}
              />
            </button>

            <button
              id="btn-download-docx"
              type="button"
              className="btn btn-secondary"
              onClick={handleExportDocx}
              disabled={!canExport}
              title={
                layout.totalLabels === 0 ? t.tooltipEnterNamesFirst : t.tooltipDownloadDocx
              }
            >
              {exportingType === 'docx' ? (
                <Loader2 size={15} className="spinner" />
              ) : (
                <FileText size={15} />
              )}
              <ScrambleText
                text={exportingType === 'docx' ? t.generatingDocx : t.downloadDocx}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Tablet Quick Jump Bar (< 1024px) */}
      <nav id="mobile-quick-nav" className="mobile-quick-nav" aria-label="Quick navigation">
        <button
          type="button"
          className={`mobile-nav-btn ${mobileFocus === 'input' ? 'active' : ''}`}
          onClick={() => handleJumpMobile('input')}
        >
          <SlidersHorizontal size={14} />
          <ScrambleText text={t.mobileNavInput} />
        </button>
        <button
          type="button"
          className={`mobile-nav-btn ${mobileFocus === 'preview' ? 'active' : ''}`}
          onClick={() => handleJumpMobile('preview')}
        >
          <Eye size={14} />
          <ScrambleText text={t.mobileNavPreview(layout.totalLabels)} />
        </button>
      </nav>

      {/* Main Responsive Workspace */}
      <main className="workspace-grid">
        <aside ref={inputSectionRef} className="sidebar-column">
          <NameInputPanel
            rawInput={rawInput}
            copiesPerName={config.copiesPerName}
            onChangeInput={(val) => {
              setRawInput(val);
              setStatusMessage(null);
            }}
            onChangeCopies={handleChangeCopies}
            onFillSample={() => {
              setRawInput(t.sampleNames.join('\n'));
              setCurrentPage(1);
              setStatusMessage(null);
            }}
            onClear={() => {
              setRawInput('');
              setCurrentPage(1);
              setStatusMessage(null);
            }}
            layout={layout}
          />

          <ConfigPanel
            config={config}
            onUpdateConfig={handleUpdateConfig}
            onShuffleThemes={handleShuffleThemes}
            onResetLabelSize={handleResetLabelSize}
          />
        </aside>

        {/* Live Print Preview Column (sticky on desktop for instant feedback) */}
        <section
          ref={previewSectionRef}
          className="preview-column"
          aria-label={t.previewSectionAria}
        >
          {/* Preview Toolbar */}
          <div className="preview-toolbar">
            <div className="spec-pills">
              <span className="spec-pill">
                <img
                  src="/icons/puffy/06_compass_navigate.png"
                  alt=""
                  className="puffy-pill-icon"
                  aria-hidden="true"
                />
                <ScrambleText
                  text={`${config.paperSize} ${orientationLabel} (${layout.metrics.paperWidthMm} × ${layout.metrics.paperHeightMm} mm)`}
                />
              </span>
              <span className="spec-pill">
                <ScrambleText
                  text={`${t.labelShort} ${layout.metrics.labelWidthMm} × ${layout.metrics.labelHeightMm} mm`}
                />
              </span>
              <span className="spec-pill spec-pill-accent">
                <ScrambleText text={t.copiesPill(layout.copiesPerName)} />
              </span>
              {layout.metrics.isValid && (
                <span className="spec-pill">
                  <ScrambleText
                    text={`${t.gridWord} ${layout.metrics.columns} × ${layout.metrics.rows} (${layout.metrics.capacityPerPage}/${t.perPageUnit})`}
                  />
                </span>
              )}
            </div>

            <div className="preview-controls">
              <label className="toggle-label" htmlFor="toggle-guides">
                <input
                  id="toggle-guides"
                  type="checkbox"
                  checked={showGuides}
                  onChange={(e) => setShowGuides(e.target.checked)}
                />
                <ScrambleText text={t.showGuides} />
              </label>

              {layout.totalPages > 1 && (
                <div className="pager" aria-label={t.pagerAria}>
                  <button
                    id="btn-prev-page"
                    type="button"
                    className="pager-btn"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safePageNumber <= 1}
                    aria-label={t.prevPageAria}
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <span id="pager-indicator" className="pager-text">
                    <ScrambleText text={t.pageIndicator(safePageNumber, layout.totalPages)} />
                  </span>
                  <button
                    id="btn-next-page"
                    type="button"
                    className="pager-btn"
                    onClick={() => setCurrentPage((p) => Math.min(layout.totalPages, p + 1))}
                    disabled={safePageNumber >= layout.totalPages}
                    aria-label={t.nextPageAria}
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Export Status Toast */}
          {statusMessage && resolvedStatusText && (
            <div
              className={`banner ${
                statusMessage.type === 'success' ? 'banner-success' : 'banner-danger'
              }`}
              role="status"
            >
              {statusMessage.type === 'success' ? (
                <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              ) : (
                <XCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              )}
              <div className="banner-content">
                <ScrambleText text={resolvedStatusText} />
              </div>
            </div>
          )}

          {/* Layout Configuration Validation Errors */}
          {!layout.metrics.isValid && (
            <div className="banner banner-danger" role="alert">
              <XCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <div className="banner-content">
                <div className="banner-title">
                  <ScrambleText text={t.invalidConfigTitle} />
                </div>
                {layout.metrics.issues.map((issue, idx) => (
                  <div key={idx}>
                    <ScrambleText text={getLocalizedValidationMessage(issue)} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Text Overflow Warning */}
          {layout.overflowCount > 0 && (
            <div className="banner banner-warning" role="alert">
              <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <div className="banner-content">
                <div className="banner-title">
                  <ScrambleText text={t.overflowTitle(layout.overflowCount)} />
                </div>
                <div>
                  <ScrambleText text={t.overflowPrefix} />{' '}
                  <strong>
                    {layout.overflowNames.slice(0, 3).join(', ')}
                    {layout.overflowNames.length > 3 ? (
                      <ScrambleText text={t.overflowMore(layout.overflowNames.length - 3)} />
                    ) : (
                      ''
                    )}
                  </strong>
                  <ScrambleText text={t.overflowSuffix} />
                </div>
              </div>
            </div>
          )}

          {/* Paper Preview Canvas */}
          <div className="paper-stage">
            {layout.totalLabels === 0 ? (
              <div className="empty-state" id="empty-state">
                <div className="empty-icon" aria-hidden="true">
                  <img
                    src="/icons/puffy/03_trophy_win.png"
                    alt=""
                    className="puffy-empty-icon"
                  />
                </div>
                <h3 className="empty-title">
                  <ScrambleText text={t.emptyTitle} />
                </h3>
                <p className="empty-desc">
                  <ScrambleText text={t.emptyDesc} />
                </p>
                <button
                  id="btn-empty-fill-sample"
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setRawInput(t.sampleNames.join('\n'));
                    setCurrentPage(1);
                  }}
                >
                  <Sparkles size={15} />
                  <ScrambleText text={t.emptyCta} />
                </button>
              </div>
            ) : !layout.metrics.isValid || !activePage ? (
              <div className="empty-state">
                <h3 className="empty-title">
                  <ScrambleText text={t.invalidLayoutTitle} />
                </h3>
                <p className="empty-desc">
                  <ScrambleText text={t.invalidLayoutDesc} />
                </p>
              </div>
            ) : (
              <>
                <NametagSheetPreview
                  page={activePage}
                  metrics={layout.metrics}
                  config={config}
                  showGuides={showGuides}
                />
                <p className="print-tip">
                  <ScrambleText text={t.printTipPrefix} />{' '}
                  <strong>
                    <ScrambleText text={t.printTipScale} />
                  </strong>{' '}
                  <ScrambleText text={t.printTipMiddle} />{' '}
                  <strong>
                    {config.labelWidthCm} × {config.labelHeightCm}{' '}
                    <ScrambleText text={t.printTipUnit} />
                  </strong>
                </p>
              </>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
