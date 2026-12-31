import { Toggle } from '@base-ui/react/toggle'
import { ToggleGroup } from '@base-ui/react/toggle-group'
import { themes } from '@tokens/themes'
import { setLook, useLook } from './lib/theme'

const BODY =
  'M7.94 15Q9.50 2 22.50 2H25.50Q38.50 2 40.06 15L44.16 49Q45.00 56 38.00 56H10.00Q3.00 56 3.84 49Z'

/** The top half, with an edge that ran a little before it froze. */
const DIP =
  'M7.94 15Q9.50 2 22.50 2H25.50Q38.50 2 40.06 15L41.39 26c-1.5 6-7 6-8.5 1s-6.5-3-7 2.5-7.5 6-8.5 0S9.81 24.5 6.61 26Z'

/** One theme as a kulfi: its brand colour, dipped in its ink. The one you are eating has a bite out of it. */
function Kulfi({ theme }: { theme: string }) {
  // Cream has no colour of its own, so there the brand is what it is dipped in.
  const cream = theme === 'malai'
  return (
    <svg viewBox="0 0 48 76" aria-hidden="true" className="h-16 w-auto overflow-visible sm:h-19">
      <mask id={`bite-${theme}`}>
        {/* design-ok: in a mask white shows and black hides, whatever the theme */}
        <path d="M-9-9h70v100H-9z" fill="#fff" />
        <g
          // design-ok: the same mask
          fill="#000"
          className="origin-[42px_10px] scale-0 transition-transform duration-quick ease-out group-data-pressed:scale-100"
        >
          <circle cx="41" cy="6" r="10" />
          <circle cx="45" cy="20" r="7" />
        </g>
      </mask>
      {/* Inside, so that the theme gives the colours and the page the size. */}
      <g data-theme={theme}>
        <rect x="20" y="60" width="8" height="16" rx="4" className="fill-border-strong" />
        <g mask={`url(#bite-${theme})`}>
          <path d={BODY} className={cream ? 'fill-brand-soft dark:fill-brand-text' : 'fill-brand'} />
          <path d={DIP} className={cream ? 'fill-brand dark:fill-foreground' : 'fill-foreground'} />
        </g>
      </g>
    </svg>
  )
}

/** A kulfi for each theme. Pressing one changes the whole page to that flavour. */
export function ThemeRow() {
  const { theme } = useLook()
  return (
    <ToggleGroup
      aria-label="Flavour"
      value={[theme]}
      onValueChange={([next]) => next && setLook({ theme: next })}
      className="grid grid-cols-5 gap-x-2 gap-y-6 lg:grid-cols-10"
    >
      {themes.map((t) => (
        <Toggle
          key={t.id}
          value={t.id}
          data-line
          className="group grid min-w-0 justify-items-center gap-3 rounded-md text-muted-foreground text-sm hover:text-foreground data-pressed:font-medium data-pressed:text-foreground"
        >
          <span className="transition-transform duration-quick ease-out group-hover:-translate-y-1 group-active:translate-y-0 group-data-pressed:-translate-y-1.5">
            <Kulfi theme={t.id} />
          </span>
          <span className="min-w-0 max-sm:text-xs">{t.title}</span>
        </Toggle>
      ))}
    </ToggleGroup>
  )
}
