'use client'

import { type RefObject, useLayoutEffect, useState } from 'react'

export interface Box {
  width: number
  height: number
  /** The radius of the top left corner in pixels, never more than half the height. */
  radius: number
}

/** The size of an element while it is on the page. Null before the first measurement and on the server. */
export function useBox(ref: RefObject<Element | null>) {
  const [box, setBox] = useState<Box | null>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      // Layout size, so a scale or tilt on a parent does not change the answer.
      const width = el instanceof HTMLElement ? el.offsetWidth : el.clientWidth
      const height = el instanceof HTMLElement ? el.offsetHeight : el.clientHeight
      const radius = Math.min(Number.parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, height / 2)
      setBox((old) =>
        old && old.width === width && old.height === height && old.radius === radius
          ? old
          : { width, height, radius },
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return box
}
