import { describe, it, expect } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import useLocalStorage from '../src/hooks/useLocalStorage'

describe('useLocalStorage', () => {
  it('uses the initial value when nothing is saved', () => {
    const { result } = renderHook(() => useLocalStorage('k', 'light'))
    expect(result.current[0]).toBe('light')
  })

  it('reads a value that was saved earlier', () => {
    window.localStorage.setItem('k', JSON.stringify({ unit: 'lbs' }))
    const { result } = renderHook(() => useLocalStorage('k', { unit: 'kg' }))
    expect(result.current[0]).toEqual({ unit: 'lbs' })
  })

  it('saves new values (also with the (prev) => next form)', () => {
    const { result } = renderHook(() => useLocalStorage('count', 1))

    act(() => result.current[1](2))
    expect(result.current[0]).toBe(2)
    expect(window.localStorage.getItem('count')).toBe('2')

    act(() => result.current[1]((prev) => prev + 5))
    expect(result.current[0]).toBe(7)
    expect(window.localStorage.getItem('count')).toBe('7')
  })

  it('falls back to the initial value when the saved text is not valid JSON', () => {
    window.localStorage.setItem('k', '{not json')
    const { result } = renderHook(() => useLocalStorage('k', 'safe'))
    expect(result.current[0]).toBe('safe')
  })

  it('follows changes made in another tab (storage event)', () => {
    const { result } = renderHook(() => useLocalStorage('theme', 'light'))

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'theme',
          newValue: JSON.stringify('dark'),
          storageArea: window.localStorage,
        })
      )
    })

    expect(result.current[0]).toBe('dark')
  })
})
