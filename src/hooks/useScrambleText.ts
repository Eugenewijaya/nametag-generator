import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../i18n/translations';
import { useI18n } from '../i18n/useI18n';

const LATIN_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const CJK_GLYPHS = '名标签打印纸张字体主题尺寸页边距预览下载生成随机样式格';
const PRESERVE_RE = /[\s\n\r.,:;!?()[\]{}×/—–\-+%&'"「」（），。、：；！？]/;

function getGlyphPool(targetLocale: Locale, previousLocale: Locale): string {
  if (targetLocale === 'zh-CN') {
    return CJK_GLYPHS + 'ABCDEFGHIJKLMN0123456789';
  }
  if (previousLocale === 'zh-CN') {
    return LATIN_GLYPHS + CJK_GLYPHS.slice(0, 12);
  }
  return LATIN_GLYPHS;
}

function pickRandomGlyph(pool: string): string {
  return pool[Math.floor(Math.random() * pool.length)];
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface ScrambleState {
  locked: string;
  scrambled: string;
  isScrambling: boolean;
}

/**
 * Animates text changes with a crisp left-to-right random character scramble decode effect
 * whenever the active language changes (`transitionId` increments).
 * Normal reactive text updates without a language switch snap immediately with zero flicker.
 */
export function useScrambleText(text: string, durationMs = 420): ScrambleState {
  const { locale, previousLocale, transitionId } = useI18n();
  const [state, setState] = useState<ScrambleState>({
    locked: text,
    scrambled: '',
    isScrambling: false,
  });

  const lastAnimatedTransitionRef = useRef<number>(transitionId);
  const prevTextRef = useRef<string>(text);

  useEffect(() => {
    const prevText = prevTextRef.current;
    prevTextRef.current = text;

    // Only animate when triggered by a language switch (and not on initial mount)
    if (
      transitionId === 0 ||
      transitionId === lastAnimatedTransitionRef.current ||
      prevText === text ||
      prefersReducedMotion() ||
      typeof requestAnimationFrame === 'undefined'
    ) {
      lastAnimatedTransitionRef.current = transitionId;
      setState({ locked: text, scrambled: '', isScrambling: false });
      return;
    }

    lastAnimatedTransitionRef.current = transitionId;

    const targetChars = Array.from(text);
    const prevChars = Array.from(prevText);
    const glyphPool = getGlyphPool(locale, previousLocale);

    // Slightly scale duration for longer paragraphs while staying snappy (300ms - 520ms)
    const effectiveDuration = Math.min(520, Math.max(300, durationMs + targetChars.length * 1.6));
    const startTime = performance.now();
    let lastTick = 0;
    let frameId = 0;

    const renderFrame = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / effectiveDuration);

      if (progress >= 1) {
        setState({ locked: text, scrambled: '', isScrambling: false });
        return;
      }

      // Throttle glyph redraws slightly (~34ms) so randomized glyphs stay crisp & readable
      if (now - lastTick >= 34 || lastTick === 0) {
        lastTick = now;

        // Smooth ease-out for the reveal wavefront
        const eased = 1 - Math.pow(1 - progress, 2.2);
        const currentLen = Math.max(
          1,
          Math.round(prevChars.length + (targetChars.length - prevChars.length) * eased)
        );
        const lockedCount = Math.min(targetChars.length, Math.floor(eased * targetChars.length));

        let locked = '';
        let scrambled = '';

        for (let i = 0; i < currentLen; i++) {
          const targetChar = targetChars[i];
          if (i < lockedCount && targetChar !== undefined) {
            locked += targetChar;
          } else if (targetChar !== undefined && PRESERVE_RE.test(targetChar)) {
            scrambled += targetChar;
          } else {
            scrambled += pickRandomGlyph(glyphPool);
          }
        }

        setState({ locked, scrambled, isScrambling: true });
      }

      frameId = requestAnimationFrame(renderFrame);
    };

    frameId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [text, transitionId, locale, previousLocale, durationMs]);

  return state;
}
