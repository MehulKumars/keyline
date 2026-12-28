import { ArticleHeader } from '@/components/blocks/article-header'

/** Hours of light through a year in Tromsø, one bar a week. */
function DaylightYear() {
  const weeks = Array.from({ length: 52 }, (_, i) => {
    const h = 12 + 13.5 * Math.sin(((i - 11.5) / 52) * Math.PI * 2)
    return Math.min(24, Math.max(0, h))
  })
  return (
    <div
      className="flex h-56 items-center gap-[0.35%] bg-sunken px-[4%] sm:h-80"
      role="img"
      aria-label="Fifty-two bars, short in winter, tall in summer. In midsummer they fill the whole height."
    >
      {weeks.map((h, i) => (
        <span
          key={i}
          className={h >= 24 ? 'flex-1 rounded-full bg-brand' : 'flex-1 rounded-full bg-foreground/25'}
          style={{ height: `${Math.max(2, (h / 24) * 78)}%` }}
        />
      ))}
    </div>
  )
}

/** With a drawing at full width under the title. */
export function WithPicture() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <ArticleHeader
        title="A year without a clock"
        summary="What happens to a small village’s opening hours when the sun stops setting, and what a calendar app can learn from it."
        author={{ name: 'Runa Eide', href: '#runa' }}
        date="21 June 2026"
        dateTime="2026-06-21"
        readingTime="12 minutes"
        topic={{ label: 'Time and calendars', href: '#time' }}
        media={<DaylightYear />}
        caption="Hours of daylight in Tromsø, one bar for each week. The coloured weeks have no night."
      />
    </div>
  )
}

/** Only words. The facts line up with the bottom of the summary. */
export function PlainText() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <ArticleHeader
        title="How we count birds that will not sit still"
        summary="Two people, one field, and a rule for when to stop."
        date="3 November 2026"
        dateTime="2026-11-03"
        updated="18 November 2026"
        readingTime="5 minutes"
      />
    </div>
  )
}
