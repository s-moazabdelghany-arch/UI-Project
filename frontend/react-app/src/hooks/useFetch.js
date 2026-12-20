import { useState, useEffect, useCallback } from 'react'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export default function useFetch(fetcher, deps = [], { retries = 0, retryDelay = 500 } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [manualReload, setManualReload] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller

    async function run() {
      setLoading(true)
      setError('')

      for (let attempt = 0; attempt <= retries; attempt++) {
        try {
          const result = await fetcher(signal)
          if (signal.aborted) return
          setData(result)
          setLoading(false)
          return
        } catch (err) {
          if (signal.aborted || err?.name === 'AbortError') return
          if (attempt === retries) {
            setError(err.message || 'Something went wrong.')
            setLoading(false)
            return
          }
          await wait(retryDelay * (attempt + 1))
          if (signal.aborted) return
        }
      }
    }

    run()
    return () => controller.abort()
    // `fetcher` is a new function on every render, so the caller's `deps` decide when to refetch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, manualReload, retries, retryDelay])

  const retry = useCallback(() => setManualReload((n) => n + 1), [])

  return { data, loading, error, retry, setData }
}
