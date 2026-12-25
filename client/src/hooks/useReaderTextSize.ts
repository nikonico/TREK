import { useCallback, useState } from 'react';

/** The steps a reader can pick, as a multiple of the page's own story size. */
export const READER_TEXT_STEPS = [0.85, 1, 1.15, 1.3, 1.5, 1.75] as const;
const DEFAULT_INDEX = 1;
const STORAGE_KEY = 'trek.reader.textSize';

function readStoredIndex(): number {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const index = raw === null ? DEFAULT_INDEX : Number(raw);
    return Number.isInteger(index) && index >= 0 && index < READER_TEXT_STEPS.length ? index : DEFAULT_INDEX;
  } catch {
    // Storage refused (private mode, sandboxed frame): the default size is the right answer.
    return DEFAULT_INDEX;
  }
}

function storeIndex(index: number): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(index));
  } catch {
    // Not remembered across visits, but the size still applies for this one.
  }
}

export interface ReaderTextSize {
  scale: number;
  canIncrease: boolean;
  canDecrease: boolean;
  increase: () => void;
  decrease: () => void;
}

/** A reader's chosen story text size, kept on this device between visits. */
export function useReaderTextSize(): ReaderTextSize {
  const [index, setIndex] = useState(readStoredIndex);
  const step = useCallback((delta: number) => {
    setIndex((current) => {
      const next = Math.min(READER_TEXT_STEPS.length - 1, Math.max(0, current + delta));
      storeIndex(next);
      return next;
    });
  }, []);
  const increase = useCallback(() => step(1), [step]);
  const decrease = useCallback(() => step(-1), [step]);
  return {
    scale: READER_TEXT_STEPS[index],
    canIncrease: index < READER_TEXT_STEPS.length - 1,
    canDecrease: index > 0,
    increase,
    decrease,
  };
}
