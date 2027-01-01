'use client'

import {
  type ComponentProps,
  createContext,
  type ReactNode,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { cn } from '@/lib/cn'

export interface AnnotationNote {
  id: string
  /** Who wrote it. Leave it out when all notes are from the author of the text. */
  author?: string
  body: ReactNode
}

const Notes = /* @__PURE__ */ createContext<{
  prefix: string
  active: string | null
  setActive: (id: string | null) => void
} | null>(null)

interface Layout {
  /** The words each note is about, read from the page. */
  words: Record<string, string>
  /** Where each note starts, when the notes are beside the text. */
  tops: Record<string, number> | null
  height: number
}

const GAP = 12
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export interface AnnotatedProps extends Omit<ComponentProps<'div'>, 'children'> {
  notes: AnnotationNote[]
  /** The text, with an AnnotationMark around each passage that has a note. */
  children: ReactNode
  /** Names the column of notes. */
  label?: string
}

/**
 * Text with notes in the margin, each level with the words it is about. Without room for a margin the notes
 * follow the text and start with those words.
 */
export function Annotated({ notes, children, label = 'Notes', className, ...props }: AnnotatedProps) {
  const prefix = useId()
  const root = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState<string | null>(null)
  const [layout, setLayout] = useState<Layout>({ words: {}, tops: null, height: 0 })
  const [line, setLine] = useState('')
  const order = notes.map((n) => n.id).join('\n')

  useIsoLayoutEffect(() => {
    const box = root.current
    const column = list.current
    if (!box || !column) return
    const measure = () => {
      const beside = getComputedStyle(column).getPropertyValue('--beside').trim() === '1'
      const origin = column.getBoundingClientRect().top
      const words: Layout['words'] = {}
      const tops: Record<string, number> = {}
      const places = order.split('\n').flatMap((id) => {
        const mark = document.getElementById(`${prefix}-mark-${id}`)
        const note = document.getElementById(`${prefix}-note-${id}`)
        if (!mark || !note) return []
        words[id] = mark.textContent ?? ''
        return [{ id, top: (mark.getClientRects()[0]?.top ?? origin) - origin, height: note.offsetHeight }]
      })
      let free = 0
      for (const { id, top, height } of places.sort((a, b) => a.top - b.top)) {
        tops[id] = Math.max(top, free)
        free = tops[id] + height + GAP
      }
      const next = { words, tops: beside ? tops : null, height: beside ? Math.max(0, free - GAP) : 0 }
      setLayout((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    for (const child of column.children) observer.observe(child)
    return () => observer.disconnect()
  }, [order, prefix])

  // A thin line from the end of the words to their note, while either is pointed at.
  useIsoLayoutEffect(() => {
    const box = root.current?.getBoundingClientRect()
    const words =
      active && [...(document.getElementById(`${prefix}-mark-${active}`)?.getClientRects() ?? [])].at(-1)
    const note = active && document.getElementById(`${prefix}-note-${active}`)?.getBoundingClientRect()
    if (!box || !words || !note || !layout.tops) return setLine('')
    const y = Math.round(words.bottom - box.top) - 0.5
    const turn = Math.round(note.left - box.left) - 14.5
    const end = Math.round(note.top - box.top) + 10.5
    setLine(`M${words.right - box.left} ${y}H${turn}V${end}H${note.left - box.left}`)
  }, [active, layout, prefix])

  return (
    <Notes value={{ prefix, active, setActive }}>
      <div
        data-slot="annotated"
        ref={root}
        className={cn('@container relative w-full', className)}
        {...props}
      >
        <div className={cn(notes.length > 0 && 'grid @3xl:grid-cols-[minmax(0,1fr)_15rem] gap-x-12 gap-y-8')}>
          <div className="min-w-0">{children}</div>
          <ol
            ref={list}
            aria-label={label}
            style={layout.tops ? { minHeight: layout.height } : undefined}
            className="relative grid content-start gap-3 empty:hidden [--beside:0] @3xl:[--beside:1]"
          >
            {notes.map((note) => (
              <li
                key={note.id}
                id={`${prefix}-note-${note.id}`}
                tabIndex={-1}
                data-active={active === note.id || undefined}
                onPointerEnter={() => setActive(note.id)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(note.id)}
                onBlur={() => setActive(null)}
                style={layout.tops ? { position: 'absolute', top: layout.tops[note.id] } : undefined}
                className="wrap-break-word w-full scroll-my-24 rounded-sm text-muted-foreground text-sm transition-colors duration-quick data-active:text-foreground"
              >
                <a
                  href={`#${prefix}-mark-${note.id}`}
                  className={cn(
                    'hit-area mb-0.5 line-clamp-1 rounded-xs font-medium text-foreground underline decoration-brand-line underline-offset-4 hover:decoration-current',
                    layout.tops && 'sr-only focus-visible:not-sr-only',
                  )}
                >
                  {layout.words[note.id] || 'Back to the text'}
                </a>
                {note.author && <span className="block font-medium text-foreground">{note.author}</span>}
                {note.body}
              </li>
            ))}
          </ol>
        </div>
        {line && (
          <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
            <path d={line} fill="none" className="stroke-brand" />
          </svg>
        )}
      </div>
    </Notes>
  )
}

/** The words a note is about. Following it leads to the note, like a footnote. */
export function AnnotationMark({
  note,
  className,
  ...props
}: Omit<ComponentProps<'a'>, 'href' | 'id'> & {
  /** The id of the note. */
  note: string
}) {
  const notes = use(Notes)
  if (!notes) throw new Error('AnnotationMark has to be inside Annotated')
  const { prefix, active, setActive } = notes
  return (
    <a
      data-slot="annotation-mark"
      id={`${prefix}-mark-${note}`}
      href={`#${prefix}-note-${note}`}
      aria-describedby={`${prefix}-note-${note}`}
      data-active={active === note || undefined}
      onPointerEnter={() => setActive(note)}
      onPointerLeave={() => setActive(null)}
      onFocus={() => setActive(note)}
      onBlur={() => setActive(null)}
      className={cn(
        'box-decoration-clone scroll-my-24 rounded-xs bg-brand-soft text-foreground underline decoration-brand-line underline-offset-4 transition-colors duration-quick',
        'data-active:bg-selection data-active:decoration-brand',
        className,
      )}
      {...props}
    />
  )
}
