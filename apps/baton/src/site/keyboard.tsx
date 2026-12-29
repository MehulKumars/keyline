import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'

const DOES: Record<string, string> = {
  a: 'Pass it to someone',
  t: 'Take it yourself',
  s: 'Change its status',
  p: 'Set how urgent it is',
  l: 'Put labels on it',
  d: 'Say when it is due',
  e: 'Say how big it is',
  m: 'Write a comment',
  c: 'Write a new issue',
  x: 'Select it, and then more with Shift',
  j: 'Go to the next one',
  k: 'Go to the one before',
  f: 'Show only some of them',
  v: 'Change how the list looks',
  b: 'Turn the list into a board and back',
  i: 'Read an issue beside the list',
  g: 'Go somewhere: G I is the inbox, G R the roadmap',
  h: 'Send a message away until Monday',
  '/': 'Find anything',
  '1': 'Take new work in',
  '2': 'Say no to it',
  '3': 'Say that you have it already',
}
const ROWS = ['1234567890', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm,./']

/** A keyboard that answers. Keys that do something are dark. Press them here or on your own. */
export function Keyboard() {
  const [key, setKey] = useState('a')
  const box = useRef<HTMLDivElement>(null)
  const inView = useRef(false)
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => {
      inView.current = !!e?.isIntersecting
    })
    if (box.current) watch.observe(box.current)
    const onKey = (event: KeyboardEvent) => {
      const pressed = event.key.toLowerCase()
      if (!inView.current || event.ctrlKey || event.metaKey || event.altKey || !(pressed in DOES)) return
      setKey(pressed)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      watch.disconnect()
      window.removeEventListener('keydown', onKey)
    }
  }, [])
  return (
    <div ref={box} className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div>
        <h2 className="type-display wide text-3xl sm:text-4xl">Your hands stay on the keys</h2>
        <p className="max-w-prose pt-4 text-lg text-muted-foreground">
          One letter for each thing you do forty times a day. Press a dark key, here or on your own keyboard.
        </p>
        <p role="status" className="flex min-h-24 items-center gap-4 pt-8 font-medium text-xl">
          <span
            aria-hidden
            className="grid size-14 shrink-0 place-items-center rounded-lg bg-foreground font-semibold text-2xl text-background"
          >
            {key.toUpperCase()}
          </span>
          <span>
            <span className="sr-only">{key.toUpperCase()}: </span>
            {DOES[key]}
          </span>
        </p>
      </div>
      <div className="grid gap-1.5 sm:gap-2">
        {ROWS.map((row, r) => (
          <div
            key={row}
            className="flex gap-1.5 sm:gap-2"
            // Each row stands a little further to the right, as on the real thing.
            style={{ marginLeft: `${[0, 4, 6, 10][r]}%`, marginRight: `${[10, 6, 14, 0][r]}%` }}
          >
            {[...row].map((k) => {
              const used = k in DOES
              return (
                <Button
                  key={k}
                  variant={used ? 'primary' : 'outline'}
                  disabled={!used}
                  aria-label={used ? `${k.toUpperCase()}: ${DOES[k]}` : k}
                  onClick={() => setKey(k)}
                  onPointerEnter={() => used && setKey(k)}
                  onFocus={() => used && setKey(k)}
                  className={cn(
                    'aspect-square h-auto min-w-0 flex-1 rounded-md px-0 text-sm sm:text-base',
                    !used && 'text-muted-foreground',
                    used && key !== k && 'bg-foreground/80',
                    used && key === k && 'translate-y-0.5',
                  )}
                >
                  {k.toUpperCase()}
                </Button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
