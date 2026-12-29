import type { Raw } from './page.ts'

export interface Rule {
  id: string
  /** `error` is wrong whatever the design is. `look` needs somebody to look at the picture. */
  level: 'error' | 'look'
  /** What it means for the person in front of the screen. */
  why: string
  fix: string
}

const rule = (id: string, level: Rule['level'], why: string, fix: string): Rule => ({ id, level, why, fix })

export const rules: Rule[] = [
  rule(
    'script-error',
    'error',
    'Something stopped working while the page loaded.',
    'Fix the error first. Everything else may follow from it.',
  ),
  rule('not-found', 'error', 'A file the page asks for is not there.', 'Correct the address or take it out.'),
  rule(
    'missing-control',
    'error',
    'People came to do this, and there is nothing to do it with.',
    'Add the control, or say on the page why it is not possible.',
  ),
  rule(
    'sideways',
    'error',
    'The page moves left and right under the finger.',
    'Give the wide thing max-w-full or min-w-0, or a box of its own that scrolls.',
  ),
  rule(
    'overlap',
    'error',
    'Two texts lie on each other and neither can be read.',
    'Let them take room in the layout and do not place them by hand.',
  ),
  rule(
    'cut-text',
    'error',
    'The end of the text cannot be read.',
    'Let it wrap, make room, or write it shorter.',
  ),
  rule(
    'leaves-box',
    'error',
    'The text hangs out of its box.',
    'min-w-0 on the text and on its parent, or let it wrap.',
  ),
  rule(
    'covered',
    'error',
    'It cannot be pressed, because something lies on it.',
    'Move one of them, or set pointer-events-none on decoration.',
  ),
  rule(
    'low-contrast',
    'error',
    'Many people cannot read this, and nobody can in the sun.',
    'Use the text colour made for this background, such as text-muted-foreground or text-brand-text.',
  ),
  rule(
    'nameless',
    'error',
    'Somebody who cannot see it does not know what it does.',
    'Add aria-label with the action: "Delete note".',
  ),
  rule(
    'does-nothing',
    'error',
    'A button that does nothing is worse than no button.',
    'Make it work, or take it out.',
  ),
  rule('goes-nowhere', 'error', 'The link leads nowhere.', 'Give it a real address, or take it out.'),
  rule(
    'broken-text',
    'error',
    'A value is missing, and the page shows the hole.',
    'Fix the data, and decide what stands there when it is empty.',
  ),
  rule(
    'wrong-sum',
    'error',
    'The numbers do not add up, and people stop believing the page.',
    'Work the total out from the lines, do not write it by hand.',
  ),
  rule(
    'broken-picture',
    'error',
    'There is a hole where a picture should be.',
    'Correct the address of the picture.',
  ),
  rule('stretched', 'error', 'The picture is pulled out of shape.', 'object-cover or object-contain.'),
  rule(
    'font-missing',
    'error',
    'Another typeface is shown, with other widths.',
    'Load it, or take it out of the font stack.',
  ),
  rule(
    'no-alt',
    'error',
    'A screen reader reads out the file name.',
    'Say what the picture shows, or alt="" when it only decorates.',
  ),
  rule(
    'headline',
    'error',
    'It is not clear what the page is called.',
    'One h1 that says what this page is.',
  ),
  rule('head', 'error', 'Search, tabs and phones need it.', 'Add it to the head of the page.'),
  rule(
    'no-focus',
    'error',
    'With the keyboard nobody can see where they are.',
    'Leave the focus ring on. Never outline-none without something in its place.',
  ),

  rule(
    'empty',
    'look',
    'A large part of the screen says nothing.',
    'Is it calm on purpose? If not, let the content use the width, or bring what comes next up.',
  ),
  rule(
    'near-miss',
    'look',
    'It misses a line by a few pixels and looks like an accident.',
    'Put it on the line, or clearly away from it.',
  ),
  rule(
    'ragged-row',
    'look',
    'Boxes in a row that nearly end together look unfinished.',
    'Let them stretch, or take the boxes away.',
  ),
  rule('cramped', 'look', 'The text sticks to the edge of its box.', 'Give the box px-3 or more.'),
  rule(
    'small-target',
    'look',
    'It is hard to hit.',
    'hit-area makes it larger for the finger and not for the eye.',
  ),
  rule(
    'zooms-in',
    'look',
    'On an iPhone the page jumps when somebody taps the field.',
    'text-base on phones.',
  ),
  rule('tiny-text', 'look', 'It is hard to read.', 'text-xs is the smallest size there is.'),
  rule(
    'many-sizes',
    'look',
    'With so many sizes nothing is more important than the rest.',
    'Four sizes on a screen are enough. Use weight and colour.',
  ),
  rule('long-lines', 'look', 'The eye loses the start of the next line.', 'max-w-[65ch].'),
  rule('blurry', 'look', 'The picture is shown larger than it is.', 'Use a larger file, or show it smaller.'),
  rule(
    'heading-jump',
    'look',
    'A level is missing in the outline.',
    'Use the next level and change its size with a class.',
  ),
]
export const ruleById = new Map(rules.map((r) => [r.id, r]))

export interface Finding extends Raw {
  level: Rule['level']
  /** At which widths, and in which mode when only one has it. */
  at: string[]
}

/** The same fault at three widths is one fault. */
export function gather(measured: { at: string; found: Raw[] }[]): Finding[] {
  const out = new Map<string, Finding>()
  for (const { at, found } of measured)
    for (const f of found) {
      const key = `${f.rule} ${f.what}`
      const known = out.get(key)
      if (known) {
        if (!known.at.includes(at)) known.at.push(at)
      } else out.set(key, { ...f, level: ruleById.get(f.rule)?.level ?? 'look', at: [at] })
    }
  const order = new Map(rules.map((r, i) => [r.id, i]))
  return [...out.values()].sort((a, b) => (order.get(a.rule) ?? 99) - (order.get(b.rule) ?? 99))
}

/** One finding in a few lines, grouped by rule, so that the advice stands there once. */
export function report(findings: Finding[], most = 6): string {
  const lines: string[] = []
  for (const level of ['error', 'look'] as const) {
    const list = findings.filter((f) => f.level === level)
    if (!list.length) continue
    lines.push(level === 'error' ? 'Wrong, fix these:' : 'Look at these in the pictures, and decide:', '')
    for (const r of rules.filter((x) => x.level === level)) {
      const hits = list.filter((f) => f.rule === r.id)
      if (!hits.length) continue
      lines.push(`${r.id}: ${r.why} ${r.fix}`)
      for (const h of hits.slice(0, most)) lines.push(`  - ${h.what}: ${h.detail} (${h.at.join(', ')})`)
      if (hits.length > most) lines.push(`  - and ${hits.length - most} more`)
      lines.push('')
    }
  }
  return lines.join('\n').trimEnd()
}
