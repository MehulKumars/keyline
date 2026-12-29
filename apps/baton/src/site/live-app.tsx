import { useEffect, useRef, useState } from 'react'
import { at } from './site-frame'

/**
 * The app itself, not a picture of it. It is a page of its own, so its shortcuts only listen once someone
 * has clicked into it. It loads after the words of this page.
 */
export function LiveApp() {
  const [ready, setReady] = useState(false)
  const [shown, setShown] = useState(false)
  const frame = useRef<HTMLIFrameElement>(null)
  useEffect(() => {
    const start = () => setReady(true)
    if ('requestIdleCallback' in window) {
      const id = requestIdleCallback(start, { timeout: 1200 })
      return () => cancelIdleCallback(id)
    }
    const id = setTimeout(start, 300)
    return () => clearTimeout(id)
  }, [])
  return (
    <figure>
      <div className="relative h-[30rem] overflow-hidden rounded-xl border border-border-strong bg-background shadow-lg sm:h-[40rem] lg:h-[46rem]">
        {ready && (
          <iframe
            ref={frame}
            title="Baton, with the work of a sample team"
            src={`${at('app/')}#/team/bok/active`}
            onLoad={() => setTimeout(() => setShown(true), 60)}
            className={`size-full transition-opacity duration-panel ${shown ? 'opacity-100' : 'opacity-0'}`}
          />
        )}
      </div>
      <figcaption className="flex flex-wrap justify-between gap-x-6 gap-y-1 pt-3 text-muted-foreground text-sm">
        <span>
          This is the app, not a picture.{' '}
          <span className="pointer-coarse:hidden">Click a row, or press J, K, A and Ctrl K in it.</span>
          <span className="hidden pointer-coarse:inline">Tap a row, or the coloured bar beside it.</span>
        </span>
        <a href={at('app/')} className="underline underline-offset-4 hover:text-foreground">
          Open it in the whole window
        </a>
      </figcaption>
    </figure>
  )
}
