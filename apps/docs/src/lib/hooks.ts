import { useCallback, useEffect, useRef, useState } from 'react'

export function useTitle(title: string) {
  useEffect(() => {
    document.title = title === 'Keyline' ? title : `${title} | Keyline`
  }, [title])
}

/** Copies text and is `true` for a moment afterwards. */
export function useCopy() {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = useCallback(async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      // Clipboard access is blocked in some frames and over http. Fall back to a selection.
      const area = document.createElement('textarea')
      area.value = text
      area.style.cssText = 'position:fixed;opacity:0'
      document.body.append(area)
      area.select()
      document.execCommand('copy')
      area.remove()
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), 1600)
  }, [])
  return [copied, copy] as const
}
