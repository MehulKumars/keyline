import type { Tokens } from '@tokens/build-theme'
import { type Measured, measurePairs } from '@tokens/pairs'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'

const NAMES: Record<string, string> = {
  'foreground/background': 'Main text on the page',
  'muted-foreground/background': 'Quiet text on the page',
  'muted-foreground/accent': 'Quiet text on a hovered row',
  'primary-foreground/primary': 'Label of the main button',
  'brand-foreground/brand': 'Label on the brand colour',
  'brand-text/background': 'Links on the page',
  'brand-text/brand-soft': 'A selected item',
  'destructive-text/destructive-soft': 'An error message',
  'input/background': 'Outline of a field',
}
const plain = (v: string) => v.replaceAll('-', ' ')

function Cell({ pair, tokens }: { pair: Measured; tokens: Tokens }) {
  const line = pair.needs === 3
  return (
    <td className="py-1.5 pl-4">
      <span className="flex items-center justify-end gap-2.5">
        <span className="tabular-nums">{pair.ratio.toFixed(1)}</span>
        <span
          aria-hidden="true"
          className="grid h-6 w-9 place-items-center rounded-xs font-semibold text-xs shadow-[0_0_0_1px_var(--border)]"
          style={{ background: tokens[pair.surface], color: tokens[pair.text] }}
        >
          {line ? (
            <span className="h-3 w-5 rounded-xs border" style={{ borderColor: tokens[pair.text] }} />
          ) : (
            'Aa'
          )}
        </span>
      </span>
    </td>
  )
}

/** Measured on the finished colours, not on what was asked for. */
export function Contrast(now: { light: Tokens; dark: Tokens }) {
  const [all, setAll] = useState(false)
  const box = useRef<HTMLElement>(null)
  const [seen, setSeen] = useState(false)
  const [{ light, dark }, setShown] = useState(now)
  // Measuring every pair takes a moment, so while a slider moves it only happens in view.
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setSeen(e?.isIntersecting ?? false))
    if (box.current) watch.observe(box.current)
    return () => watch.disconnect()
  }, [])
  useEffect(() => {
    if (seen) setShown({ light: now.light, dark: now.dark })
  }, [seen, now.light, now.dark])
  const [l, d] = useMemo(() => [measurePairs(light), measurePairs(dark)], [light, dark])
  const pairs = [...l, ...d]
  const failed = pairs.filter((p) => p.ratio < p.needs)
  const lowest = Math.min(...pairs.filter((p) => p.needs === 4.5).map((p) => p.ratio))
  const rows = l
    .map((pair, i) => ({ pair, other: d[i] as Measured, name: NAMES[`${pair.text}/${pair.surface}`] }))
    .filter((r) => all || r.name)
  return (
    <section ref={box} aria-labelledby="contrast" className="mx-auto w-full max-w-3xl px-5 py-14">
      <h2 id="contrast" className="type-display text-2xl">
        {failed.length ? `${failed.length} pairs are hard to read` : 'Everything can be read'}
      </h2>
      <p className="mt-2 max-w-[60ch] text-muted-foreground">
        {pairs.length} pairs of colours are measured in light and dark. Text needs 4.5 to 1 and the lowest
        here is {lowest.toFixed(1)}. Outlines need 3. The theme moves lightness until they pass, so you only
        choose the colour.
      </p>
      <table className="mt-6 w-full text-sm">
        <thead>
          <tr className="border-b border-b-border-strong">
            <th scope="col" className="py-2 text-left font-semibold">
              Pair
            </th>
            <th scope="col" className="py-2 text-right font-semibold">
              Light
            </th>
            <th scope="col" className="py-2 text-right font-semibold">
              Dark
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ pair, other, name }) => (
            <tr key={`${pair.text}/${pair.surface}`} className="border-b">
              <th scope="row" className="py-1.5 text-left font-normal">
                {name ?? `${plain(pair.text)} on ${plain(pair.surface)}`}
              </th>
              <Cell pair={pair} tokens={light} />
              <Cell pair={other} tokens={dark} />
            </tr>
          ))}
        </tbody>
      </table>
      <Button variant="outline" className="mt-5" onClick={() => setAll(!all)}>
        {all ? 'Show the main ones' : `Show all ${l.length}`}
      </Button>
    </section>
  )
}
