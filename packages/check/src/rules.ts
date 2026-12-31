import {
  apart,
  attr,
  classes,
  type Doc,
  type El,
  has,
  stringsIn,
  type Text,
  textOf,
  within,
} from './markup.ts'

/** `error` breaks the system. `hint` is a habit that makes a page look machine-made. */
export type Level = 'error' | 'hint'

export interface Hit {
  pos: number
  message: string
  fix?: string
}

export interface Context extends Doc {
  path: string
  ext: string
  /** Names of the parts this project has, such as `button`. */
  parts: Set<string>
}

export interface Rule {
  id: string
  level: Level
  /** What to do instead. */
  fix: string
  find: (c: Context) => Hit[]
}

const PALETTE =
  'slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose'
const COLOR_UTIL =
  'bg|text|border(?:-[trblxyse])?|ring|ring-offset|from|via|to|fill|stroke|outline|decoration|shadow|accent|caret|divide|placeholder'
const EDGE = '(?<![\\w.-])'

const isMarkup = (c: Context) => c.ext !== 'css'
/** Files that make up the kit itself. Raw elements have to live somewhere. */
const isPart = (c: Context) => /components\/(ui|motion|backgrounds|illustrations)\//.test(c.path)
/** Pages that show a part in all its forms are not screens. */
const isShowcase = (c: Context) => /(^|\/)demos\/|\.(stories|test|spec)\.|(^|\/)bench\./.test(c.path)

const isButton = (e: El) => /^(button|Button|IconButton)$/.test(e.name)
const isLink = (e: El) => /^(a|Link|NavLink)$/.test(e.name)
const isHeading = (e: El) => /^h[1-6]$/.test(e.name)
const isIcon = (e: El) => e.name === 'svg' || /Icon$/.test(e.name) || e.name === 'Icon'
const isPanel = (e: El) => /^(Card|Panel)$/.test(e.name) || /(?<![\w:-])panel(?![\w-])/.test(classes(e))
/** Icon packages have an `Image` too. That one is a drawing, not a picture. */
const pictures = (c: Context) => {
  const icon = /import\s*\{[^}]*\bImage\b(?!\s+as)[^}]*\}\s*from\s*['"][^'"]*(?:icon|lucide)/i.test(c.code)
  return c.elements.filter((e) => e.name === 'img' || (e.name === 'Image' && !icon))
}
const isPopup = (e: El) =>
  /(Dialog|Sheet|Drawer|Popover|Menu|Tooltip|Portal|Popup|Toast|Select|HoverCard)\w*$/.test(e.name)

function every(text: string, re: RegExp, hit: (m: RegExpExecArray) => Hit | null): Hit[] {
  const out: Hit[] = []
  for (const m of text.matchAll(re)) {
    const h = hit(m as RegExpExecArray)
    if (h) out.push(h)
  }
  return out
}

/** Name of the CSS property (or object key) that a position belongs to. */
function property(code: string, pos: number): string {
  const before = code.slice(Math.max(0, pos - 400), pos)
  const start = Math.max(before.lastIndexOf(';'), before.lastIndexOf('{'), before.lastIndexOf('}'))
  return /^\s*['"]?([\w-]+)['"]?\s*:/.exec(before.slice(start + 1).replace(/^\s*style="/, ''))?.[1] ?? ''
}

/** Words people read: text between tags, plus quoted strings that contain a space and are not class lists. */
function copy(c: Context): Text[] {
  if (!isMarkup(c)) return []
  const inTags = c.elements.flatMap((e) =>
    /^(code|pre|kbd|style|script|title)$/.test(e.name) ? [] : e.texts,
  )
  const seen = new Set(inTags.map((t) => t.pos))
  const quoted = c.strings.filter(
    (s) =>
      !seen.has(s.pos) &&
      /^[\p{Lu}\p{N}]/u.test(s.text.trim()) &&
      /\s/.test(s.text.trim()) &&
      !/(?:^|\s)[a-z-]+[:[][\w[-]/.test(s.text) &&
      !/(?:from|import)\s*$/.test(c.code.slice(Math.max(0, s.pos - 9), s.pos - 1)),
  )
  return [...inTags, ...quoted]
}

const inCopy = (c: Context, re: RegExp, hit: (m: RegExpExecArray) => Hit | null) =>
  copy(c).flatMap((t) =>
    every(t.text, re, (m) => {
      const h = hit(m)
      return h && { ...h, pos: t.pos + m.index }
    }),
  )

/** Top-level functions, so two components in one file are judged apart. */
function views(c: Context): El[][] {
  if (!/^[jt]sx$/.test(c.ext)) return [c.elements]
  const starts = [
    ...c.code.matchAll(/^(?:export\s+)?(?:default\s+)?(?:async\s+)?(?:function|const|class)\s+\w+/gm),
  ].map((m) => m.index)
  const groups = new Map<number, El[]>()
  for (const e of c.elements) {
    const key = starts.findLastIndex((s) => s <= e.pos)
    groups.set(key, [...(groups.get(key) ?? []), e])
  }
  return [...groups.values()]
}

const looksNamed = (e: El): boolean =>
  e.spread ||
  has(
    e,
    'aria-label',
    'aria-labelledby',
    'title',
    ':aria-label',
    'label',
    'children',
    'set:html',
    'dangerouslySetInnerHTML',
  )

/** True when someone using a screen reader hears nothing. Unknown content counts as named. */
function silent(e: El): boolean {
  if (e.dynamic || e.texts.length) return false
  return e.children.every((ch) => {
    if (isIcon(ch)) return !has(ch, 'aria-label', 'title') && !textOf(ch)
    if (ch.name === 'img' || ch.name === 'Image') return !attr(ch, 'alt')?.value
    if (/^[A-Z]/.test(ch.name) && !ch.children.length && !ch.texts.length) return false
    if (looksNamed(ch)) return false
    return silent(ch)
  })
}

const quote = (s: string) => `"${s.length > 48 ? `${s.slice(0, 45)}...` : s}"`

export const rules: Rule[] = [
  {
    id: 'raw-color',
    level: 'error',
    fix: 'Use a named colour: bg-primary, text-muted-foreground, border-border, or var(--brand) in CSS.',
    find: (c) => {
      const raw =
        /#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])|(?<![\w-])(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(\s*[\d.]/gi
      const named =
        /(?<=[:\s,('"])(?:white|black|red|blue|green|purple|violet|indigo|orange|pink|yellow|teal|gr[ae]y)(?=['"\s;,)}!])/g
      const says = 'is a raw colour, so it will not follow the theme or dark mode.'
      // Only where it is sure to be a colour: a stylesheet or a style attribute. `color="green"` can be a variant.
      const words = every(c.code, named, (m) => {
        const before = c.code.slice(Math.max(0, m.index - 300), m.index)
        const style = /style=(?:\{\{([^}]*)|"([^"]*))$/.exec(before)?.slice(1).join('')
        const prop =
          c.ext === 'css'
            ? property(c.code, m.index)
            : /(?:^|[;,{])\s*([\w-]+)\s*:[^;:]*$/.exec(style ?? '')?.[1]
        return /^(?:color|background|fill|stroke|border|outline)(?![\w-]*(?:image|style|width))/i.test(
          prop ?? '',
        )
          ? { pos: m.index, message: `${m[0]} ${says}` }
          : null
      })
      const values = every(c.code, raw, (m) => {
        const pos = m.index
        const before = c.code.slice(Math.max(0, pos - 60), pos)
        const css = c.ext === 'css' || property(c.code, pos) !== ''
        const prop = property(c.code, pos)
        // A variable is where a raw colour belongs. A mask uses black only as "show this".
        if (prop.startsWith('--') || /mask/i.test(prop) || /mask-\[[^\]\s]*$/.test(before)) return null
        if (m[0][0] === '#') {
          const address =
            /(?:(?:href|to|id|xlinkHref|xlink:href)=\{?|\b(?:href|id|hash)\s*:\s*|(?:querySelector(?:All)?|closest|matches)\(\s*)["'`]?$|url\(["']?$/
          if (address.test(before)) return null
          // In a stylesheet a colour follows a property. Without one this is a selector: #feed { ... }.
          if (c.ext === 'css' && !prop) return null
          const colored =
            /(?:color|fill|stroke|background|border|shadow|gradient|outline)[\w-]*["']?\s*[=:({][^;\n]*$/i
          const inClass = /-\[[^\]\s]*$/.test(before)
          // "#204819" is an order number unless something about it says colour.
          if (/^#\d+$/.test(m[0]) && !colored.test(before) && !inClass) return null
          if (!inClass && !css && !/["'`(,:\s]$/.test(before)) return null
          if (!css && !inClass && !/["'`][^"'`<>]*$/.test(before)) return null
        }
        const line = c.code.slice(c.code.lastIndexOf('\n', pos) + 1, pos)
        if (/theme-color|themeColor/.test(line)) return null
        const shown = m[0][0] === '#' ? m[0] : `${m[0].split('(')[0]}(...)`
        return { pos, message: `${shown} ${says}` }
      })
      return [...values, ...words]
    },
  },
  {
    id: 'palette-color',
    level: 'error',
    fix: 'Use a named colour: bg-brand-soft, text-success-text, bg-muted. The list is in DESIGN.md under Colors.',
    find: (c) =>
      every(
        c.code,
        new RegExp(`${EDGE}(?:${COLOR_UTIL})-(?:${PALETTE})-(?:50|[1-9]00|950)\\b`, 'g'),
        (m) => ({
          pos: m.index,
          message: `${m[0]} is from Tailwind's own palette, so it does not follow the theme. Where Kulfi UI switched that palette off, it draws nothing.`,
        }),
      ),
  },
  {
    id: 'black-white',
    level: 'error',
    fix: 'Use bg-background, bg-card or text-foreground, or the partner of the fill, such as text-primary-foreground.',
    find: (c) =>
      every(
        c.code,
        new RegExp(`${EDGE}(?:(?:${COLOR_UTIL})-(?:white|black)(?![\\w/-])|text-(?:white|black)/\\d+)`, 'g'),
        (m) => ({
          pos: m.index,
          message: `${m[0]} stays the same in dark mode.`,
        }),
      ),
  },
  {
    id: 'off-scale',
    level: 'error',
    fix: 'Use the scale: p-3, gap-4, text-sm, rounded-md, h-control-md. If you need a new size, change the theme.',
    find: (c) => [
      ...every(
        c.code,
        new RegExp(
          `${EDGE}-?(?:p[trblxyse]?|m[trblxyse]?|gap(?:-[xy])?|space-[xy]|text|rounded(?:-[trblse]{1,2})?|leading|tracking)-\\[-?[\\d.]+(?:px|rem|em)\\]`,
          'g',
        ),
        (m) => {
          // Up to 4px is a nudge by eye, and em follows the text it sits in.
          const n = Math.abs(Number.parseFloat(m[0].split('[')[1] as string))
          const px = m[0].endsWith('rem]') ? n * 16 : n
          if (/^-?(?:p|m|gap|space)/.test(m[0]) && px <= 4) return null
          if (/em\]$/.test(m[0]) && !/rem\]$/.test(m[0]) && !/tracking|leading/.test(m[0])) return null
          return {
            pos: m.index,
            message: `${m[0]} is a size of its own, so it will not change with the theme.`,
          }
        },
      ),
      ...every(c.code, new RegExp(`${EDGE}(?:h|size)-\\[(\\d+)px\\]`, 'g'), (m) =>
        Number(m[1]) >= 24 && Number(m[1]) <= 56
          ? {
              pos: m.index,
              message: `${m[0]} is a control size written by hand.`,
              fix: 'Use h-control-sm, h-control-md or h-control-lg (size-control-* for squares).',
            }
          : null,
      ),
    ],
  },
  {
    id: 'transition-all',
    level: 'error',
    fix: 'Name what moves: transition-colors, transition-opacity, or transition-[opacity,scale].',
    find: (c) =>
      every(c.code, new RegExp(`${EDGE}transition-all\\b|transition(?:-property)?:\\s*all\\b`, 'g'), (m) => ({
        pos: m.index,
        message:
          'Animating everything also animates layout, which stutters and moves things nobody meant to move.',
      })),
  },
  {
    id: 'nameless-control',
    level: 'error',
    fix: 'Add aria-label with what it does, such as aria-label="Close".',
    find: (c) =>
      c.elements
        .filter((e) => isButton(e) || isLink(e))
        // render={<Button />} takes its content and labels from the tag around it.
        .filter((e) => !(e.host && (looksNamed(e.host) || !silent(e.host) || !e.host.order.length)))
        .filter((e) => {
          if (looksNamed(e) || !silent(e)) return false
          const render = attr(e, 'render')
          if (render && /aria-label|children/.test(render.value)) return false
          const empty = !e.children.length
          // An empty <a> or <Button render> that is a target or gets content elsewhere.
          return !(
            empty &&
            !e.host &&
            (has(e, 'id', 'name') || (e.name !== 'button' && !/icon/.test(attr(e, 'size')?.value ?? '')))
          )
        })
        .map((e) => ({
          pos: e.pos,
          message: `This ${isLink(e) ? 'link' : 'button'} has only an icon, so a screen reader says nothing useful.`,
        })),
  },
  {
    id: 'image-alt',
    level: 'error',
    fix: 'Say what the picture shows in alt. Use alt="" when it is only decoration.',
    find: (c) =>
      pictures(c)
        .filter((e) => !e.spread && !has(e, 'alt', ':alt', '[alt]'))
        .map((e) => ({ pos: e.pos, message: 'This picture has no alt text.' })),
  },
  {
    id: 'image-size',
    level: 'error',
    fix: 'Give width and height, or a class such as aspect-video or size-10.',
    find: (c) =>
      pictures(c)
        .filter((e) => !e.spread && !has(e, 'fill', 'style', ':style'))
        // An imported file brings its size along: <Image src={logo} />.
        .filter((e) => {
          const src = attr(e, 'src')
          return !(e.name === 'Image' && src?.kind === 'code' && /^\s*\w+\s*$/.test(src.value))
        })
        .filter((e) => !(has(e, 'width', ':width') && has(e, 'height', ':height')))
        .filter((e) => {
          const cl = classes(e)
          if (/(?<![\w-])(?:size|h|min-h|aspect|inset)-/.test(cl)) return false
          const p = e.parent
          const styled = p && /(?<![\w-])(?:size|h|aspect)-/.test(classes(p))
          // A class can carry its size in a stylesheet we cannot see, or in the <style> of the same file.
          const elsewhere = (c.ext === 'html' || /<style\b/.test(c.code)) && has(e, 'class')
          const module = /^\s*\w*styles?[.[]/i.test(attr(e, 'className')?.value ?? '')
          return !styled && !elsewhere && !module
        })
        .map((e) => ({ pos: e.pos, message: 'This picture has no size, so the page jumps when it loads.' })),
  },
  {
    id: 'heading-jump',
    level: 'error',
    fix: 'Go down one level at a time. Change how it looks with classes, not with the tag.',
    find: (c) =>
      views(c).flatMap((els) => {
        const hs = els.filter(isHeading)
        return hs.flatMap((h, i) => {
          const prev = hs[i - 1]
          if (!prev) return []
          // <Section title="Bills"> may well hold the heading in between.
          const titled = (e: El) => /^[A-Z]/.test(e.name) && has(e, 'title', 'heading')
          if (els.some((e) => titled(e) && e.pos > prev.pos && e.pos < h.pos)) return []
          const [a, b] = [Number(prev.name[1]), Number(h.name[1])]
          return b > a + 1 ? [{ pos: h.pos, message: `The heading level jumps from h${a} to h${b}.` }] : []
        })
      }),
  },
  {
    id: 'raw-element',
    level: 'error',
    fix: 'Use the part that is already in the project.',
    find: (c) => {
      if (!/^(tsx|jsx|astro)$/.test(c.ext) || isPart(c)) return []
      const which = (e: El): string => {
        if (e.name === 'button') return 'button'
        if (e.name === 'select' || e.name === 'textarea') return e.name
        if (e.name !== 'input') return ''
        const type = attr(e, 'type')?.value ?? 'text'
        if (/hidden|file|image/.test(type)) return ''
        return { checkbox: 'checkbox', radio: 'radio-group', range: 'slider' }[type] ?? 'input'
      }
      return c.elements.flatMap((e) => {
        const part = which(e)
        if (!part || !c.parts.has(part) || e.host) return []
        const name = part.replace(/(^|-)(\w)/g, (_, _d, l: string) => l.toUpperCase())
        return [
          {
            pos: e.pos,
            message: `A bare <${e.name}> misses the states the ${name} part has.`,
            fix: `Use ${name} from components/ui/${part}.`,
          },
        ]
      })
    },
  },
  {
    id: 'zoom-disabled',
    level: 'error',
    fix: 'Use content="width=device-width, initial-scale=1" and nothing more.',
    find: (c) =>
      every(
        c.code,
        /user-scalable\s*=\s*(?:no|0)|maximum-scale\s*=\s*1(?![\d.])|userScalable:\s*false|maximumScale:\s*1\b/g,
        (m) => ({
          pos: m.index,
          message: 'Zoom is switched off, so people who need larger text cannot read the page.',
        }),
      ),
  },
  {
    id: 'filler',
    level: 'error',
    fix: 'Write the real thing. If you do not have it, write a clear placeholder and say so.',
    find: (c) =>
      every(
        c.code,
        /\blorem ipsum\b|\bdolor sit amet\b|\b(?:John|Jane) (?:Doe|Smith)\b|(?<![\w@./-])Acme(?: Inc| Corp)?\b(?![-/.]\w)/gi,
        (m) => ({
          pos: m.index,
          message: `${quote(m[0])} is filler text.`,
        }),
      ),
  },

  // From here on: habits that make a page look machine-made.
  {
    id: 'gradient-text',
    level: 'hint',
    fix: 'One flat colour: text-foreground.',
    find: (c) =>
      every(c.code, /(?<![\w-])bg-clip-text\b|background-clip:\s*text\b/g, (m) => ({
        pos: m.index,
        message: 'The text is filled with a gradient.',
      })),
  },
  {
    id: 'capital-label',
    level: 'hint',
    fix: 'Take the label away, or write it in sentence case at text-sm text-muted-foreground.',
    find: (c) => [
      ...c.strings.flatMap((s) => {
        const at = /(?<![\w-])uppercase(?![\w-])/.exec(s.text)
        return at && /(?<![\w-])tracking-(?!tight|normal)/.test(s.text)
          ? [{ pos: s.pos + at.index, message: 'A small label in spaced capitals.' }]
          : []
      }),
      ...every(c.code, /text-transform:\s*uppercase/g, (m) => {
        const [a, b] = [c.code.lastIndexOf('{', m.index), c.code.indexOf('}', m.index)]
        return /letter-spacing:\s*(?!-|0\b)/.test(c.code.slice(a, b))
          ? { pos: m.index, message: 'A small label in spaced capitals.' }
          : null
      }),
    ],
  },
  {
    id: 'headline-pill',
    level: 'hint',
    fix: 'Take it out. News goes in a banner or in the changelog.',
    find: (c) =>
      c.elements
        .filter((e) => e.name === 'h1' && e.parent)
        .flatMap((h) => {
          const sib = h.parent?.children ?? []
          const before = sib[sib.indexOf(h) - 1]
          if (!before || isHeading(before)) return []
          const pill = [before, ...before.children].find(
            (e) =>
              e.name === 'Badge' ||
              (/(?<![\w-])rounded-full(?![\w-])/.test(classes(e)) &&
                /(?<![\w-])text-(?:xs|sm)(?![\w-])/.test(classes(e))),
          )
          return pill && textOf(pill)
            ? [{ pos: pill.pos, message: 'A pill badge sits on top of the headline.' }]
            : []
        }),
  },
  {
    id: 'accent-word',
    level: 'hint',
    fix: 'Set the whole headline in one colour and one style.',
    find: (c) =>
      c.elements
        .filter((e) => /^(span|em|i|strong|mark|b)$/.test(e.name) && e.texts.length)
        .filter((e) => {
          const h = within(e, isHeading)
          if (!h || !/^h[1-3]$/.test(h.name) || textOf(h) === textOf(e)) return false
          return (
            /^(em|i|mark)$/.test(e.name) ||
            /(?<![\w-])(?:text-(?:brand|primary|success|info|warning|destructive|transparent|chart)|italic|font-serif|bg-clip-text)/.test(
              classes(e),
            )
          )
        })
        .map((e) => ({
          pos: e.pos,
          message: `${quote(textOf(e))} is set apart from the rest of the headline.`,
        })),
  },
  {
    id: 'equal-cards',
    level: 'hint',
    fix: 'Use a list, a table, or one big and two small. Equal cards are for equal things, such as search results.',
    find: (c) => {
      const flat = (e: El): El[] =>
        e.children.flatMap((ch) =>
          /^(div|span|CardHeader|CardContent|header)$/.test(ch.name) ? flat(ch) : [ch],
        )
      const card = (e: El) => {
        const inner = flat(e)
        return (
          inner.length === 3 &&
          (isIcon(inner[0] as El) || /\.(icon|Icon)$|^Icon$/.test((inner[0] as El).name)) &&
          /^(h[2-6]|CardTitle)$/.test((inner[1] as El).name) &&
          /^(p|CardDescription)$/.test((inner[2] as El).name)
        )
      }
      return c.elements.flatMap((e) => {
        const cards = e.children.filter(card)
        const row = /(?<![\w])grid-cols-[2-4]\b/.test(classes(e))
        const n = cards.length
        if (n >= 3 || (n === 1 && row && cards[0]?.repeated))
          return [
            {
              pos: (cards[0] as El).pos,
              message: 'A row of equal cards, each an icon, a title and a sentence.',
            },
          ]
        return []
      })
    },
  },
  {
    id: 'nested-panel',
    level: 'hint',
    fix: 'Keep the outer panel. Separate what is inside with space or a divider.',
    find: (c) =>
      c.elements
        .filter((e) => isPanel(e) && within(e, (p) => isPanel(p) || isPopup(p)) && !e.host)
        .filter((e) => isPanel(within(e, (p) => isPanel(p) || isPopup(p)) as El))
        .map((e) => ({ pos: e.pos, message: 'A panel inside a panel.' })),
  },
  {
    id: 'hover-lift',
    level: 'hint',
    fix: 'If a click does something, change the background a little: hover:bg-muted. If not, no hover at all.',
    find: (c) =>
      every(
        c.code,
        new RegExp(`${EDGE}hover:(?:-translate-y-[\\w[\\].]+|scale-(?:1\\d\\d|\\[1\\.[^\\]]+\\]))`, 'g'),
        (m) => ({
          pos: m.index,
          message: `${m[0]} makes the thing jump when the pointer passes over it.`,
        }),
      ),
  },
  {
    id: 'glow',
    level: 'hint',
    fix: 'Take it out. Let a real picture or the product be the loud thing.',
    find: (c) =>
      c.elements
        .filter(
          (e) =>
            /(?<![\w-])blur-(?:2xl|3xl|\[\d{2,}px\])/.test(classes(e)) &&
            /(?<![\w-])absolute(?![\w-])/.test(classes(e)),
        )
        .map((e) => ({ pos: e.pos, message: 'A blurred blob of colour as decoration.' })),
  },
  {
    id: 'emoji-icon',
    level: 'hint',
    fix: 'Use a Phosphor icon if it adds meaning. Otherwise use no icon.',
    find: (c) => {
      if (!isMarkup(c)) return []
      const lead = /^(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F)/u
      const texts = [...c.elements.flatMap((e) => e.texts), ...c.strings]
      const seen = new Set<number>()
      return texts.flatMap((t) => {
        const m = lead.exec(t.text.trim())
        if (!m || seen.has(t.pos)) return []
        seen.add(t.pos)
        return [{ pos: t.pos, message: `${m[0]} is used as an icon. It looks different on every device.` }]
      })
    },
  },
  {
    id: 'end-arrow',
    level: 'hint',
    fix: 'End on the word. The link already says it goes somewhere.',
    find: (c) =>
      c.elements
        .filter((e) => isLink(e) || isButton(e))
        .flatMap((e) => {
          const t = textOf(e)
          return /\p{L}.*(?:→|↗|➜|›|»|->|>>)\s*$/u.test(t)
            ? [{ pos: e.pos, message: `${quote(t)} ends with an arrow.` }]
            : []
        }),
  },
  {
    id: 'dot-meta',
    level: 'hint',
    fix: 'Use space, a line each, or a sentence: "Lisbon, 4 days ago".',
    find: (c) => {
      if (!isMarkup(c)) return []
      // The name of a browser tab is one line, and a dot is how it is usually divided.
      const skip = /^(li|code|pre|title)$/
      const texts = c.elements.flatMap((e) => (skip.test(e.name) ? [] : e.texts))
      const seen = new Set(
        c.elements
          .flatMap((e) => (e.name === 'title' || !skip.test(e.name) ? e.texts : []))
          .map((t) => t.pos),
      )
      const titled = (pos: number) => /(document\.title\s*=|<title>)[^;\n<]*$/.test(c.code.slice(0, pos))
      const all = [...texts, ...c.strings.filter((s) => !seen.has(s.pos))]
      return (
        all
          .filter(
            (t) => /(?:^|\S\s?)[·•](?:\s?\S|$)/.test(t.text) && !/^[•·]{2,}$/.test(t.text.replace(/\s/g, '')),
          )
          // Last, because it reads the file from the start.
          .filter((t) => !titled(t.pos))
          .map((t) => ({ pos: t.pos, message: 'Bits of small text joined with dots.' }))
      )
    },
  },
  {
    id: 'step-numbers',
    level: 'hint',
    fix: 'Number only real steps, as a list with plain 1, 2, 3.',
    find: (c) => {
      if (!isMarkup(c)) return []
      const all = [...c.elements.flatMap((e) => e.texts), ...c.strings]
      const at = ['01', '02', '03'].map((n) => all.find((t) => t.text.trim() === n))
      // 01 to 12 is a list of months, not decoration.
      const months = all.some((t) => t.text.trim() === '07')
      return at.every(Boolean) && !months
        ? [{ pos: (at[0] as Text).pos, message: '01, 02, 03 used as decoration.' }]
        : []
    },
  },
  {
    id: 'sales-words',
    level: 'hint',
    fix: 'Say what it does, in words the person uses.',
    find: (c) =>
      inCopy(
        c,
        /\bseamless(?:ly)?\b|\belevates?\b|\beffortless(?:ly)?\b|\bpowerful\b|\bsupercharge\w*|\brevolution(?:ize|ary)\w*|\bgame[- ]chang\w+|\bcutting[- ]edge\b|\bblazing(?:ly)?[- ]fast\b|\bnext[- ]level\b|\bunlock\w*\s+(?:(?:the|your|new|full|true|its)\s+)*(?:power|potential|growth|possibilit\w+|value|insights?|productivity|creativity)\b|\bnot just\b[^.]{2,60}\b(?:but|it'?s)\b|\boops\b/gi,
        (m) => ({ pos: m.index, message: `${quote(m[0])} says nothing about the product.` }),
      ),
  },
  {
    id: 'vague-label',
    level: 'hint',
    fix: 'Name what happens: "Send invoice", "Read the install guide".',
    find: (c) =>
      c.elements
        .filter((e) => (isButton(e) || isLink(e)) && !e.dynamic)
        .filter((e) =>
          /^(?:get started|learn more|read more|click here|submit|explore|discover more)[\s→.!]*$/i.test(
            textOf(e),
          ),
        )
        .map((e) => ({ pos: e.pos, message: `${quote(textOf(e))} could be on any page.` })),
  },
  {
    id: 'invented-proof',
    level: 'hint',
    fix: 'Leave it out unless it is real. If it is, mark the line: design-ok: and where it comes from.',
    find: (c) =>
      inCopy(
        c,
        /\b(?:trusted|loved|used) by (?:[\d,.]+k?\+?|thousands|hundreds|millions|teams|developers|leading|the world)\b|\b[\d,.]+\s?[km]?\+\s+(?:happy |active )?(?:users|customers|teams|developers|companies|downloads|projects|creators)\b|\b99\.9+%|★{4,}|\b[45](?:\.\d)?\/5\b|\bwhat (?:our|people|customers|users) (?:\w+ )?(?:say|are saying)\b/gi,
        (m) => ({ pos: m.index, message: `${quote(m[0])} reads like made-up proof.` }),
      ),
  },
  {
    id: 'two-primaries',
    level: 'hint',
    fix: 'Keep the one the screen exists for. Give the others variant="secondary" or "outline".',
    find: (c) => {
      if (!/^[jt]sx$|^astro$/.test(c.ext) || isPart(c) || isShowcase(c)) return []
      return views(c).flatMap((els) => {
        const seen: El[] = []
        const out: Hit[] = []
        for (const e of els) {
          if (e.name !== 'Button' || e.spread || e.repeated || e.host || within(e, isPopup)) continue
          const v = attr(e, 'variant')
          if (v && !/^['"]?(?:primary|default)['"]?$/.test(v.value)) continue
          const label = textOf(e)
          const before = seen.filter((s) => !apart(s, e))
          seen.push(e)
          // The same action twice on a long page is one action.
          if (before.length && !before.some((s) => textOf(s) === label))
            out.push({
              pos: e.pos,
              message: `${quote(label || 'This button')} is another primary button in the same view.`,
            })
        }
        return out
      })
    },
  },
]

export { stringsIn }
