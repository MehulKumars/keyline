import type { ComponentProps, ReactNode } from 'react'
import { CopyButton } from '@/components/ui/copy-button'
import { Link } from '@/components/ui/link'
import { cn } from '@/lib/cn'

export interface PersonIntroProps extends Omit<ComponentProps<'header'>, 'title' | 'about'> {
  name: string
  /** Goes on from the name and says what the person makes, and for whom: "builds tools for small theatres." */
  does: string
  /** A paragraph or two in the first person: how you work, what you are good at. */
  about?: ReactNode
  /** The answer to "can I hire this person now?" */
  availability?: { open: boolean; text: string }
  email?: string
  links?: { label: string; href: string }[]
  /** A photo or a drawing. A person, not a logo. */
  portrait?: ReactNode
}

/** The name and the work are one sentence, set large. Whether and how to reach the person stands beside the story. */
export function PersonIntro({
  name,
  does,
  about,
  availability,
  email,
  links = [],
  portrait,
  className,
  ...props
}: PersonIntroProps) {
  return (
    <header
      data-slot="person-intro"
      className={cn('mx-auto w-full max-w-[var(--page-width,72rem)]', className)}
      {...props}
    >
      <h1 className="wrap-break-word type-display max-w-[19ch] text-6xl">
        {name} {does}
      </h1>
      <div className="mt-10 grid gap-x-14 gap-y-10 lg:mt-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="flex items-start gap-5">
          {portrait && (
            <div className="image-edge size-24 shrink-0 overflow-hidden rounded-xl">{portrait}</div>
          )}
          <div className="grid gap-1.5">
            {availability && (
              <p className="flex items-baseline gap-2.5 font-medium">
                <span
                  aria-hidden
                  className={cn(
                    'size-2 shrink-0 -translate-y-px rounded-full',
                    availability.open ? 'bg-success' : 'bg-border-strong',
                  )}
                />
                {availability.text}
              </p>
            )}
            {email && (
              <p className="flex items-center gap-1">
                <Link href={`mailto:${email}`} className="break-all">
                  {email}
                </Link>
                <CopyButton value={email} label="Copy the address" />
              </p>
            )}
            {links.length > 0 && (
              <ul className="flex flex-wrap gap-x-5">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} variant="quiet" className="inline-block py-1">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        {about && <div className="grid max-w-[60ch] gap-4 text-lg text-muted-foreground">{about}</div>}
      </div>
    </header>
  )
}
