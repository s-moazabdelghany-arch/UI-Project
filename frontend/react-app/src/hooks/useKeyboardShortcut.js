import { useEffect, useRef } from 'react'

export default function useKeyboardShortcut(key, handler, { ctrlOrMeta = false } = {}) {
  const handlerRef = useRef(handler)
  useEffect(() => {
    handlerRef.current = handler
  })

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key?.toLowerCase() !== key.toLowerCase()) return
      if (ctrlOrMeta !== (event.ctrlKey || event.metaKey)) return
      event.preventDefault()
      handlerRef.current(event)
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [key, ctrlOrMeta])
}
