import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { READER_TEXT_STEPS, useReaderTextSize } from './useReaderTextSize';

const KEY = 'trek.reader.textSize';

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('useReaderTextSize', () => {
  it('starts at the default size', () => {
    const { result } = renderHook(() => useReaderTextSize());
    expect(result.current.scale).toBe(1);
    expect(result.current.canDecrease).toBe(true);
    expect(result.current.canIncrease).toBe(true);
  });

  it('steps up and down and remembers the choice', () => {
    const { result } = renderHook(() => useReaderTextSize());
    act(() => result.current.increase());
    expect(result.current.scale).toBe(READER_TEXT_STEPS[2]);
    expect(window.localStorage.getItem(KEY)).toBe('2');
    act(() => result.current.decrease());
    act(() => result.current.decrease());
    expect(result.current.scale).toBe(READER_TEXT_STEPS[0]);
    expect(result.current.canDecrease).toBe(false);
  });

  it('stops at both ends', () => {
    const { result } = renderHook(() => useReaderTextSize());
    for (let i = 0; i < READER_TEXT_STEPS.length + 2; i++) act(() => result.current.increase());
    expect(result.current.scale).toBe(READER_TEXT_STEPS[READER_TEXT_STEPS.length - 1]);
    expect(result.current.canIncrease).toBe(false);
  });

  it('reads a stored size and ignores a bad one', () => {
    window.localStorage.setItem(KEY, '3');
    expect(renderHook(() => useReaderTextSize()).result.current.scale).toBe(READER_TEXT_STEPS[3]);
    window.localStorage.setItem(KEY, '99');
    expect(renderHook(() => useReaderTextSize()).result.current.scale).toBe(1);
  });

  it('keeps working when storage refuses', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const { result } = renderHook(() => useReaderTextSize());
    expect(result.current.scale).toBe(1);
    act(() => result.current.increase());
    expect(result.current.scale).toBe(READER_TEXT_STEPS[2]);
  });
});
