import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileText,
  ListChecks,
  Loader2,
  MousePointerClick,
  Printer,
  Scissors,
  Shuffle,
  SlidersHorizontal,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ConfigPanel } from './components/ConfigPanel';
import { EmptyStateHero } from './components/EmptyStateHero';
import { LabelThemePopover } from './components/LabelThemePopover';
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
import {
  cleanWhatsAppAndFormatNames,
  deduplicateNamesText,
  findDuplicateNames,
  parseCsvOrTextFile,
} from './engine/nameTools';
import { exportLayoutToDocx } from './exporters/docxExporter';
import { exportLayoutToPdf, printLayoutPdf } from './exporters/pdfExporter';
import { useI18n } from './i18n/useI18n';
import type { PrintConfig, ValidationIssue } from './types/nametag';

const DRAFT_STORAGE_KEY = 'nametag_generator_draft_v1';

type MobileTab = 'names' | 'style' | 'preview';

type StatusMessage =
  | { type: 'success'; kind: 'pdf'; filename: string; labels: number; pages: number }
  | { type: 'success'; kind: 'docx'; filename: string }
  | { type: 'success'; kind: 'cleaned'; count: number }
  | { type: 'success'; kind: 'imported'; count: number; filename: string }
  | { type: 'error'; kind: 'pdf' | 'docx' | 'import'; customMessage?: string };

interface SavedDraft {
  rawInput: string;
  config: Partial<PrintConfig>;
}

function loadSavedDraft(): SavedDraft | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedDraft;
    if (typeof parsed?.rawInput === 'string') {
      return parsed;
    }
  } catch {
    // Ignore invalid storage entries
  }
  return null;
}

export function App() {
  const { t } = useI18n();
  const initialDraft = useMemo(() => loadSavedDraft(), []);

  const [rawInput, setRawInput] = useState<string>(() => initialDraft?.rawInput ?? '');
  const [config, setConfig] = useState<PrintConfig>(() => ({
    ...DEFAULT_PRINT_CONFIG,
    ...(initialDraft?.config ?? {}),
    themeOverrides: initialDraft?.config?.themeOverrides ?? {},
    shuffleSeed:
      initialDraft?.config?.shuffleSeed ?? Math.floor(Math.random() * 900000) + 100000,
  }));
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [selectedLabelIndex, setSelectedLabelIndex] = useState<number | null>(null);
  const [fontReadyTick, setFontReadyTick] = useState<number>(0);
  const [exportingType, setExportingType] = useState<'pdf' | 'docx' | 'print' | null>(null);
  const [statusMessage, setStatusMessage] = useState<StatusMessage | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>('names');
  const hasSavedDraft = rawInput.trim().length > 0;

  const fileInputRef = useRef<HTMLInputElement | null>(null);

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

  // Auto-save draft (names + print config) locally in browser so refreshes never lose work
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      if (!rawInput.trim()) {
        window.localStorage.removeItem(DRAFT_STORAGE_KEY);
        return;
      }
      const payload: SavedDraft = { rawInput, config };
      window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore quota/private-mode storage errors
    }
  }, [rawInput, config]);

  const names = useMemo(() => parseNames(rawInput), [rawInput]);
  const duplicates = useMemo(() => findDuplicateNames(names), [names]);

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

  const selectedLabel = useMemo(() => {
    if (selectedLabelIndex === null || !activePage) return null;
    return activePage.labels.find((l) => l.index === selectedLabelIndex) ?? null;
  }, [selectedLabelIndex, activePage]);

  const canExport = layout.metrics.isValid && layout.totalLabels > 0 && exportingType === null;

  const handleUpdateConfig = (partial: Partial<PrintConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
    setStatusMessage(null);
  };

  const handleChangeCopies = (copies: number) => {
    setConfig((prev) => ({
      ...prev,
      copiesPerName: clampCopiesPerName(copies),
      themeOverrides: {},
    }));
    setSelectedLabelIndex(null);
    setStatusMessage(null);
  };

  const handleShuffleThemes = () => {
    setConfig((prev) => ({
      ...prev,
      themeMode: 'random',
      themeOverrides: {},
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

  const handleSelectSingleLabelTheme = (labelIndex: number, themeId: string) => {
    setConfig((prev) => ({
      ...prev,
      themeOverrides: { ...prev.themeOverrides, [labelIndex]: themeId },
    }));
  };

  const handleResetSingleLabelTheme = (labelIndex: number) => {
    setConfig((prev) => {
      const next = { ...prev.themeOverrides };
      delete next[labelIndex];
      return { ...prev, themeOverrides: next };
    });
  };

  const handleCleanList = () => {
    const res = cleanWhatsAppAndFormatNames(rawInput);
    setRawInput(res.cleanedText);
    setStatusMessage({ type: 'success', kind: 'cleaned', count: res.lineCount });
  };

  const handleRemoveDuplicates = () => {
    const deduped = deduplicateNamesText(rawInput);
    setRawInput(deduped);
    setStatusMessage(null);
  };

  const handleTriggerImport = () => {
    fileInputRef.current?.click();
  };

  const handleFileImported = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const imported = parseCsvOrTextFile(text);
      if (imported.length === 0) {
        setStatusMessage({ type: 'error', kind: 'import' });
        return;
      }
      setRawInput(imported.join('\n'));
      setCurrentPage(1);
      setSelectedLabelIndex(null);
      setStatusMessage({
        type: 'success',
        kind: 'imported',
        count: imported.length,
        filename: file.name,
      });
    } catch {
      setStatusMessage({ type: 'error', kind: 'import' });
    }
  };

  const handleFillSample = () => {
    setRawInput(t.sampleNames.join('\n'));
    setCurrentPage(1);
    setSelectedLabelIndex(null);
    setStatusMessage(null);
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

  const handlePrintDirect = async () => {
    if (!canExport) return;
    setExportingType('print');
    setStatusMessage(null);
    try {
      await printLayoutPdf(layout, config);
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
        : statusMessage.kind === 'docx'
          ? t.docxSuccess(statusMessage.filename)
          : statusMessage.kind === 'cleaned'
            ? t.cleanedStatus(statusMessage.count)
            : t.importedStatus(statusMessage.count, statusMessage.filename)
      : statusMessage.customMessage ||
        (statusMessage.kind === 'pdf'
          ? t.pdfErrorFallback
          : statusMessage.kind === 'docx'
            ? t.docxErrorFallback
            : t.importEmptyError)
    : null;

  const orientationLabel = config.orientation === 'portrait' ? t.portrait : t.landscape;

  return (
    <div className="app-shell">
      {/* Hidden file input for CSV / TXT roster import */}
      <input
        ref={fileInputRef}
        id="input-file-roster"
        type="file"
        accept=".csv,.txt,text/csv,text/plain"
        style={{ display: 'none' }}
        onChange={handleFileImported}
      />

      {/* Sticky Top Header — 1 clean row on mobile, full export controls + language switcher on desktop */}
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

          {/* Desktop Export Actions (on mobile <=960px these move to the thumb-friendly sticky bottom bar) */}
          <div className="header-actions desktop-export-actions">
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

      {/* True 3-Tab Native Navigation on Mobile & Tablet (<= 960px) */}
      <nav
        id="mobile-tabs"
        className="mobile-tabs"
        role="tablist"
        aria-label={t.mobileTabsAria}
      >
        <button
          id="tab-mobile-names"
          type="button"
          role="tab"
          aria-selected={mobileTab === 'names'}
          className={`mobile-tab-btn ${mobileTab === 'names' ? 'active' : ''}`}
          onClick={() => setMobileTab('names')}
        >
          <ListChecks size={15} />
          <ScrambleText text={t.mobileTabNames} />
        </button>

        <button
          id="tab-mobile-style"
          type="button"
          role="tab"
          aria-selected={mobileTab === 'style'}
          className={`mobile-tab-btn ${mobileTab === 'style' ? 'active' : ''}`}
          onClick={() => setMobileTab('style')}
        >
          <SlidersHorizontal size={15} />
          <ScrambleText text={t.mobileTabStyle} />
        </button>

        <button
          id="tab-mobile-preview"
          type="button"
          role="tab"
          aria-selected={mobileTab === 'preview'}
          className={`mobile-tab-btn ${mobileTab === 'preview' ? 'active' : ''}`}
          onClick={() => setMobileTab('preview')}
        >
          <Eye size={15} />
          <ScrambleText text={t.mobileTabPreview(layout.totalLabels)} />
        </button>
      </nav>

      {/* Main Responsive Workspace */}
      <main className="workspace-grid" data-mobile-tab={mobileTab}>
        <aside className="sidebar-column">
          <div className="mobile-pane mobile-pane-names">
            <NameInputPanel
              rawInput={rawInput}
              copiesPerName={config.copiesPerName}
              hasSavedDraft={hasSavedDraft}
              duplicates={duplicates}
              onChangeInput={(val) => {
                setRawInput(val);
                setSelectedLabelIndex(null);
                setStatusMessage(null);
              }}
              onChangeCopies={handleChangeCopies}
              onFillSample={handleFillSample}
              onCleanList={handleCleanList}
              onTriggerImport={handleTriggerImport}
              onRemoveDuplicates={handleRemoveDuplicates}
              onClear={() => {
                setRawInput('');
                setCurrentPage(1);
                setSelectedLabelIndex(null);
                setConfig((prev) => ({ ...prev, themeOverrides: {} }));
                setStatusMessage(null);
              }}
              layout={layout}
            />
          </div>

          <div className="mobile-pane mobile-pane-style">
            <ConfigPanel
              config={config}
              onUpdateConfig={handleUpdateConfig}
              onShuffleThemes={handleShuffleThemes}
              onResetLabelSize={handleResetLabelSize}
            />
          </div>
        </aside>

        {/* Interactive Live Preview Column */}
        <section
          className="preview-column mobile-pane mobile-pane-preview"
          aria-label={t.previewSectionAria}
        >
          {/* Preview Workspace Toolbar */}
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
              {/* Quick Shuffle right next to the sheet */}
              {layout.totalLabels > 0 && config.themeMode === 'random' && (
                <button
                  id="btn-preview-shuffle"
                  type="button"
                  className="btn btn-shuffle btn-compact"
                  onClick={handleShuffleThemes}
                  title={t.reshuffleTooltip}
                >
                  <Shuffle size={13} />
                  <ScrambleText text={t.reshuffle} />
                </button>
              )}

              {/* Direct Print button */}
              {layout.totalLabels > 0 && (
                <button
                  id="btn-print-direct"
                  type="button"
                  className="btn btn-secondary btn-compact"
                  onClick={handlePrintDirect}
                  disabled={!canExport}
                  title={t.tooltipPrintNow}
                >
                  {exportingType === 'print' ? (
                    <Loader2 size={13} className="spinner" />
                  ) : (
                    <Printer size={13} />
                  )}
                  <ScrambleText
                    text={exportingType === 'print' ? t.printingNow : t.printNow}
                  />
                </button>
              )}

              {/* Zoom Controls */}
              {layout.totalLabels > 0 && (
                <div className="zoom-group" role="group" aria-label="Zoom">
                  <button
                    id="btn-zoom-out"
                    type="button"
                    className="pager-btn"
                    onClick={() => setZoomPercent((z) => Math.max(70, z - 15))}
                    disabled={zoomPercent <= 70}
                    aria-label={t.zoomOutAria}
                  >
                    <ZoomOut size={14} />
                  </button>
                  <button
                    id="btn-zoom-reset"
                    type="button"
                    className="zoom-readout"
                    onClick={() => setZoomPercent(100)}
                    aria-label={t.zoomResetAria}
                  >
                    {zoomPercent}%
                  </button>
                  <button
                    id="btn-zoom-in"
                    type="button"
                    className="pager-btn"
                    onClick={() => setZoomPercent((z) => Math.min(160, z + 15))}
                    disabled={zoomPercent >= 160}
                    aria-label={t.zoomInAria}
                  >
                    <ZoomIn size={14} />
                  </button>
                </div>
              )}

              {/* Page Switcher */}
              {layout.totalPages > 1 && (
                <div className="pager" aria-label={t.pagerAria}>
                  <button
                    id="btn-prev-page"
                    type="button"
                    className="pager-btn"
                    onClick={() => {
                      setCurrentPage((p) => Math.max(1, p - 1));
                      setSelectedLabelIndex(null);
                    }}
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
                    onClick={() => {
                      setCurrentPage((p) => Math.min(layout.totalPages, p + 1));
                      setSelectedLabelIndex(null);
                    }}
                    disabled={safePageNumber >= layout.totalPages}
                    aria-label={t.nextPageAria}
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </div>

            {/* Secondary Sub-Bar: PDF Cut Lines, Guides & Click-to-Edit Hint */}
            <div className="preview-subbar">
              <div className="preview-toggles">
                <label className="toggle-label" htmlFor="toggle-cut-lines">
                  <input
                    id="toggle-cut-lines"
                    type="checkbox"
                    checked={config.includeCutLines}
                    onChange={(e) => handleUpdateConfig({ includeCutLines: e.target.checked })}
                  />
                  <Scissors size={13} />
                  <ScrambleText text={t.includeCutLines} />
                </label>

                <label className="toggle-label" htmlFor="toggle-guides">
                  <input
                    id="toggle-guides"
                    type="checkbox"
                    checked={showGuides}
                    onChange={(e) => setShowGuides(e.target.checked)}
                  />
                  <ScrambleText text={t.showGuides} />
                </label>
              </div>

              {layout.totalLabels > 0 && (
                <span className="click-hint">
                  <MousePointerClick size={13} />
                  <ScrambleText text={t.clickLabelHint} />
                </span>
              )}
            </div>
          </div>

          {/* Export / Action Status Toast */}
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

          {/* Per-Label Interactive Theme Picker Popover */}
          {selectedLabel && (
            <LabelThemePopover
              label={selectedLabel}
              onSelectTheme={handleSelectSingleLabelTheme}
              onResetTheme={handleResetSingleLabelTheme}
              onClose={() => setSelectedLabelIndex(null)}
            />
          )}

          {/* Paper Preview Canvas */}
          <div className="paper-stage">
            {layout.totalLabels === 0 ? (
              <EmptyStateHero
                onFillSample={() => {
                  handleFillSample();
                  setMobileTab('preview');
                }}
                onTriggerImport={handleTriggerImport}
              />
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
                  zoomPercent={zoomPercent}
                  selectedLabelIndex={selectedLabelIndex}
                  onSelectLabel={(idx) =>
                    setSelectedLabelIndex((cur) => (cur === idx ? null : idx))
                  }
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

      {/* Thumb-Friendly Sticky Bottom Action Bar on Mobile & Tablet (<= 960px) */}
      <div className="mobile-bottom-bar" aria-label="Export actions">
        <button
          id="btn-mobile-download-pdf"
          type="button"
          className="btn btn-primary"
          onClick={handleExportPdf}
          disabled={!canExport}
        >
          {exportingType === 'pdf' ? (
            <Loader2 size={16} className="spinner" />
          ) : (
            <Download size={16} />
          )}
          <ScrambleText text={exportingType === 'pdf' ? t.generatingPdf : t.downloadPdf} />
        </button>

        <button
          id="btn-mobile-download-docx"
          type="button"
          className="btn btn-secondary"
          onClick={handleExportDocx}
          disabled={!canExport}
        >
          {exportingType === 'docx' ? (
            <Loader2 size={16} className="spinner" />
          ) : (
            <FileText size={16} />
          )}
          <ScrambleText text={exportingType === 'docx' ? t.generatingDocx : t.downloadDocx} />
        </button>
      </div>
    </div>
  );
}

export default App;
