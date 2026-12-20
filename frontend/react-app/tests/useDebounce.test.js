import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import useDebounce from '../src/hooks/useDebounce'

describe('useDebounce', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('returns the first value immediately', () => {
    const { result } = renderHook(() => useDebounce('squat', 400))
    expect(result.current).toBe('squat')
  })

  it('only updates after the delay has passed', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 400), {
      initialProps: { value: 'a' },
    })

    rerender({ value: 'ab' })
    act(() => vi.advanceTimersByTime(399))
    expect(result.current).toBe('a')

    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe('ab')
  })

  it('restarts the timer on every change (only the last value wins)', () => {
    const { result, rerender } = renderHook(({ value }) => useDebounce(value, 400), {
      initialProps: { value: 'b' },
    })

    rerender({ value: 'be' })
    act(() => vi.advanceTimersByTime(300))
    rerender({ value: 'ben' })
    act(() => vi.advanceTimersByTime(300))
    expect(result.current).toBe('b') // 600ms passed in total, but the timer was restarted

    act(() => vi.advanceTimersByTime(100))
    expect(result.current).toBe('ben')
  })
})
