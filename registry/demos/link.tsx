import { Link } from '@/components/ui/link'

export function InText() {
  return (
    <p className="max-w-[65ch]">
      Read the <Link href="#care">care guide</Link> before washing, or check the{' '}
      <Link href="https://www.w3.org/WAI/" external>
        accessibility notes
      </Link>
      .
    </p>
  )
}

export function Quiet() {
  return (
    <ul className="grid gap-2 text-sm">
      {['Delivery', 'Returns', 'Repairs'].map((page) => (
        <li key={page}>
          <Link variant="quiet" href={`#${page.toLowerCase()}`}>
            {page}
          </Link>
        </li>
      ))}
    </ul>
  )
}
