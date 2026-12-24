// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { I18nProvider } from '../i18n/I18nContext';

// Enable React 19 act() environment in Vitest
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Language Switcher, Scramble Text, Smart Tools, Interactive Preview & Mobile Tabs (UI)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    window.localStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.restoreAllMocks();
  });

  it('supports interactive empty state, auto-2x copies, clickable label theme popover, progressive advanced settings, mobile tabs & ID/EN/zh-CN scramble', () => {
    let nowMs = 1000;
    let nextRafId = 1;
    const rafQueue = new Map<number, FrameRequestCallback>();

    vi.spyOn(performance, 'now').mockImplementation(() => nowMs);
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      const id = nextRafId++;
      rafQueue.set(id, cb);
      return id;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => {
      rafQueue.delete(id);
    });

    const flushRafAt = (timeMs: number) => {
      nowMs = timeMs;
      const pending = Array.from(rafQueue.entries());
      rafQueue.clear();
      act(() => {
        for (const [, cb] of pending) {
          cb(nowMs);
        }
      });
    };

    act(() => {
      root.render(
        <I18nProvider>
          <App />
        </I18nProvider>
      );
    });

    const heading = () => container.querySelector('#input-section-heading')!;
    const themeHeading = () => container.querySelector('#theme-section-heading')!;
    const btnEn = container.querySelector('#btn-lang-en') as HTMLButtonElement;
    const btnZh = container.querySelector('#btn-lang-zh-cn') as HTMLButtonElement;
    const btnId = container.querySelector('#btn-lang-id') as HTMLButtonElement;

    // 1. Visual empty state renders 4 mini stickers & Advanced Settings starts collapsed (progressive disclosure)
    expect(container.querySelectorAll('.mini-sticker').length).toBe(4);
    const btnAdvanced = container.querySelector('#btn-toggle-advanced') as HTMLButtonElement;
    expect(btnAdvanced.getAttribute('aria-expanded')).toBe('false');
    act(() => {
      btnAdvanced.click();
    });
    expect(btnAdvanced.getAttribute('aria-expanded')).toBe('true');

    // 2. Fill 12 sample names -> auto-2x generates 24 kawaii SVG labels + saves draft in localStorage
    const btnSample = container.querySelector('#btn-fill-sample') as HTMLButtonElement;
    act(() => {
      btnSample.click();
    });
    expect(container.querySelector('#stat-total-names')?.textContent).toBe('12');
    expect(container.querySelector('#stat-total-labels')?.textContent).toBe('24');
    expect(container.querySelector('#draft-saved-badge')).toBeTruthy();
    expect(window.localStorage.getItem('nametag_generator_draft_v1')).toBeTruthy();

    // Verify web UI uses 3D puffy PNGs while kids nametags keep original kawaii SVGs
    expect(container.querySelectorAll('img[src^="/icons/puffy/"]').length).toBeGreaterThanOrEqual(4);
    expect(container.querySelectorAll('.paper-sheet-svg svg[viewBox="0 0 80 80"]').length).toBe(24);

    // 3. Click first label on preview sheet -> opens LabelThemePopover -> customize to happy-dino -> reset
    const firstSvgLabel = container.querySelector('.svg-label-group') as SVGGElement;
    act(() => {
      firstSvgLabel.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(container.querySelector('#label-theme-popover')).toBeTruthy();

    const pickDino = container.querySelector('#popover-theme-happy-dino') as HTMLButtonElement;
    act(() => {
      pickDino.click();
    });
    expect(container.querySelector('#btn-reset-single-theme')).toBeTruthy();

    // 4. Mobile 3-tab switcher updates data-mobile-tab cleanly
    const workspace = container.querySelector('.workspace-grid')!;
    const tabPreview = container.querySelector('#tab-mobile-preview') as HTMLButtonElement;
    act(() => {
      tabPreview.click();
    });
    expect(workspace.getAttribute('data-mobile-tab')).toBe('preview');

    // 5. Copies customization (1x -> 12 labels, 3x -> 36 labels across 2 pages)
    const btn1x = container.querySelector('#btn-copies-1') as HTMLButtonElement;
    const btn3x = container.querySelector('#btn-copies-3') as HTMLButtonElement;
    act(() => {
      btn1x.click();
    });
    expect(container.querySelector('#stat-total-labels')?.textContent).toBe('12');

    act(() => {
      btn3x.click();
    });
    expect(container.querySelector('#stat-total-labels')?.textContent).toBe('36');
    expect(container.querySelector('#stat-total-pages')?.textContent).toBe('2');

    // 6. Language switch ID -> EN -> zh-CN -> ID with active scramble glyphs
    act(() => {
      btnEn.click();
    });
    flushRafAt(1080);
    expect(container.querySelectorAll('.scramble-glyphs').length).toBeGreaterThan(0);

    flushRafAt(2000);
    expect(container.querySelectorAll('.scramble-glyphs').length).toBe(0);
    expect(heading().textContent).toBe('Name List');
    expect(themeHeading().textContent).toBe('Paper & Themes');
    expect(document.documentElement.lang).toBe('en');

    nowMs = 2100;
    act(() => {
      btnZh.click();
    });
    flushRafAt(2180);
    expect(container.querySelectorAll('.scramble-glyphs').length).toBeGreaterThan(0);

    flushRafAt(3200);
    expect(container.querySelectorAll('.scramble-glyphs').length).toBe(0);
    expect(heading().textContent).toBe('姓名列表');
    expect(themeHeading().textContent).toBe('纸张与主题');
    expect(container.querySelector('#btn-download-pdf')?.textContent).toContain('下载 PDF');
    expect(container.querySelector('#btn-theme-backpack')?.textContent).toContain('紫色书包');
    expect(document.documentElement.lang).toBe('zh-CN');

    nowMs = 3300;
    act(() => {
      btnId.click();
    });
    flushRafAt(4500);
    expect(heading().textContent).toBe('Daftar Nama');
    expect(document.documentElement.lang).toBe('id');
  });
});
