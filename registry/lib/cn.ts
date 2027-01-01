export type ClassValue =
  string | number | bigint | boolean | null | undefined | ClassValue[] | Record<string, unknown>

/*
 * When two classes set the same thing, the browser takes the one that comes later in the style sheet, not the one
 * you wrote last. So of two paddings only the later one may be left. This file knows which classes set the same.
 *
 * It does what the package tailwind-merge does in half the size. A test compares the two on every kind of class that
 * Tailwind has. Classes of your own are left alone, unless they look like one of Tailwind's.
 */

/** Values that several kinds of class share. In the tables below they are written as one capital letter. */
const SHARED: Record<string, string> = {
  /** A size by name: xs, lg, 2xl. */
  T: '(?:[\\d.]*(?:2?xs|sm|md|lg|xl))',
  /** A number, a fraction, a percentage, or `[…]` and `(--…)`. */
  N: '#.*',
  /** A distance. `control-md` is ours. */
  S: '#.*|px|full|auto|none|screen(?:-.+)?|min|max|fit|prose|lh|[dls]v[hw]|control-..|T',
  /** How things are lined up. */
  P: '(?:start|end|center|between|around|evenly|stretch|baseline|normal|auto)(?:-safe|-last)?',
  /** A side or a corner. */
  C: '(?:center|top|bottom|left|right)(?:-(?:top|bottom|left|right))?',
  /** The styles of a line. */
  L: 'solid|dashed|dotted|double|wavy|hidden|none',
  /** A thickness. */
  W: '|#number|#length|#long',
  /** Shadows, from small to large. */
  D: '|none|inner|panel|T|#shadow|#shade|#var',
  /** What happens to content that does not fit. */
  O: 'auto|hidden|clip|visible|scroll|contain|none',
  /** A distance to move by. */
  G: '#.*|px|full',
  A: '.*',
}

/*
 * The tables have a `~` between their words. Tailwind looks through this file as well, and would make CSS for
 * every word that stands on its own.
 */

/** One kind of value for each name. The name itself says what is set. */
const PLAIN = `
S~p~px~py~ps~pe~pbs~pbe~pt~pr~pb~pl~m~mx~my~ms~me~mbs~mbe~mt~mr~mb~ml~inset~inset-x~inset-y~inset-bs~inset-be
S~start~end~top~right~bottom~left~size~w~min-w~max-w~h~min-h~max-h~inline~min-inline~max-inline~block~min-block~max-block
S~basis~gap~gap-x~gap-y~space-x~space-y~indent~columns
G~translate~translate-x~translate-y~translate-z
S~scroll-m~scroll-mx~scroll-my~scroll-ms~scroll-me~scroll-mbs~scroll-mbe~scroll-mt~scroll-mr~scroll-mb~scroll-ml
S~scroll-p~scroll-px~scroll-py~scroll-ps~scroll-pe~scroll-pbs~scroll-pbe~scroll-pt~scroll-pr~scroll-pb~scroll-pl
S~border-spacing~border-spacing-x~border-spacing-y~rotate~rotate-x~rotate-y~rotate-z~scale~scale-x~scale-y~scale-z
S~skew~skew-x~skew-y~line-clamp
N~tab~zoom~opacity~hue-rotate~saturate~brightness~contrast~delay
N~backdrop-opacity~backdrop-hue-rotate~backdrop-saturate~backdrop-brightness~backdrop-contrast~font-features
A~font-stretch~underline-offset~outline-offset~placeholder~accent~caret~fill~scrollbar-thumb~scrollbar-track
O~overflow~overflow-x~overflow-y~overscroll~overscroll-x~overscroll-y
A~break-after~break-before~break-inside~box-decoration~auto-cols~auto-rows~mix-blend~bg-blend~bg-clip~bg-origin~mask-clip~mask-origin~mask-type~perspective~perspective-origin
A~scrollbar-gutter~will-change~forced-color-adjust~pointer-events~field-sizing~whitespace~list-image~cursor~hyphens
A~grid-cols~grid-rows~grid-flow~justify-items~justify-self~place-content~place-items~place-self~appearance
P~justify~items~self`

/** What is set, and by which classes, where the name alone does not say it. The first line that fits counts. */
const MIXED = `
display~block|inline-block|inline|flex|inline-flex|table|inline-table|table-(?:caption|cell|column|footer|header|row)(?:-group)?|flow-root|grid|inline-grid|contents|list-item|hidden
position~static|fixed|absolute|relative|sticky
visibility~visible|invisible|collapse
isolation~isolate|isolation-auto
sr~sr-only
not-sr~not-sr-only
smoothing~(?:subpixel-)?antialiased
style~(?:not-)?italic
fvn~normal-nums
fvn-ordinal~ordinal
fvn-zero~slashed-zero
fvn-figure~(?:lining|oldstyle)-nums
fvn-spacing~(?:proportional|tabular)-nums
fvn-fraction~(?:diagonal|stacked)-fractions
text-decoration~underline|overline|line-through|no-underline
text-transform~uppercase|lowercase|capitalize|normal-case
truncate~truncate
@name~@container(?:-.+)?/.+
@type~@container(?:-.+)?
container~container
$1~(rounded(?:-(?:[trbl]|[tb][lr]|[se][se]?))?)(?:-.+)?
aspect~aspect-(?:auto|square|video|N)
table-layout~table-(?:auto|fixed)
caption~caption-(?:top|bottom)
box~box-(?:border|content)
float~float-(?:left|right|none|start|end)
clear~clear-(?:left|right|both|none|start|end)
contain-size~contain-(?:inline-)?size
contain-$1~contain-(layout|paint|style)
contain~contain-(?:none|content|strict|N)
object-fit~object-(?:contain|cover|fill|none|scale-down)
object~object-(?:C|N)
z~z-(?:auto|N)
flex-direction~flex-(?:row|col)(?:-reverse)?
flex-wrap~flex-(?:no)?wrap(?:-reverse)?
flex~flex-(?:auto|initial|none|N)
$1~(?:flex-)?(grow|shrink)(?:-N)?
order~order-(?:first|last|none|N)
$1-start-end~(col|row)-(?:auto|span-.+|N)
$1~((?:col|row)-(?:start|end))-(?:auto|N)
$1-reverse~(space-[xy]|divide-[xy])-reverse
start~inset-s-(?:S)
end~inset-e-(?:S)
content~content-(?:none|N)
align-content~content-(?:P)
font-weight~font-(?:thin|(?:extra)?light|normal|medium|(?:semi|extra)?bold|black|#(?:number|weight|length|long|var))
font~font-.+
tracking~tracking-(?:tight(?:er)?|normal|wide(?:r|st)?|N)
leading~leading-(?:none|tight|snug|normal|relaxed|loose|S)
list-position~list-(?:in|out)side
list~list-(?:disc|decimal|none|N)
text-align~text-(?:left|center|right|justify|start|end)
text-overflow~text-(?:ellipsis|clip)
text-wrap~text-(?:wrap|nowrap|balance|pretty)
text-shadow~text-shadow(?:-(?:D))?
text-shadow-color~text-shadow-.+
text-size~text-(?:base|T|#length|#long)
text-color~text-.+
decoration-style~decoration-(?:L)
decoration-size~decoration-(?:auto|from-font|#number|#length|#long|#position)
decoration-color~decoration-.+
align~align-(?:(?:text-)?(?:top|bottom)|baseline|middle|sub|super|N)
break~break-(?:normal|words|all|keep)
wrap~wrap-(?:break-word|anywhere|normal)
bg-attachment~bg-(?:fixed|local|scroll)
$1-position~(bg|mask)-(?:C|position-.+|#position|#percentage|#long)
$1-repeat~(bg|mask)-(?:no-repeat|repeat(?:-(?:x|y|space|round))?)
$1-size~(bg|mask)-(?:auto|cover|contain|size-.+|#size|#length|#bg-size)
bg-image~bg-(?:none|(?:linear|gradient|radial|conic)(?:-.+)?|#image|#url)
bg-color~bg-.+
$1-at~(from|via|to)-(?:#number|#length|#long)
$1-color~(from|via|to)-.+
border-collapse~border-(?:collapse|separate)
$1-style~(border|divide|outline)-(?:L)
border$1-width~border(-(?:[xytrbl]|b?[se]))?(?:-(?:W))?
border$1-color~border(-(?:[xytrbl]|b?[se]))?-.+
$1-width~(divide-[xy]|outline|ring|inset-ring|ring-offset)(?:-(?:W))?
ring-inset~ring-inset
$1-color~(divide|outline|ring-offset|ring|inset-ring)-.+
$1~((?:inset-|drop-)?shadow)(?:-(?:D))?
$1-color~((?:inset-|drop-)?shadow)-.+
stroke-width~stroke-(?:#number|#length|#long)
stroke~stroke-.+
mask-composite~mask-(?:add|subtract|intersect|exclude)
mask-mode~mask-(?:alpha|luminance|match)
mask-shape~mask-(?:circle|ellipse)
mask-image~mask-(?:none|N)
mask-clip~mask-no-clip
mask-radial-at~mask-radial-at-.+
mask-$1-$2~mask-(linear|radial|conic|[trblxy])-(from|to)-(?:px|full|#(?!any|color).+)
mask-$1-$2-color~mask-(linear|radial|conic|[trblxy])-(from|to)-.+
mask-$1~mask-(linear|radial|conic)(?:-.+)?
$1~((?:backdrop-)?(?:filter|blur|grayscale|invert|sepia))(?:-(?:none|T|N))?
transition-behavior~transition-(?:normal|discrete)
transition~transition(?:-(?:all|colors|opacity|shadow|transform|none|N))?
duration~duration-(?:initial|press|quick|base|panel|drawer|N)
ease~ease-(?:linear|initial|in|out|in-out|drawer|N)
animate~animate-.+
backface~backface-(?:hidden|visible)
scale-3d~scale-3d
translate-$1~translate-(none|3d)
transform-style~transform-(?:3d|flat)
transform-box~transform-(?:content|border|fill|stroke|view)
transform~transform(?:-(?:none|gpu|cpu|N))?
origin~origin-(?:C|N)
scheme~scheme-.+
resize~resize(?:-(?:none|x|y))?
scroll~scroll-(?:auto|smooth)
scrollbar~scrollbar-(?:auto|thin|none)
snap-align~snap-(?:start|end|center|align-none)
snap-stop~snap-(?:normal|always)
snap-type~snap-(?:none|x|y|both)
snap-strict~snap-(?:mandatory|proximity)
touch~touch-(?:auto|none|manipulation)
touch-x~touch-pan-(?:x|left|right)
touch-y~touch-pan-(?:y|up|down)
touch-zoom~touch-pinch-zoom
select~select-(?:none|text|all|auto)`

/** What a class takes with it: a padding on all sides makes an earlier one on the left mean nothing. */
const COVERS = `
inset~inset-x~inset-y~inset-bs~inset-be~start~end~top~right~bottom~left
inset-x~start~end~right~left
inset-y~inset-bs~inset-be~top~bottom
overflow~overflow-x~overflow-y
overscroll~overscroll-x~overscroll-y
flex~basis~grow~shrink
gap~gap-x~gap-y
place-content~align-content~justify
place-items~items~justify-items
place-self~self~justify-self
size~w~h
text-size~leading
fvn~fvn-ordinal~fvn-zero~fvn-figure~fvn-spacing~fvn-fraction
line-clamp~display~overflow
truncate~text-overflow~overflow~overflow-x~overflow-y~whitespace
sr~not-sr~position~size~w~h~p~m~overflow~overflow-x~overflow-y~whitespace
not-sr~sr
rounded~rounded-s~rounded-e~rounded-t~rounded-r~rounded-b~rounded-l~rounded-ss~rounded-se~rounded-ee~rounded-es~rounded-tl~rounded-tr~rounded-br~rounded-bl
rounded-s~rounded-ss~rounded-es
rounded-e~rounded-se~rounded-ee
rounded-t~rounded-tl~rounded-tr
rounded-r~rounded-tr~rounded-br
rounded-b~rounded-br~rounded-bl
rounded-l~rounded-tl~rounded-bl
border-spacing~border-spacing-x~border-spacing-y
translate~translate-x~translate-y~translate-none
translate-none~translate~translate-x~translate-y~translate-z~translate-3d
contain~contain-size~contain-layout~contain-paint~contain-style
touch~touch-x~touch-y~touch-zoom
@name~@type
fvn-ordinal~fvn
fvn-zero~fvn
fvn-figure~fvn
fvn-spacing~fvn
fvn-fraction~fvn
translate-x~translate-none
translate-y~translate-none
translate-z~translate-none
translate-3d~translate-none
contain-size~contain
contain-layout~contain
contain-paint~contain
contain-style~contain
touch-x~touch
touch-y~touch
touch-zoom~touch`

const LENGTH =
  /\d(?:%|px|r?em|[sdl]?v(?:[hwib]|min|max)|pt|pc|in|cm|mm|cap|ch|ex|r?lh|cq(?:[whib]|min|max))|\b(?:calc|min|max|clamp)\(|^0$/
const COLOR = /^(?:rgba?|hsla?|hwb|(?:ok)?(?:lab|lch)|color-mix)\(/
const IMAGE = /^(?:url|image|image-set|cross-fade|element|(?:repeating-)?(?:linear|radial|conic)-gradient)\(/
const SHADOW = /^(?:inset_)?-?(?:[\d.]+[a-z]+|0)_-?(?:[\d.]+[a-z]+|0)/

/** Writes the value as the tables know it: a padding of 4 is `p-#number`, a colour in brackets is `text-#any`. */
function plainly(name: string) {
  const at = name.search(/-[[(]/)
  if (at < 0) return name.replace(/-[\d.]+%?$/, '-#number')
  const [, label, value = ''] = /^(?:([a-z-]+):)?(.*)$/i.exec(name.slice(at + 2, -1)) ?? []
  let kind = label
  if (!kind) {
    kind = name[at + 1] === '[' ? 'any' : 'var'
    if (kind === 'any') {
      if (value.startsWith('var(')) kind = 'var'
      else if (/^[\d.]+$/.test(value) && value !== '0') kind = 'number'
      else if (IMAGE.test(value)) kind = 'image'
      else if (SHADOW.test(value)) kind = 'shade'
      else if (LENGTH.test(value) && !COLOR.test(value)) kind = 'long'
    }
  }
  return `${name.slice(0, at)}-#${kind}`
}

/** The tables in the form they are used in. Made once, when the first class arrives. */
function prepare() {
  const whole = (text: string): string => text.replace(/\b[A-Z]\b/g, (k) => whole(SHARED[k] as string))
  const plain = new Map<string, RegExp>()
  for (const line of PLAIN.trim().split('\n')) {
    const [kind = '', ...names] = line.split('~')
    const fits = new RegExp(`^(?:${whole(kind)})$`)
    for (const name of names) plain.set(name, fits)
  }
  // All lines as one pattern, which is much quicker than trying them in turn. `at` is the bracket of each.
  let at = 1
  const lines = MIXED.trim()
    .split('\n')
    .map((line) => {
      const gap = line.indexOf('~')
      const pattern = line.slice(gap + 1)
      const rule = { what: line.slice(0, gap), at, pattern }
      at += 1 + (pattern.match(/\((?!\?)/g)?.length ?? 0)
      return rule
    })
  const mixed = new RegExp(`^(?:${lines.map((l) => `(${whole(l.pattern)})`).join('|')})$`)
  const covers = new Map<string, string[]>()
  for (const line of COVERS.trim().split('\n')) {
    const [name = '', ...others] = line.split('~')
    covers.set(name, others)
  }
  const across = ['s', 'e', 'r', 'l']
  const down = ['bs', 'be', 't', 'b']
  const sides: [string, string[]][] = [
    ['', ['x', 'y', ...across, ...down]],
    ['x', across],
    ['y', down],
  ]
  for (const [side, others] of sides) {
    for (const name of ['p', 'm', 'scroll-p', 'scroll-m'])
      covers.set(
        name + side,
        others.map((o) => name + o),
      )
    for (const end of ['width', 'color'])
      covers.set(
        `border${side && '-'}${side}-${end}`,
        others.map((o) => `border-${o}-${end}`),
      )
  }
  for (const end of ['-from', '-to', '-from-color', '-to-color']) {
    covers.set(`mask-x${end}`, [`mask-r${end}`, `mask-l${end}`])
    covers.set(`mask-y${end}`, [`mask-t${end}`, `mask-b${end}`])
  }
  // What only screen readers get has neither, so it takes all of them.
  for (const name of ['p', 'm']) covers.get('sr')?.push(...(covers.get(name) ?? []))
  return { plain, mixed, lines, covers }
}
let tables: ReturnType<typeof prepare> | undefined

/** What a class sets, or nothing when it is not one of Tailwind's. */
function find(name: string): string | undefined {
  tables ??= prepare()
  const value = plainly(name)
  for (let at = value.lastIndexOf('-'); at > 0; at = value.lastIndexOf('-', at - 1)) {
    if (tables.plain.get(value.slice(0, at))?.test(value.slice(at + 1))) return value.slice(0, at)
  }
  const match = tables.mixed.exec(value)
  const line = match && tables.lines.find((l) => match[l.at] !== undefined)
  return line?.what.replace(/\$(\d)/g, (_, n) => match?.[line.at + Number(n)] ?? '')
}

type Known = { when: string; what?: string }
const known = /* @__PURE__ */ new Map<string, Known>()

/** Takes a class apart into when it counts (`hover:`, `sm:`, `!`) and what it sets. */
function read(name: string): Known {
  const before = known.get(name)
  if (before) return before
  const when: string[] = []
  let depth = 0
  let start = 0
  let slash = 0
  for (let i = 0; i < name.length; i++) {
    const c = name[i] as string
    if ('[('.includes(c)) depth++
    else if ('])'.includes(c)) depth--
    else if (depth) continue
    else if (c === '/') slash = i
    else if (c === ':') {
      when.push(name.slice(start, i))
      start = i + 1
    }
  }
  const strong = name.endsWith('!') || name[start] === '!'
  let base = name.slice(start, slash > start && name[start] !== '@' ? slash : undefined).replace(/^!|!$/g, '')
  if (base[0] === '-') base = base.slice(1)
  const own = /^\[([\w-]+):/.exec(base)
  const what = own ? own[0] : find(base)
  // `hover:sm:` and `sm:hover:` say the same. What picks another element has to keep its place.
  const pinned = /^(?:\[|\*|after|backdrop|before|details-content|file|first-l|marker|placeholder|selection)/
  const order: string[] = []
  let run: string[] = []
  for (const one of when) {
    if (pinned.test(one)) {
      order.push(...run.sort(), one)
      run = []
    } else run.push(one)
  }
  const result = { when: `${[...order, ...run.sort()].join(':')}${strong ? '!' : ''} `, what }
  known.set(name, result)
  return result
}

function join(value: ClassValue): string {
  if (!value || value === true) return ''
  if (typeof value !== 'object') return `${value}`
  const parts = Array.isArray(value) ? value.map(join) : Object.keys(value).filter((k) => value[k])
  return parts.filter(Boolean).join(' ')
}

const done = /* @__PURE__ */ new Map<string, string>()

/** Joins class names. Later classes win over earlier ones. */
export function cn(...inputs: ClassValue[]): string {
  const text = join(inputs)
  const before = done.get(text)
  if (before !== undefined) return before
  const taken = new Set<string>()
  const names = text.trim().split(/\s+/)
  const result = names
    .reverse()
    .filter((name) => {
      const { when, what } = read(name)
      if (!what) return true
      if (taken.has(when + what)) return false
      taken.add(when + what)
      for (const other of tables?.covers.get(what) ?? []) taken.add(when + other)
      return true
    })
    .reverse()
    .join(' ')
  if (done.size > 2000) done.clear()
  done.set(text, result)
  return result
}
