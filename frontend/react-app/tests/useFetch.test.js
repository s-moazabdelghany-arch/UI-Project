import { describe, it, expect, vi } from 'vitest'
import { renderHook, waitFor, act } from '@testing-library/react'
import useFetch from '../src/hooks/useFetch'

describe('useFetch', () => {
  it('goes from loading to data', async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true })
    const { result } = renderHook(() => useFetch(fetcher, []))

    expect(result.current.loading).toBe(true)
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data).toEqual({ ok: true })
    expect(result.current.error).toBe('')
  })

  it('exposes the error message, and retry() runs the request again', async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new Error('Boom')).mockResolvedValue('fine')
    const { result } = renderHook(() => useFetch(fetcher, []))

    await waitFor(() => expect(result.current.error).toBe('Boom'))

    act(() => result.current.retry())

    await waitFor(() => expect(result.current.data).toBe('fine'))
    expect(result.current.error).toBe('')
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('retries automatically when `retries` is set', async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new Error('Flaky')).mockResolvedValue('ok')
    const { result } = renderHook(() => useFetch(fetcher, [], { retries: 1, retryDelay: 10 }))

    await waitFor(() => expect(result.current.data).toBe('ok'))
    expect(result.current.error).toBe('')
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('aborts the old request when the dependencies change', async () => {
    const signals = []
    const fetcher = vi.fn((signal) => {
      signals.push(signal)
      return new Promise(() => {}) // never finishes
    })
    const { rerender } = renderHook(({ id }) => useFetch(fetcher, [id]), {
      initialProps: { id: 1 },
    })

    rerender({ id: 2 })

    await waitFor(() => expect(signals).toHaveLength(2))
    expect(signals[0].aborted).toBe(true)
    expect(signals[1].aborted).toBe(false)
  })
})
