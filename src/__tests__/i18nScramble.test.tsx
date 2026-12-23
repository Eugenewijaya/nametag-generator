// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { I18nProvider } from '../i18n/I18nContext';

// Enable React 19 act() environment in Vitest
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Language Switcher, Scramble Text & Auto-2x Copies (UI)', () => {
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

  it('switches ID -> EN -> zh-CN -> ID with scramble frames and supports auto-2x + customizable copies', () => {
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

    expect(btnId).toBeTruthy();
    expect(btnEn).toBeTruthy();
    expect(btnZh).toBeTruthy();
    expect(heading().textContent).toBe('Daftar Nama');
    expect(document.documentElement.lang).toBe('id');

    // Fill 12 sample names -> default copiesPerName is 2, so 12 names auto-generate 24 labels!
    const btnSample = container.querySelector('#btn-fill-sample') as HTMLButtonElement;
    act(() => {
      btnSample.click();
    });
    expect(container.querySelector('#stat-total-names')?.textContent).toBe('12');
    expect(container.querySelector('#stat-total-labels')?.textContent).toBe('24');

    // Verify web UI uses 3D puffy icons from /icons/puffy/ while kids nametags keep original kawaii SVGs
    const webPuffyImgs = container.querySelectorAll('img[src^="/icons/puffy/"]');
    expect(webPuffyImgs.length).toBeGreaterThanOrEqual(4);
    expect(container.querySelectorAll('.paper-sheet-svg svg[viewBox="0 0 80 80"]').length).toBe(24);
    expect(container.querySelectorAll('.paper-sheet-svg image').length).toBe(0);

    // Switch copies to 1x -> 12 labels; switch to 3x -> 36 labels (2 pages on A4 Portrait!)
    const btn1x = container.querySelector('#btn-copies-1') as HTMLButtonElement;
    const btn3x = container.querySelector('#btn-copies-3') as HTMLButtonElement;
    act(() => {
      btn1x.click();
    });
    expect(container.querySelector('#stat-total-labels')?.textContent).toBe('12');
    expect(container.querySelector('#stat-total-pages')?.textContent).toBe('1');

    act(() => {
      btn3x.click();
    });
    expect(container.querySelector('#stat-total-labels')?.textContent).toBe('36');
    expect(container.querySelector('#stat-total-pages')?.textContent).toBe('2');

    // Switch to English -> verify mid-transition scramble glyphs appear, then resolve cleanly
    act(() => {
      btnEn.click();
    });
    flushRafAt(1080);
    expect(container.querySelectorAll('.scramble-glyphs').length).toBeGreaterThan(0);

    flushRafAt(2000);
    expect(container.querySelectorAll('.scramble-glyphs').length).toBe(0);
    expect(heading().textContent).toBe('Name List');
    expect(themeHeading().textContent).toBe('NameTag Themes');
    expect(document.documentElement.lang).toBe('en');

    // Switch to Simplified Chinese (zh-CN) -> verify scramble + final Simplified Chinese UI
    nowMs = 2100;
    act(() => {
      btnZh.click();
    });
    flushRafAt(2180);
    expect(container.querySelectorAll('.scramble-glyphs').length).toBeGreaterThan(0);

    flushRafAt(3200);
    expect(container.querySelectorAll('.scramble-glyphs').length).toBe(0);
    expect(heading().textContent).toBe('姓名列表');
    expect(themeHeading().textContent).toBe('姓名贴主题');
    expect(container.querySelector('#btn-download-pdf')?.textContent).toContain('下载 PDF');
    expect(container.querySelector('#btn-theme-backpack')?.textContent).toContain('紫色书包');
    expect(document.documentElement.lang).toBe('zh-CN');

    // Switch back to Indonesian
    nowMs = 3300;
    act(() => {
      btnId.click();
    });
    flushRafAt(4500);
    expect(heading().textContent).toBe('Daftar Nama');
    expect(document.documentElement.lang).toBe('id');
  });
});
