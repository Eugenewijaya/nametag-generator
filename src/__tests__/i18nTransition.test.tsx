// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { I18nProvider } from '../i18n/I18nContext';

// Enable React 19 act() environment in Vitest
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Language Fullscreen Curtain Transition, Smart Tools, Interactive Preview & Mobile Tabs (UI)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    window.localStorage.clear();
    vi.useFakeTimers();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('supports interactive empty state, auto-2x copies, clickable label theme popover, progressive advanced settings, mobile tabs & fullscreen curtain ID/EN/zh-CN transition', async () => {
    act(() => {
      root.render(
        <I18nProvider>
          <App />
        </I18nProvider>
      );
    });

    const heading = () => container.querySelector('#input-section-heading')!;
    const themeHeading = () => container.querySelector('#theme-section-heading')!;
    const overlay = () => container.querySelector('#lang-transition-overlay');
    const btnEn = container.querySelector('#btn-lang-en') as HTMLButtonElement;
    const btnZh = container.querySelector('#btn-lang-zh-cn') as HTMLButtonElement;
    const btnId = container.querySelector('#btn-lang-id') as HTMLButtonElement;

    // 1. Visual empty state renders 4 mini stickers & Advanced Settings starts collapsed (progressive disclosure)
    expect(container.querySelectorAll('.mini-sticker').length).toBe(4);
    expect(overlay()).toBeNull();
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

    // 3. Click first label on preview sheet -> opens LabelThemePopover -> customize to happy-dino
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

    // 6. Fullscreen curtain + preloader transition: ID -> EN
    // Phase 1 (entering): curtain sweeps over the viewport while underlying text stays ID
    act(() => {
      btnEn.click();
    });
    expect(overlay()?.getAttribute('data-phase')).toBe('entering');
    expect(overlay()?.getAttribute('data-target-locale')).toBe('en');
    expect(overlay()?.textContent).toContain('English');
    expect(heading().textContent).toBe('Daftar Nama');

    // Phase 2 (loading): curtain covers viewport -> acts as preloader & swaps locale underneath
    await act(async () => {
      await vi.advanceTimersByTimeAsync(320);
    });
    expect(overlay()?.getAttribute('data-phase')).toBe('loading');
    expect(heading().textContent).toBe('Name List');
    expect(themeHeading().textContent).toBe('Paper & Themes');
    expect(document.documentElement.lang).toBe('en');

    // Phase 3 (exiting): after preloader hold + fonts ready, curtain sweeps away
    await act(async () => {
      await vi.advanceTimersByTimeAsync(280);
    });
    expect(overlay()?.getAttribute('data-phase')).toBe('exiting');

    // Phase 4 (idle): overlay unmounts, translated UI is live without any text scramble nodes
    await act(async () => {
      await vi.advanceTimersByTimeAsync(340);
    });
    expect(overlay()).toBeNull();
    expect(container.querySelectorAll('.scramble-glyphs').length).toBe(0);
    expect(heading().textContent).toBe('Name List');

    // 7. Fullscreen curtain transition: EN -> zh-CN
    act(() => {
      btnZh.click();
    });
    expect(overlay()?.getAttribute('data-phase')).toBe('entering');
    expect(overlay()?.getAttribute('data-target-locale')).toBe('zh-CN');
    expect(overlay()?.textContent).toContain('简体中文');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(320);
    });
    expect(overlay()?.getAttribute('data-phase')).toBe('loading');
    expect(heading().textContent).toBe('姓名列表');
    expect(themeHeading().textContent).toBe('纸张与主题');
    expect(container.querySelector('#btn-download-pdf')?.textContent).toContain('下载 PDF');
    expect(container.querySelector('#btn-theme-backpack')?.textContent).toContain('紫色书包');
    expect(document.documentElement.lang).toBe('zh-CN');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(280 + 340);
    });
    expect(overlay()).toBeNull();

    // 8. Fullscreen curtain transition: zh-CN -> ID
    act(() => {
      btnId.click();
    });
    expect(overlay()?.getAttribute('data-phase')).toBe('entering');
    await act(async () => {
      await vi.advanceTimersByTimeAsync(320 + 280 + 340);
    });
    expect(overlay()).toBeNull();
    expect(heading().textContent).toBe('Daftar Nama');
    expect(document.documentElement.lang).toBe('id');
  });

  it('holds the preloader overlay open while document.fonts.ready is pending before unveiling', async () => {
    let resolveFonts!: () => void;
    const pendingFontsPromise = new Promise<void>((resolve) => {
      resolveFonts = resolve;
    });

    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: {
        ready: pendingFontsPromise,
        load: vi.fn(() => Promise.resolve([])),
      },
    });

    try {
      act(() => {
        root.render(
          <I18nProvider>
            <App />
          </I18nProvider>
        );
      });

      const overlay = () => container.querySelector('#lang-transition-overlay');
      const btnZh = container.querySelector('#btn-lang-zh-cn') as HTMLButtonElement;

      act(() => {
        btnZh.click();
      });

      // Curtain finishes sweeping in and enters loading preloader state
      await act(async () => {
        await vi.advanceTimersByTimeAsync(320);
      });
      expect(overlay()?.getAttribute('data-phase')).toBe('loading');

      // Even well past the 280ms minimum hold, overlay stays in loading preloader while fonts are pending
      await act(async () => {
        await vi.advanceTimersByTimeAsync(1000);
      });
      expect(overlay()?.getAttribute('data-phase')).toBe('loading');

      // Once fonts finish loading, curtain exits smoothly and unmounts
      await act(async () => {
        resolveFonts();
        await Promise.resolve();
      });
      expect(overlay()?.getAttribute('data-phase')).toBe('exiting');

      await act(async () => {
        await vi.advanceTimersByTimeAsync(340);
      });
      expect(overlay()).toBeNull();
      expect(container.querySelector('#input-section-heading')?.textContent).toBe('姓名列表');
    } finally {
      delete (document as unknown as { fonts?: unknown }).fonts;
    }
  });
});
