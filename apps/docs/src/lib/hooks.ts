import { type RefObject, useEffect, useState } from 'react'

/** The title in the browser tab, for a page that was reached without loading it. See lib/head.ts. */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = title
  }, [title])
}

/** `true` once an element has come close to the screen. For things that cost a download. */
export function useNear(ref: RefObject<Element | null>, margin = '300px') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return
        setNear(true)
        watch.disconnect()
      },
      { rootMargin: margin },
    )
    watch.observe(ref.current)
    return () => watch.disconnect()
  }, [ref, margin])
  return near
}
