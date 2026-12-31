import { Link } from 'react-router'
import { repoUrl } from './lib/catalog'
import { guideGroups } from './lib/guides'

const linkClass = 'rounded-sm pointer-coarse:py-1.5 hover:text-foreground'

/** Only links that go somewhere. The first guides are enough here, the guides page has them all. */
export function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap justify-between gap-x-12 gap-y-6 px-4 py-10 text-muted-foreground text-sm sm:px-6">
        <p>
          Kulfi UI is made by <span className="text-foreground">Mehul Kumar</span>. MIT licence.
        </p>
        <nav aria-label="More" className="flex flex-wrap gap-x-6 gap-y-2">
          {guideGroups[0]?.guides.map((g) => (
            <Link key={g.slug} to={`/guides/${g.slug}`} className={linkClass}>
              {g.title}
            </Link>
          ))}
          <Link to="/guides/layout" className={linkClass}>
            Learn to design
          </Link>
          <a href={repoUrl()} className={linkClass}>
            GitHub
          </a>
        </nav>
      </div>
    </footer>
  )
}
