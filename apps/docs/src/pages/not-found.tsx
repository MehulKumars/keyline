import { Link } from 'react-router'
import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { titleFor } from '../lib/head'
import { useTitle } from '../lib/hooks'

export default function NotFound({ what = 'page' }: { what?: 'page' | 'part' }) {
  useTitle(titleFor.missing)
  return (
    <main id="main" className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
      <h1 className="type-display text-4xl">There is no {what} here</h1>
      <p className="mt-4 max-w-[52ch] text-lg text-muted-foreground">
        The address may be old, or have a typing mistake in it. Every part is in the list.
      </p>
      <Link to="/parts" className={cn(buttonVariants({ size: 'lg' }), 'mt-8')}>
        See all parts
      </Link>
    </main>
  )
}
