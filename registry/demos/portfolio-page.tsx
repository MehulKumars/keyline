import { GamePortfolioPage, PortfolioPage } from '@/components/pages/portfolio-page'

/** Words first: a sentence, large names, some writing. Follows the theme you pick; made for Primer. */
export function Developer() {
  return <PortfolioPage />
}

/** Pictures first: the newest game fills the window. Always in Nightshift, dark. */
export function GameDeveloper() {
  return (
    <div data-theme="nightshift" className="dark bg-background font-sans text-base text-foreground">
      <GamePortfolioPage />
    </div>
  )
}
