'use client'

import { useSyncExternalStore } from 'react'
import { MissingPage } from '@/components/blocks/missing-page'
import { Link } from '@/components/ui/link'

/** Replace with the pages of your site. The nearest matches are worked out from this list. */
const content = {
  name: 'Kestrel log',
  home: { label: 'Go to the front page', href: '/' },
  pages: [
    { label: 'Sightings this week', href: '/sightings' },
    { label: 'The map', href: '/map' },
    { label: 'Birds, from A to Z', href: '/birds' },
    { label: 'Write down a sighting', href: '/new' },
    { label: 'How to tell a kestrel from a merlin', href: '/guides/kestrel-or-merlin' },
  ],
}

/** An empty nest box, with the door open and one feather on its way down. */
function EmptyBox() {
  return (
    <svg viewBox="0 0 420 420" className="w-full" aria-hidden="true">
      <circle cx="210" cy="210" r="200" className="fill-brand-soft" />
      <path d="M196 410V60" className="stroke-foreground" strokeWidth="26" strokeLinecap="round" />
      <path
        d="M196 120L118 74M196 86L262 40"
        className="stroke-foreground"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path
        d="M126 186H292V344H126Z"
        className="fill-background stroke-foreground"
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <path
        d="M106 190L209 128 312 190Z"
        className="fill-foreground stroke-foreground"
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <circle cx="209" cy="248" r="31" className="fill-foreground" />
      <path d="M209 300V322" className="stroke-foreground" strokeWidth="8" strokeLinecap="round" />
      <g className="[transform-box:fill-box] [transform-origin:50%_0] motion-safe:animate-[kl-feather_3.4s_ease-in-out_infinite_alternate]">
        <style href="kl-feather" precedence="default">
          {
            '@keyframes kl-feather{from{transform:rotate(-13deg) translateX(-9px)}to{transform:rotate(15deg) translateX(11px)}}'
          }
        </style>
        <path d="M344 264C368 282 372 318 346 352 326 326 324 286 344 264Z" className="fill-brand" />
        <path
          d="M345 276L346 372"
          className="fill-none stroke-foreground"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}

const never = () => () => {}

export function NotFoundPage({ path }: { path?: string }) {
  // Read after the first render, so the server and the browser draw the same page.
  const here = useSyncExternalStore<string | undefined>(
    never,
    () => location.pathname,
    () => undefined,
  )
  const asked = path ?? here
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="px-4 py-6 sm:px-6">
        <div className="mx-auto w-full max-w-5xl">
          <a href={content.home.href} className="rounded-sm font-semibold text-lg">
            {content.name}
          </a>
        </div>
      </header>
      <main className="flex flex-1 items-center px-4 pt-6 pb-20 sm:px-6">
        <MissingPage
          title="This box is empty"
          path={asked}
          pages={content.pages}
          home={content.home}
          report={
            <>
              Did a link here bring you? <Link href="mailto:hello@example.com">Tell us which one</Link>
            </>
          }
          media={<EmptyBox />}
        />
      </main>
    </div>
  )
}
