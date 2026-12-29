import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { spring } from '@/lib/motion'
import { chapters } from '../lib/chapters'

const STOPS = [
  ...chapters.map((c) => ({ id: c.id as string, name: c.title, count: c.count as number | null })),
  { id: 'together', name: 'Together', count: null },
  { id: 'ai', name: 'With an AI', count: null },
  { id: 'project', name: 'Use it', count: null },
]

/** The chapter whose top has passed under the bar. Null while the start of the page is on screen. */
function useReading() {
  const [reading, setReading] = useState<string | null>(null)
  useEffect(() => {
    let frame = 0
    const look = () => {
      frame = 0
      const line = innerHeight * 0.4
      const passed = STOPS.findLast(({ id }) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        return top !== undefined && top <= line
      })
      setReading(passed?.id ?? null)
    }
    const ask = () => {
      frame ||= requestAnimationFrame(look)
    }
    look()
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', ask)
      removeEventListener('resize', ask)
    }
  }, [])
  return reading
}

/** Where you are on the front page, and a way to every other place on it. */
export function ChapterBar() {
  const reading = useReading()
  const row = useRef<HTMLElement>(null)
  // On a phone the row is wider than the screen, so the current one is brought into view.
  useEffect(() => {
    const here = row.current?.querySelector<HTMLElement>('[aria-current]')
    if (here && row.current) row.current.scrollLeft = here.offsetLeft - 24
  }, [reading])
  return (
    <div className="sticky top-14 z-10 border-b bg-background">
      <nav
        ref={row}
        aria-label="On this page"
        className="no-scrollbar motion-safe:scroll-smooth relative flex gap-6 overflow-x-auto px-4 sm:px-6"
      >
        {STOPS.map(({ id, name, count }) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={reading === id ? 'location' : undefined}
            className={cn(
              'relative flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap text-sm transition-colors duration-quick',
              reading === id ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {name}
            {count !== null && (
              <span className="font-normal text-muted-foreground text-xs tabular-nums">{count}</span>
            )}
            {reading === id && (
              <motion.span
                layoutId="chapter"
                transition={spring.snap}
                className="absolute inset-x-0 -bottom-px h-0.5 bg-brand"
              />
            )}
          </a>
        ))}
      </nav>
    </div>
  )
}
