/** The sums behind the kiln on the home page. Close enough to a real firing to be believed. */
export const PLACES = 8

export const PROGRAMS = {
  bisque: { title: 'Bisque', top: 1000, heat: 9, about: 'The first firing. Clay becomes pottery.' },
  glaze: { title: 'Glaze', top: 1222, heat: 7.5, about: 'Cone 6. Melts the glaze to glass.' },
  lustre: { title: 'Lustre', top: 760, heat: 4.5, about: 'A third firing, for gold and enamel.' },
}
export type ProgramId = keyof typeof PROGRAMS

export const START_LOAD = [
  { id: 1, title: 'Six ramen bowls', maker: 'Meera Nair', note: 'tenmoku glaze', damp: false },
  { id: 2, title: 'Tall jug', maker: 'Tomás Rey', note: 'celadon glaze', damp: true },
  { id: 3, title: 'Test tiles, tray 4', maker: 'Ines Falk', note: 'twelve ash glazes', damp: false },
  { id: 4, title: 'Butter dish with lid', maker: 'Arjun Pillai', note: 'white slip', damp: false },
]

export interface Curve {
  points: [hours: number, celsius: number][]
  total: number
  top: number
  phase: (t: number) => string
  /** Moments worth knowing about, in order. */
  events: { title: string; at: number }[]
}

const ROOM = 20
/** Below this it is safe to open the door. */
const OPEN = 80

export function firing({
  program,
  top,
  hold,
  fan,
}: {
  program: ProgramId
  top: number
  hold: number
  fan: boolean
}): Curve {
  const p = PROGRAMS[program]
  // Slow until the water is out of the clay, then faster, then slower again near the top.
  const heat = p.heat * (0.6 + 0.4 * (top / p.top))
  const steps: [number, number][] = [
    [0, ROOM],
    [heat * 0.22, 120],
    [heat * 0.68, top * 0.72],
    [heat, top],
  ]
  const held = heat + hold / 60
  const pace = fan ? 2.6 : 4.1
  const total = held + pace * Math.log((top - ROOM) / (OPEN - ROOM))
  const points: [number, number][] = [...steps]
  if (hold) points.push([held, top])
  for (let i = 1; i <= 60; i++) {
    const t = ((total - held) * i) / 60
    points.push([held + t, ROOM + (top - ROOM) * Math.exp(-t / pace)])
  }
  const reach = (c: number) => {
    const i = points.findIndex(([, v]) => v >= c)
    const [t0, c0] = points[i - 1] as [number, number]
    const [t1, c1] = points[i] as [number, number]
    return t0 + ((t1 - t0) * (c - c0)) / (c1 - c0)
  }
  return {
    points,
    total,
    top,
    events: [
      { title: 'The last water leaves the clay', at: reach(120) },
      { title: 'Quartz in the clay changes shape', at: reach(573) },
      { title: 'Top of the firing', at: heat },
      { title: 'Safe to open', at: total },
    ],
    phase: (t) => (t < heat ? 'heating' : t < held ? 'holding' : 'cooling'),
  }
}

export function tempAt({ points }: Curve, t: number) {
  const i = points.findIndex(([h]) => h >= t)
  if (i <= 0) return (points[i === 0 ? 0 : points.length - 1] as [number, number])[1]
  const [h0, c0] = points[i - 1] as [number, number]
  const [h1, c1] = points[i] as [number, number]
  return c0 + ((c1 - c0) * (t - h0)) / (h1 - h0 || 1)
}

export function clock(hours: number) {
  const minutes = Math.round(hours * 60)
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h && `${h} h`, (m || !h) && `${m} min`].filter(Boolean).join(' ')
}
