'use client'

import { type ReactNode, useState } from 'react'
import { SignIn, type SignInProps } from '@/components/blocks/sign-in'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/cn'

/** Everything the page says. Replace this object, the layout stays. */
export const signInContent = {
  product: 'Understage',
  /** One line each. */
  heading: ['Four rooms under', 'the old Regent.', 'Book one by the hour.'],
  boardTitle: 'Tonight',
  boardNote: 'Doors close at 23:00',
  opens: 16,
  closes: 23,
  rooms: [
    {
      name: 'The Pit',
      about: 'Drum kit, 8 people',
      booked: [
        [16, 18.5],
        [20, 22],
      ],
    },
    { name: 'Paint Shop', about: 'Upright piano, 5 people', booked: [[17, 21]] },
    {
      name: 'Trap Room',
      about: 'Vocal booth, 3 people',
      booked: [
        [16, 17],
        [18.5, 20],
        [21, 23],
      ],
    },
    { name: 'Fly Loft', about: 'Sprung floor, 12 people', booked: [[19, 23]] },
  ] as Room[],
}

interface Room {
  name: string
  about: string
  /** From and to, in hours. 18.5 is half past six. */
  booked: [number, number][]
}

const time = (hour: number) => `${Math.floor(hour)}:${hour % 1 ? '30' : '00'}`

/** The stretches between bookings. */
function free({ booked }: Room, opens: number, closes: number) {
  const gaps: [number, number][] = []
  let from = opens
  for (const [start, end] of booked) {
    if (start > from) gaps.push([from, start])
    from = end
  }
  if (from < closes) gaps.push([from, closes])
  return gaps
}

export interface SignInPageProps
  extends Partial<
    Pick<
      SignInProps,
      | 'onEmail'
      | 'onPassword'
      | 'onSendCode'
      | 'onCode'
      | 'providers'
      | 'defaultStep'
      | 'defaultEmail'
      | 'defaultProblem'
    >
  > {
  content?: typeof signInContent
  /** The board under the form can arrive later than the form, or not at all. */
  board?: 'ready' | 'loading' | 'error'
  /** Hour of the day as a number, for the line that marks now. */
  now?: number
  logo?: ReactNode
}

const wait = (ms = 700) => new Promise((done) => setTimeout(done, ms))

/**
 * The form sits beside one plain sentence, and what people come back to check, tonight's free
 * hours, is under it for everyone to read without signing in.
 */
export function SignInPage({
  content = signInContent,
  board = 'ready',
  now = 18.25,
  logo,
  // Stand-ins so the page works as it is. Replace them with calls to your own server.
  onEmail = async (email) => {
    await wait()
    return email.endsWith('.test')
      ? { field: 'email', message: 'No account uses this address. Check the spelling, or create one below.' }
      : 'password'
  },
  onPassword = async (_email, password) => {
    await wait()
    return password.length < 8
      ? { field: 'password', message: 'This password does not match. Try again, or ask for a code by email.' }
      : undefined
  },
  onSendCode = () => wait(),
  onCode = async (_email, code) => {
    await wait()
    return code === '000000' ? { reason: 'wrong' } : undefined
  },
  ...signIn
}: SignInPageProps) {
  const [signedIn, setSignedIn] = useState(false)
  const { opens, closes, rooms } = content
  const hours = Array.from({ length: closes - opens }, (_, i) => opens + i)
  const share = (hour: number) => `${((hour - opens) / (closes - opens)) * 100}%`

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <span className="flex items-center gap-2 font-semibold text-base">
          {logo}
          {content.product}
        </span>
        <a
          href="#rooms"
          className="rounded-xs text-muted-foreground text-sm underline-offset-4 hover:text-foreground hover:underline"
        >
          See the rooms
        </a>
      </header>

      <main className="flex flex-1 flex-col">
        <div className="mx-auto grid w-full max-w-6xl flex-1 content-center gap-x-16 gap-y-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <p className="type-display hidden text-5xl lg:block">
            {content.heading.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
          {signedIn ? (
            <p role="status" className="self-center text-lg">
              You are signed in. Your bookings open here.
            </p>
          ) : (
            <SignIn
              {...signIn}
              onEmail={onEmail}
              onPassword={async (email, password) => {
                const problem = await onPassword(email, password)
                if (!problem) setSignedIn(true)
                return problem
              }}
              onSendCode={onSendCode}
              onCode={async (email, code) => {
                const problem = await onCode(email, code)
                if (!problem) setSignedIn(true)
                return problem
              }}
              forgotHref="#reset"
              title={`Sign in to ${content.product}`}
              footer={
                <>
                  First time here?{' '}
                  <a
                    href="#create"
                    className="rounded-xs text-brand-text underline decoration-brand-line underline-offset-4 hover:decoration-current"
                  >
                    Create an account
                  </a>
                </>
              }
              className="max-w-none"
            />
          )}
        </div>

        <section id="rooms" aria-labelledby="rooms-title" className="border-t bg-sunken">
          <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8">
            <div className="flex items-baseline justify-between gap-4 pb-4">
              <h2 id="rooms-title" className="font-semibold text-base">
                {content.boardTitle}
              </h2>
              <p className="text-muted-foreground text-sm">{content.boardNote}</p>
            </div>
            {board === 'error' ? (
              <p className="pb-6 text-muted-foreground text-sm">
                The board did not load. Signing in still works, and it will be there too.
              </p>
            ) : (
              <div aria-busy={board === 'loading' || undefined}>
                <div aria-hidden className="ml-0 flex border-b pb-1.5 text-muted-foreground text-xs sm:ml-52">
                  {hours.map((hour, i) => (
                    <span key={hour} className={cn('flex-1', i % 2 === 1 && 'max-sm:invisible')}>
                      {time(hour)}
                    </span>
                  ))}
                </div>
                <ul className="divide-y divide-border">
                  {rooms.map((room) => {
                    const gaps = free(room, opens, closes)
                    return (
                      <li
                        key={room.name}
                        className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-0"
                      >
                        <div className="flex items-baseline gap-2 text-sm sm:grid sm:w-52 sm:gap-0 sm:pr-4">
                          <span className="font-medium">{room.name}</span>
                          <span className="text-muted-foreground text-xs">{room.about}</span>
                        </div>
                        <span className="sr-only">
                          {gaps.length
                            ? `Free ${gaps.map(([a, b]) => `${time(a)} to ${time(b)}`).join(', ')}`
                            : 'Fully booked'}
                        </span>
                        <div aria-hidden className="relative h-8 sm:h-9 sm:flex-1">
                          {board === 'loading' ? (
                            <Skeleton className="h-full rounded-sm" />
                          ) : (
                            <>
                              {room.booked.map(([a, b]) => (
                                <span
                                  key={a}
                                  className="absolute inset-y-0 mr-0.5 rounded-sm bg-secondary-hover"
                                  style={{ left: share(a), right: `calc(100% - ${share(b)} + 2px)` }}
                                />
                              ))}
                              {gaps.map(([a, b]) => (
                                <span
                                  key={a}
                                  className="absolute inset-y-0 flex items-center overflow-hidden rounded-sm border border-border-strong bg-background px-2 font-medium text-brand-text text-xs"
                                  style={{ left: share(a), right: `calc(100% - ${share(b)} + 2px)` }}
                                >
                                  {b - a >= 1 && <span className="truncate">Free</span>}
                                </span>
                              ))}
                              {now >= opens && now <= closes && (
                                <span
                                  className="absolute inset-y-0 w-0.5 bg-foreground sm:-inset-y-4"
                                  style={{ left: share(now) }}
                                />
                              )}
                            </>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}
