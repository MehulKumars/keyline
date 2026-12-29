import { useState } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import type { PartLine } from '../lib/catalog'
import { type ChapterId, chapterById, picture } from '../lib/chapters'

/**
 * Every part of a chapter by name. Beside the list stands the picture of the one you point at, so you can
 * run down the names and see all of them without opening one.
 */
export function Every({ of, first }: { of: ChapterId; first: string }) {
  const { groups, many } = chapterById(of)
  const alone = groups.length === 1
  const all = groups.flatMap((g) => g.parts)
  const [part, setPart] = useState<PartLine>(all.find((p) => p.name === first) ?? (all[0] as PartLine))
  return (
    <div className="grid gap-x-12 px-4 py-14 sm:px-6 lg:grid-cols-[22rem_minmax(0,1fr)] xl:grid-cols-[26rem_minmax(0,1fr)]">
      {/* It only repeats what the list says. */}
      <div aria-hidden="true" className="sticky top-32 hidden self-start lg:block">
        <img
          src={picture(part.name)}
          alt=""
          width={960}
          height={600}
          loading="lazy"
          className="image-edge aspect-[8/5] w-full rounded-lg bg-muted object-cover object-top"
        />
        <p className="mt-3 font-medium">{part.title}</p>
        <p className="mt-0.5 line-clamp-3 min-h-[3lh] text-pretty text-muted-foreground text-sm">
          {part.summary}
        </p>
      </div>
      <div>
        <h3 className="mb-6 font-semibold text-xl">
          All {all.length} {many}
        </h3>
        <dl className="grid">
          {groups.map((group) => (
            <div
              key={group.name}
              className="grid gap-x-6 gap-y-2 border-t py-3.5 md:grid-cols-[9rem_minmax(0,1fr)]"
            >
              <dt className={cn('text-muted-foreground text-sm leading-6', alone && 'sr-only')}>
                {group.name}
              </dt>
              <dd className={cn(alone && 'md:col-span-2')}>
                <ul className="flex flex-wrap gap-x-5 gap-y-1.5 pointer-coarse:gap-y-3">
                  {group.parts.map((p) => (
                    <li key={p.name}>
                      <Link
                        to={`/parts/${p.name}`}
                        onPointerEnter={() => setPart(p)}
                        onFocus={() => setPart(p)}
                        className={cn(
                          'rounded-sm decoration-brand-line underline-offset-4 hover:text-brand-text hover:underline',
                          part === p && 'lg:text-brand-text',
                        )}
                      >
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
