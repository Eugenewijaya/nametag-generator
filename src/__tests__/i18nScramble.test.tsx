// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { I18nProvider } from '../i18n/I18nContext';

// Enable React 19 act() environment in Vitest
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Language Switcher & Scramble Text Transition (UI)', () => {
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

  it('switches ID -> EN -> zh-CN -> ID via top-right switcher with active scramble frames resolving to final translation', () => {
    // Capture requestAnimationFrame callbacks so we can deterministically step mid-scramble and end-scramble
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

    // Initial Indonesian state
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

    // Switch to English -> verify mid-transition scramble glyphs appear, then resolve cleanly
    act(() => {
      btnEn.click();
    });
    flushRafAt(1080); // Mid-scramble (~80ms elapsed)
    expect(container.querySelectorAll('.scramble-glyphs').length).toBeGreaterThan(0);

    flushRafAt(2000); // Past animation end
    expect(container.querySelectorAll('.scramble-glyphs').length).toBe(0);
    expect(heading().textContent).toBe('Name List');
    expect(themeHeading().textContent).toBe('NameTag Themes');
    expect(document.documentElement.lang).toBe('en');

    // Switch to Simplified Chinese (zh-CN) -> verify scramble + final Simplified Chinese UI
    nowMs = 2100;
    act(() => {
      btnZh.click();
    });
    flushRafAt(2180); // Mid-scramble
    expect(container.querySelectorAll('.scramble-glyphs').length).toBeGreaterThan(0);

    flushRafAt(3200); // Settled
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
