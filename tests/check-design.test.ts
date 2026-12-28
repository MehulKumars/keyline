import { describe, expect, it } from 'vitest'
import { check, rules } from '../packages/check/src/index.ts'

const parts = ['button', 'input', 'select', 'checkbox']
const found = (code: string, file = 'src/page.tsx') => [
  ...new Set(check(code, file, { parts }).findings.map((f) => f.rule)),
]
const page = (jsx: string) => `export function Page() {\n  return (\n    <main>${jsx}</main>\n  )\n}\n`

/** rule: [snippets it must catch, snippets it must leave alone] */
const cases: Record<string, { bad: string[]; good: string[]; file?: string }> = {
  'raw-color': {
    bad: [
      page('<p style={{ color: "#635bff" }}>Hi</p>'),
      page('<p className="bg-[#fff]">Hi</p>'),
      page('<svg><path fill="#123" d="M0 0" /></svg>'),
      page('<p style={{ background: "rgb(10 20 30)" }}>Hi</p>'),
      page('<p className="text-[oklch(0.5_0.1_20)]">Hi</p>'),
    ],
    good: [
      page('<a href="#fade">Jump</a>'),
      page('<p>Order #204819 left the warehouse</p>'),
      page("<Row id={'#204819'} />"),
      page('<path fill="url(#abc)" />'),
      page('<p className="bg-primary text-primary-foreground">Hi</p>'),
      page('<p style={{ color: "oklch(from var(--brand) l c h / 50%)" }}>Hi</p>'),
      '// was #ff0000 before\nexport const a = 1',
    ],
  },
  'palette-color': {
    bad: [page('<p className="bg-indigo-500">Hi</p>'), page('<p className="hover:text-slate-900/50">Hi</p>')],
    good: [page('<p className="bg-chart-1 text-brand-text">Hi</p>'), page('<p>Red-500 is a bus line</p>')],
  },
  'black-white': {
    bad: [page('<p className="bg-white">Hi</p>'), page('<p className="dark:text-black">Hi</p>')],
    good: [
      page('<div className="bg-black/40" />'),
      page('<p className="whitespace-nowrap">Black and white</p>'),
    ],
  },
  'off-scale': {
    bad: [
      page('<p className="mt-[13px]">Hi</p>'),
      page('<p className="text-[13px]">Hi</p>'),
      page('<p className="tracking-[-0.03em]">Hi</p>'),
      page('<div className="h-[36px]" />'),
    ],
    good: [
      page('<p className="max-w-[65ch] grid-cols-[1fr_20rem]">Hi</p>'),
      page('<p className="-mt-[1px] w-[340px] p-(--gap)">Hi</p>'),
    ],
  },
  'transition-all': {
    bad: [page('<p className="transition-all">Hi</p>')],
    good: [page('<p className="transition-colors">Hi</p>')],
  },
  'nameless-control': {
    bad: [
      page('<Button size="icon"><XIcon /></Button>'),
      page('<button type="button"><svg><path d="M0" /></svg></button>'),
      page('<a href="/x"><img src="a.png" alt="" width="10" height="10" /></a>'),
      page('<DialogClose render={<Button size="icon" />}><XIcon /></DialogClose>'),
    ],
    good: [
      page('<Button size="icon" aria-label="Close"><XIcon /></Button>'),
      page('<Button><PlusIcon /> Add row</Button>'),
      page('<Button size="icon">{icon}</Button>'),
      page('<Button size="icon"><XIcon /><span className="sr-only">Close</span></Button>'),
      page('<DialogTrigger render={<Button variant="outline" />}>Edit</DialogTrigger>'),
      page('<DialogClose aria-label="Close" render={<Button size="icon" />}><XIcon /></DialogClose>'),
      page('<Button {...props} />'),
      page('<Toast.Action render={<Button size="sm" />} />'),
      'const [open, setOpen] = useState<Button>(null)\n',
    ],
  },
  'image-alt': {
    bad: [page('<img src="a.png" className="size-10" />')],
    good: [page('<img src="a.png" alt="" className="size-10" />'), page('<img {...props} />')],
  },
  'image-size': {
    bad: [page('<img src="a.png" alt="A boat" />')],
    good: [
      page('<img src="a.png" alt="A boat" width={400} height={300} />'),
      page('<img src="a.png" alt="A boat" className="aspect-video w-full" />'),
    ],
  },
  'heading-jump': {
    bad: [page('<h1>Bills</h1><h3>March</h3>')],
    good: [
      page('<h1>Bills</h1><h2>March</h2><h3>Rent</h3><h2>April</h2>'),
      page('<h1>Bills</h1><Section title="March"><h3>Rent</h3></Section>'),
      'export function A() {\n  return <h1>A</h1>\n}\nexport function B() {\n  return <h3>B</h3>\n}\n',
    ],
  },
  'raw-element': {
    bad: [page('<button type="button">Save</button>'), page('<input type="checkbox" aria-label="On" />')],
    good: [page('<input type="file" />'), page('<textarea />'), page('<Input />')],
  },
  'zoom-disabled': {
    bad: ['export const viewport = { width: "device-width", maximumScale: 1 }'],
    good: ['export const viewport = { width: "device-width", initialScale: 1 }'],
  },
  filler: {
    bad: [page('<p>Lorem ipsum dolor</p>'), page('<p>John Doe</p>')],
    good: [page('<p>Rent for March is late</p>')],
  },
  'gradient-text': {
    bad: [page('<h1 className="bg-linear-to-r bg-clip-text text-transparent">Hi</h1>')],
    good: [page('<h1 className="type-display text-5xl">Hi</h1>')],
  },
  'capital-label': {
    bad: [page('<p className="text-xs uppercase tracking-widest">Features</p>')],
    good: [page('<p className="text-sm text-muted-foreground">Features</p>')],
  },
  'headline-pill': {
    bad: [page('<Badge>New: v2 is out</Badge><h1>Bills</h1>')],
    good: [page('<p>Bills due this week</p><h1>Bills</h1>')],
  },
  'accent-word': {
    bad: [
      page('<h1>Bills, <span className="text-brand-text">sorted</span></h1>'),
      page('<h2>A <em>calm</em> desk</h2>'),
    ],
    good: [page('<h1><span className="block">Bills, sorted</span></h1>')],
  },
  'equal-cards': {
    bad: [
      page(
        '<div className="grid md:grid-cols-3">{items.map((i) => (<div key={i.id}><i.icon /><h3>{i.t}</h3><p>{i.d}</p></div>))}</div>',
      ),
      page(`<div>${'<div><div><BoltIcon /></div><h3>Fast</h3><p>It is fast.</p></div>'.repeat(3)}</div>`),
    ],
    good: [
      page('<ul>{items.map((i) => (<li key={i.id}><h3>{i.t}</h3><p>{i.d}</p></li>))}</ul>'),
      page('<div className="grid grid-cols-2"><div><BoltIcon /><h3>Fast</h3><p>It is fast.</p></div></div>'),
    ],
  },
  'nested-panel': {
    bad: [page('<div className="panel p-4"><section><div className="panel">Hi</div></section></div>')],
    good: [
      page('<div className="panel p-4">Hi</div><div className="panel p-4">Hi</div>'),
      page('<div className="panel"><DialogContent><Card>Hi</Card></DialogContent></div>'),
      page('<div className="panel grid-panel"><p className="bg-panel">Hi</p></div>'),
    ],
  },
  'hover-lift': {
    bad: [page('<div className="hover:-translate-y-1">Hi</div>')],
    good: [page('<div className="hover:bg-muted active:scale-100">Hi</div>')],
  },
  glow: {
    bad: [page('<div className="absolute size-80 rounded-full bg-brand blur-3xl" />')],
    good: [page('<div className="absolute backdrop-blur-sm" />')],
  },
  'emoji-icon': {
    bad: [page('<p>🚀 Launch day</p>'), "const items = [{ icon: '⚡', name: 'Fast' }]"],
    good: [page('<p>See you there 🎉</p>'), page('<p>© 2026</p>'), page('<p>5 ★</p>')],
  },
  'end-arrow': {
    bad: [
      page('<a href="/a">Read the guide →</a>'),
      page('<a href="/a">Read the guide <span>&rarr;</span></a>'),
    ],
    good: [page('<a href="/a">Read the guide</a>'), page('<p>Lisbon → Porto</p>')],
  },
  'dot-meta': {
    bad: [page('<p>4 min read · March</p>'), page('<p>{a} · {b}</p>')],
    good: [
      page('<p>4 min read, March</p>'),
      page("<p>{'••••'}</p>"),
      page('<title>Tides · Harbour</title>'),
      "export function P() {\n  document.title = 'Tides · Harbour'\n  return <p>ok</p>\n}",
    ],
  },
  'step-numbers': {
    bad: ["const s = ['01', '02', '03']"],
    good: ["const s = ['1', '2', '3']", "const m = ['01', '02', '03', '04', '05', '06', '07']"],
  },
  'sales-words': {
    bad: [
      page('<p>Seamless sync for teams</p>'),
      page('<p>Unlock the full potential of your data</p>'),
      "const a = [{ text: 'Not just a tracker, but a way of life' }]",
    ],
    good: [page('<p>Unlock the door from your phone</p>'), page('<p>The road is elevated here</p>')],
  },
  'vague-label': {
    bad: [page('<Button>Get started</Button>'), page('<a href="/a">Learn more</a>')],
    good: [page('<Button>Send invoice</Button>'), page('<a href="/a">Learn more about late fees</a>')],
  },
  'invented-proof': {
    bad: [page('<p>Trusted by 4,000 teams</p>'), page('<p>10k+ happy customers</p>')],
    good: [page('<p>12 teams share this board</p>')],
  },
  'two-primaries': {
    bad: [
      page('<Button>Save</Button><Button variant="primary">Publish</Button>'),
      page('<Button>Save</Button>{ready && <p><Button>Publish</Button></p>}'),
      page('{a ? <p>One</p> : <p>Two</p>}<Button>Save</Button>{b ? <Button>Go</Button> : null}'),
    ],
    good: [
      page('<Button>Save</Button><Button variant="outline">Publish</Button>'),
      page('<Button>Buy</Button><p>Two weeks to return it</p><Button>Buy</Button>'),
      page('<Button>Edit</Button><DialogContent><Button>Save</Button></DialogContent>'),
      page('{old ? (<Button>Send a new code</Button>) : (<p><Button>Continue</Button></p>)}'),
      'export function A() {\n  if (sent) return <p><Button>Open mail</Button></p>\n  return <p><Button>Send</Button></p>\n}\n',
    ],
  },
}

it('has a case for every rule', () => {
  expect(Object.keys(cases).sort()).toEqual(rules.map((r) => r.id).sort())
})

describe.each(Object.entries(cases))('%s', (id, { bad, good, file }) => {
  it.each(bad)('catches %s', (code) => expect(found(code, file)).toContain(id))
  it.each(good)('leaves alone %s', (code) => expect(found(code, file)).not.toContain(id))
})

describe('other kinds of files', () => {
  it('reads CSS, and lets variables and masks hold raw values', () => {
    expect(found('.a { color: #333; }', 'a.css')).toEqual(['raw-color'])
    expect(
      found(':root {\n  --brand: #635bff;\n  --shadow: 0 1px 2px\n    rgb(0 0 0 / 0.1);\n}', 'a.css'),
    ).toEqual([])
    expect(found('.a { mask-image: linear-gradient(#000, transparent); }', 'a.css')).toEqual([])
    expect(found('.a { text-transform: uppercase; letter-spacing: 0.1em; }', 'a.css')).toEqual([
      'capital-label',
    ])
  })
  it('reads plain HTML', () => {
    const html = `<!doctype html><meta name="viewport" content="width=device-width, user-scalable=no">
<meta name="theme-color" content="#ffffff"><script>if (a <b) { x("Lorem") }</script>
<h1>Tides</h1><button><svg></svg></button><style>.a { color: #333 }</style>`
    expect(found(html, 'index.html')).toEqual(['zoom-disabled', 'nameless-control', 'raw-color'])
  })
  it('reads Vue, Svelte and Astro', () => {
    expect(found('<template><p :class="{ \'bg-red-500\': on }">Hi</p></template>', 'a.vue')).toEqual([
      'palette-color',
    ])
    expect(found('{#if on}<a href="/a">See all →</a>{/if}', 'a.svelte')).toEqual(['end-arrow'])
    expect(found('---\nconst a: Array<string> = []\n---\n<button>Save</button>', 'a.astro')).toEqual([
      'raw-element',
    ])
  })
})

describe('score and exceptions', () => {
  const tells = '<h1>A <em>calm</em> desk</h1>\n<p>Seamless</p>'
  it('says three different hints together read as machine-made', () => {
    expect(check(page(tells), 'a.tsx').machineMade).toBe(false)
    expect(check(page(`${tells}<a href="/a">Learn more</a>`), 'a.tsx').machineMade).toBe(true)
    expect(check(page('<p>Seamless</p>'.repeat(5)), 'a.tsx').machineMade).toBe(false)
  })
  it('skips a line that gives a reason, and only with a reason', () => {
    expect(found('// design-ok: brand of the bank\nconst a = { color: "#635bff" }')).toEqual([])
    expect(found('const a = { color: "#635bff" } // design-ok: brand of the bank')).toEqual([])
    expect(found('// design-ok:\nconst a = { color: "#635bff" }')).toEqual(['raw-color'])
    expect(found('// design-ok-file: logo colours\nconst a = 1\nconst b = { color: "#635bff" }')).toEqual([])
  })
  it('gives the place', () => {
    const [f] = check(page('\n<p className="mt-[13px]">Hi</p>'), 'a.tsx').findings
    expect(f).toMatchObject({ file: 'a.tsx', line: 4, column: 15, level: 'error' })
  })
})
