import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  Loader2,
  Printer,
  Sparkles,
  Tag,
  XCircle,
} from 'lucide-react';
import { ConfigPanel } from './components/ConfigPanel';
import { NameInputPanel } from './components/NameInputPanel';
import { NametagSheetPreview } from './components/NametagSheetPreview';
import { buildDocumentLayout, DEFAULT_PRINT_CONFIG, parseNames } from './engine/layout';
import { exportLayoutToDocx } from './exporters/docxExporter';
import { exportLayoutToPdf } from './exporters/pdfExporter';
import type { PrintConfig } from './types/nametag';

const SAMPLE_NAMES_TEXT = [
  'Andi Pratama',
  'Budi Santoso',
  'Citra Maharani',
  'Dewi Anggraini',
  'Eko Nugroho',
  'Fajar Ramadhan',
  'Gita Permata',
  'Hana Salsabila',
  'Irfan Hakim',
  'Kirana Putri',
  'Lutfi Hidayat',
  'Muhammad Fathan Alfarizi',
].join('\n');

interface StatusMessage {
  type: 'success' | 'error';
  text: string;
}

export function App() {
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

  const canExport =
    layout.metrics.isValid && layout.totalLabels > 0 && exportingType === null;

  const handleUpdateConfig = (partial: Partial<PrintConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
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

  const handleExportPdf = async () => {
    if (!canExport) return;
    setExportingType('pdf');
    setStatusMessage(null);
    try {
      const filename = await exportLayoutToPdf(layout, config);
      setStatusMessage({
        type: 'success',
        text: `PDF berhasil diunduh (${filename}) — ${layout.totalLabels} label, ${layout.totalPages} halaman.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membuat file PDF.';
      setStatusMessage({ type: 'error', text: msg });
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
        text: `DOCX berhasil diunduh (${filename}) — siap dibuka & diedit di Microsoft Word.`,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membuat file DOCX.';
      setStatusMessage({ type: 'error', text: msg });
    } finally {
      setExportingType(null);
    }
  };

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="app-header">
        <div className="header-inner">
          <div className="brand-group">
            <div className="brand-mark" aria-hidden="true">
              <Tag size={19} />
            </div>
            <div>
              <h1 className="brand-title">NameTag Generator</h1>
              <p className="brand-subtitle">
                Buat &amp; cetak label nama massal presisi 5 × 3,5 cm — PDF &amp; DOCX langsung di browser
              </p>
            </div>
          </div>

          <div className="header-actions">
            <button
              id="btn-download-pdf"
              type="button"
              className="btn btn-primary"
              onClick={handleExportPdf}
              disabled={!canExport}
              title={
                layout.totalLabels === 0
                  ? 'Masukkan daftar nama terlebih dahulu'
                  : 'Unduh dokumen PDF siap cetak presisi'
              }
            >
              {exportingType === 'pdf' ? (
                <Loader2 size={15} className="spinner" />
              ) : (
                <Download size={15} />
              )}
              {exportingType === 'pdf' ? 'Membuat PDF...' : 'Download PDF'}
            </button>

            <button
              id="btn-download-docx"
              type="button"
              className="btn btn-secondary"
              onClick={handleExportDocx}
              disabled={!canExport}
              title={
                layout.totalLabels === 0
                  ? 'Masukkan daftar nama terlebih dahulu'
                  : 'Unduh dokumen Microsoft Word (.docx)'
              }
            >
              {exportingType === 'docx' ? (
                <Loader2 size={15} className="spinner" />
              ) : (
                <FileText size={15} />
              )}
              {exportingType === 'docx' ? 'Membuat DOCX...' : 'Download DOCX'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Two-Column Workspace */}
      <main className="workspace-grid">
        <aside className="sidebar-column">
          <NameInputPanel
            rawInput={rawInput}
            onChangeInput={(val) => {
              setRawInput(val);
              setStatusMessage(null);
            }}
            onFillSample={() => {
              setRawInput(SAMPLE_NAMES_TEXT);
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

        {/* Live Print Preview Column */}
        <section className="preview-column" aria-label="Pratinjau Cetak">
          {/* Preview Toolbar */}
          <div className="preview-toolbar">
            <div className="spec-pills">
              <span className="spec-pill">
                <Printer size={13} />
                {config.paperSize}{' '}
                {config.orientation === 'portrait' ? 'Portrait' : 'Landscape'} (
                {layout.metrics.paperWidthMm} × {layout.metrics.paperHeightMm} mm)
              </span>
              <span className="spec-pill">
                Label {layout.metrics.labelWidthMm} × {layout.metrics.labelHeightMm} mm
              </span>
              {layout.metrics.isValid && (
                <span className="spec-pill">
                  Grid {layout.metrics.columns} × {layout.metrics.rows} ({layout.metrics.capacityPerPage}/hal)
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
                Garis bantu
              </label>

              {layout.totalPages > 1 && (
                <div className="pager" aria-label="Navigasi halaman pratinjau">
                  <button
                    id="btn-prev-page"
                    type="button"
                    className="pager-btn"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safePageNumber <= 1}
                    aria-label="Halaman sebelumnya"
                  >
                    <ChevronLeft size={15} />
                  </button>
                  <span id="pager-indicator" className="pager-text">
                    Hal. {safePageNumber} / {layout.totalPages}
                  </span>
                  <button
                    id="btn-next-page"
                    type="button"
                    className="pager-btn"
                    onClick={() =>
                      setCurrentPage((p) => Math.min(layout.totalPages, p + 1))
                    }
                    disabled={safePageNumber >= layout.totalPages}
                    aria-label="Halaman berikutnya"
                  >
                    <ChevronRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Export Status Toast */}
          {statusMessage && (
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
              <div className="banner-content">{statusMessage.text}</div>
            </div>
          )}

          {/* Layout Configuration Validation Errors */}
          {!layout.metrics.isValid && (
            <div className="banner banner-danger" role="alert">
              <XCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
              <div className="banner-content">
                <div className="banner-title">Konfigurasi cetak tidak valid</div>
                {layout.metrics.issues.map((issue, idx) => (
                  <div key={idx}>{issue.message}</div>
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
                  {layout.overflowCount} nama terlalu panjang untuk ukuran label saat ini
                </div>
                <div>
                  Nama tetap ditampilkan utuh tanpa dipotong (ditandai garis putus-putus oranye):{' '}
                  <strong>
                    {layout.overflowNames.slice(0, 3).join(', ')}
                    {layout.overflowNames.length > 3
                      ? ` (+${layout.overflowNames.length - 3} lainnya)`
                      : ''}
                  </strong>
                  . Pertimbangkan memperpendek nama atau mengaktifkan mode font Otomatis.
                </div>
              </div>
            </div>
          )}

          {/* Paper Preview Canvas */}
          <div className="paper-stage">
            {layout.totalLabels === 0 ? (
              <div className="empty-state" id="empty-state">
                <div className="empty-icon">
                  <Tag size={22} />
                </div>
                <h3 className="empty-title">Belum ada nama dimasukkan</h3>
                <p className="empty-desc">
                  Ketik atau tempel (paste) daftar nama dari Excel / Google Sheets di panel kiri
                  untuk melihat pratinjau label 5 × 3,5 cm secara real-time.
                </p>
                <button
                  id="btn-empty-fill-sample"
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setRawInput(SAMPLE_NAMES_TEXT);
                    setCurrentPage(1);
                  }}
                >
                  <Sparkles size={15} />
                  Coba Contoh 12 Nama
                </button>
              </div>
            ) : !layout.metrics.isValid || !activePage ? (
              <div className="empty-state">
                <h3 className="empty-title">Layout tidak dapat ditampilkan</h3>
                <p className="empty-desc">
                  Periksa kembali pengaturan margin, ukuran label, atau ukuran kertas pada panel
                  kiri agar minimal 1 label muat di halaman.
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
                  Tips cetak presisi: Saat mencetak file PDF, pastikan skala print diatur ke{' '}
                  <strong>100% / Actual Size</strong> agar dimensi fisik label tetap tepat{' '}
                  <strong>
                    {config.labelWidthCm} × {config.labelHeightCm} cm
                  </strong>
                  .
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
