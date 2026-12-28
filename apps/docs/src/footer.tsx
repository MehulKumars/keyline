import { Link } from 'react-router'
import { repoUrl } from './lib/catalog'
import { guides } from './lib/guides'

const linkClass = 'rounded-sm hover:text-foreground'

/** Only links that go somewhere. */
export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap justify-between gap-x-12 gap-y-6 px-4 py-10 text-muted-foreground text-sm sm:px-6">
        <p>
          Keyline is made by <span className="text-foreground">Mehul Kumar</span>. MIT licence.
        </p>
        <nav aria-label="More" className="flex flex-wrap gap-x-6 gap-y-2">
          {guides.map((g) => (
            <Link key={g.slug} to={`/guides/${g.slug}`} className={linkClass}>
              {g.title}
            </Link>
          ))}
          <a href={repoUrl()} className={linkClass}>
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  )
}
