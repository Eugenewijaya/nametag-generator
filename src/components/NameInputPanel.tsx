import React from 'react';
import { ClipboardList, Sparkles, Trash2 } from 'lucide-react';
import type { DocumentLayout } from '../types/nametag';

interface NameInputPanelProps {
  rawInput: string;
  onChangeInput: (value: string) => void;
  onFillSample: () => void;
  onClear: () => void;
  layout: DocumentLayout;
}

export const NameInputPanel: React.FC<NameInputPanelProps> = ({
  rawInput,
  onChangeInput,
  onFillSample,
  onClear,
  layout,
}) => {
  const hasText = rawInput.trim().length > 0;

  return (
    <section className="panel" aria-labelledby="input-section-heading">
      <div className="panel-header">
        <div className="panel-title-group">
          <ClipboardList size={16} />
          <h2 id="input-section-heading" className="panel-title">
            Daftar Nama
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            id="btn-fill-sample"
            type="button"
            className="btn btn-ghost"
            onClick={onFillSample}
            title="Isi dengan daftar contoh nama"
          >
            <Sparkles size={14} />
            Isi Contoh
          </button>
          <button
            id="btn-clear-input"
            type="button"
            className="btn btn-danger-ghost"
            onClick={onClear}
            disabled={!hasText}
            title="Hapus semua nama"
          >
            <Trash2 size={14} />
            Hapus
          </button>
        </div>
      </div>

      <div className="panel-body">
        <textarea
          id="names-textarea"
          className="name-textarea"
          value={rawInput}
          onChange={(e) => onChangeInput(e.target.value)}
          placeholder={
            'Masukkan satu nama per baris...\n\nContoh:\nAndi Pratama\nBudi Santoso\nCitra Maharani\nDewi Anggraini\n\nMendukung copy-paste langsung dari Excel atau Google Sheets.'
          }
          spellCheck={false}
          aria-label="Daftar nama satu per baris"
        />

        <p className="input-helper">
          Satu baris = satu label. Baris kosong &amp; spasi berlebih dibersihkan otomatis.
        </p>

        <div className="stats-grid" aria-label="Ringkasan jumlah label dan halaman">
          <div className="stat-box">
            <span id="stat-total-names" className="stat-value">
              {layout.names.length}
            </span>
            <span className="stat-label">Nama</span>
          </div>
          <div className="stat-box">
            <span id="stat-total-labels" className="stat-value">
              {layout.totalLabels}
            </span>
            <span className="stat-label">Label</span>
          </div>
          <div className="stat-box">
            <span id="stat-capacity" className="stat-value">
              {layout.metrics.capacityPerPage}
            </span>
            <span className="stat-label">Per Hal.</span>
          </div>
          <div className="stat-box">
            <span id="stat-total-pages" className="stat-value">
              {layout.totalPages}
            </span>
            <span className="stat-label">Halaman</span>
          </div>
        </div>
      </div>
    </section>
  );
};
