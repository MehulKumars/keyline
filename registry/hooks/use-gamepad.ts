'use client'

import { useEffect, useRef, useState } from 'react'

export type PadButton = 'up' | 'down' | 'left' | 'right' | 'confirm' | 'back' | 'menu'

/** Standard layout: 0 is the lower face button, 1 the right one, 9 is start, 12 to 15 the cross. */
const MAP: [index: number, name: PadButton][] = [
  [0, 'confirm'],
  [1, 'back'],
  [9, 'menu'],
  [12, 'up'],
  [13, 'down'],
  [14, 'left'],
  [15, 'right'],
]
const REPEATS = /* @__PURE__ */ new Set<PadButton>(['up', 'down', 'left', 'right'])
const FIRST = 380
const NEXT = 110

/**
 * Calls `onPress` for each press on any connected gamepad. The left stick counts as the cross, and
 * directions repeat while held. Returns true once a gamepad has been used.
 */
export function useGamepad(onPress: (button: PadButton) => void, enabled = true) {
  const [connected, setConnected] = useState(false)
  const call = useRef(onPress)
  useEffect(() => {
    call.current = onPress
  })

  useEffect(() => {
    if (!enabled || typeof navigator === 'undefined' || !navigator.getGamepads) return
    let frame = 0
    // Buttons already down when a menu opens must be let go first.
    let fresh = true
    const due = new Map<PadButton, number>()

    const read = (now: number) => {
      const down = new Set<PadButton>()
      let any = false
      for (const pad of navigator.getGamepads()) {
        if (!pad) continue
        any = true
        for (const [i, name] of MAP) if (pad.buttons[i]?.pressed) down.add(name)
        const [x = 0, y = 0] = pad.axes
        if (y < -0.55) down.add('up')
        if (y > 0.55) down.add('down')
        if (x < -0.55) down.add('left')
        if (x > 0.55) down.add('right')
      }
      for (const name of [...due.keys()]) if (!down.has(name)) due.delete(name)
      for (const name of down) {
        const at = due.get(name)
        if (at === undefined) {
          due.set(name, fresh ? Number.POSITIVE_INFINITY : now + FIRST)
          if (!fresh) call.current(name)
        } else if (REPEATS.has(name) && now >= at) {
          due.set(name, now + NEXT)
          call.current(name)
        }
      }
      fresh = false
      // Without a gamepad there is nothing to read, so the loop rests until one is plugged in.
      frame = any ? requestAnimationFrame(read) : 0
    }
    const start = () => {
      setConnected(true)
      if (!frame) frame = requestAnimationFrame(read)
    }
    const stop = () => setConnected([...navigator.getGamepads()].some(Boolean))
    if ([...navigator.getGamepads()].some(Boolean)) start()
    window.addEventListener('gamepadconnected', start)
    window.addEventListener('gamepaddisconnected', stop)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('gamepadconnected', start)
      window.removeEventListener('gamepaddisconnected', stop)
    }
  }, [enabled])

  return connected
}
