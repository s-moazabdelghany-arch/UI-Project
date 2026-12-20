import { useState, useEffect, useCallback, useRef } from 'react'

function readValue(key, initialValue) {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw !== null) return JSON.parse(raw)
  } catch {
  }
  return typeof initialValue === 'function' ? initialValue() : initialValue
}

export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readValue(key, initialValue))

  const valueRef = useRef(value)

  const set = useCallback(
    (next) => {
      const resolved = typeof next === 'function' ? next(valueRef.current) : next
      valueRef.current = resolved
      setValue(resolved)
      try {
        window.localStorage.setItem(key, JSON.stringify(resolved))
      } catch {
      }
    },
    [key]
  )

  useEffect(() => {
    function handleStorage(event) {
      if (event.storageArea !== window.localStorage || event.key !== key) return
      let next
      try {
        next = event.newValue === null ? readValue(key, initialValue) : JSON.parse(event.newValue)
      } catch {
        return
      }
      valueRef.current = next
      setValue(next)
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [key])

  return [value, set]
}
