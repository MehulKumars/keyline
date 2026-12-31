import type { ComponentProps, ReactNode } from 'react'
import { AppLink } from '@/lib/app-link'
import { cn } from '@/lib/cn'

export interface GridProject {
  name: string
  href: string
  line?: ReactNode
  /** Fills its frame. Use Loop video for clips: it plays only while it is on screen. */
  media: ReactNode
  /** `wide` takes two thirds, `full` the whole row, `third` one third. Left out, the grid decides. */
  size?: 'full' | 'wide' | 'half' | 'third'
}

const SIZE = {
  full: 'md:col-span-6',
  wide: 'md:col-span-4',
  half: 'md:col-span-3',
  third: 'md:col-span-2',
}

/** All frames in a row are the same height, whatever their width. */
const FRAME = {
  full: 'md:h-[min(36rem,56vw)]',
  wide: 'md:h-[min(26rem,40vw)]',
  half: 'md:h-[min(26rem,40vw)]',
  third: 'md:h-[min(26rem,40vw)]',
}
const RHYTHM = ['wide', 'third', 'half', 'half', 'third', 'wide'] as const

export interface ProjectGridProps extends Omit<ComponentProps<'section'>, 'title'> {
  title?: string
  projects: GridProject[]
}

/** Pictures do the talking: rows of uneven frames, with the name under each. */
export function ProjectGrid({ title, projects, className, ...props }: ProjectGridProps) {
  const Name = title ? 'h3' : 'h2'
  return (
    <section
      data-slot="project-grid"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)]', className)}
      {...props}
    >
      {title && <h2 className="type-display mb-8 text-4xl">{title}</h2>}
      <ul className="grid gap-x-5 gap-y-10 md:grid-cols-6">
        {projects.map((p, i) => {
          const rest = RHYTHM[i % RHYTHM.length] as keyof typeof SIZE
          // A last one that would stand alone in its row gets all of it.
          const alone = i === projects.length - 1 && i % 2 === 0
          const size = p.size ?? (alone ? 'full' : rest)
          return (
            <li key={p.href} className={cn('group relative', SIZE[size])}>
              <div
                className={cn(
                  'image-edge aspect-[4/3] overflow-hidden rounded-xl md:aspect-auto',
                  FRAME[size],
                )}
              >
                {p.media}
              </div>
              <Name className="mt-3.5 font-semibold text-lg decoration-brand-line underline-offset-4 group-hover:underline">
                <AppLink href={p.href} className="rounded-sm after:absolute after:inset-0">
                  {p.name}
                </AppLink>
              </Name>
              {p.line && <p className="mt-0.5 max-w-[52ch] text-muted-foreground">{p.line}</p>}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
