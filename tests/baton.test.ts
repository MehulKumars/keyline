import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_DISPLAY, seed } from '../apps/baton/src/data/seed'
import { burn, children, group, pick, progress, stretches } from '../apps/baton/src/data/select'
import * as store from '../apps/baton/src/data/store'
import { clock, DAY, span, spanWords } from '../apps/baton/src/data/time'
import type { Issue } from '../apps/baton/src/data/types'

const get = (id: string) => store.issue(id) as Issue
const all = () => Object.values(store.read().issues)

beforeEach(() => store.startAgain())

describe('the sample work', () => {
  it('only speaks of people, projects, labels and issues that are there', () => {
    const data = seed()
    const people = new Set(data.people.map((p) => p.id))
    for (const i of Object.values(data.issues)) {
      expect(
        i.holds.every((h) => h.who === null || people.has(h.who)),
        i.id,
      ).toBe(true)
      expect(
        [i.creator, ...i.watchers, ...i.comments.map((c) => c.who)].every((p) => people.has(p)),
        i.id,
      ).toBe(true)
      expect(
        i.labels.every((l) => data.labels.some((x) => x.id === l)),
        i.id,
      ).toBe(true)
      expect(
        i.relations.every((r) => data.issues[r.id]),
        i.id,
      ).toBe(true)
      if (i.parent) expect(data.issues[i.parent], i.id).toBeTruthy()
      if (i.project) {
        const project = data.projects.find((p) => p.id === i.project)
        expect(project, i.id).toBeTruthy()
        if (i.milestone)
          expect(
            project?.milestones.some((m) => m.id === i.milestone),
            i.id,
          ).toBe(true)
      }
    }
    for (const n of data.notices) expect(data.issues[n.issue], n.id).toBeTruthy()
  })
  it('never happens in the future or out of order', () => {
    for (const i of Object.values(seed().issues)) {
      const times = i.holds.map((h) => h.from)
      expect(
        [...times].sort((a, b) => a - b),
        i.id,
      ).toEqual(times)
      const said = [...times, ...i.changes.map((c) => c.at), ...i.comments.map((c) => c.at), i.closed ?? 0]
      expect(Math.max(...said), i.id).toBeLessThanOrEqual(Date.now())
      if (i.closed) expect(i.closed, i.id).toBeGreaterThan(times.at(-1) as number)
    }
  })
})

describe('passing on', () => {
  it('adds a stretch, keeps the note and can be undone', () => {
    const before = get('BOK-421').holds.length
    store.pass(['BOK-421'], 'ra', 'Only the emails are left')
    expect(get('BOK-421').holds).toHaveLength(before + 1)
    expect(get('BOK-421').holds.at(-1)).toMatchObject({ who: 'ra', note: 'Only the emails are left' })
    expect(get('BOK-421').watchers).toContain('ra')
    store.undo()
    expect(get('BOK-421').holds).toHaveLength(before)
  })
  it('does not count a slip of a few seconds as someone’s turn', () => {
    const before = get('BOK-421').holds
    store.pass(['BOK-421'], 'ra')
    store.pass(['BOK-421'], 'hs')
    expect(get('BOK-421').holds).toHaveLength(before.length + 1)
    store.pass(['BOK-421'], before.at(-1)?.who ?? null)
    expect(get('BOK-421').holds).toHaveLength(before.length)
  })
  it('gives work that nobody had to whoever starts it', () => {
    expect(store.holder(get('GAT-241'))).toBeNull()
    store.setStatus(['GAT-241'], 'doing')
    expect(store.holder(get('GAT-241'))).toBe('kr')
  })
  it('stretches fill the whole time without a gap', () => {
    for (const i of all()) {
      const parts = stretches(i)
      const sum = parts.reduce((n, p) => n + p.length, 0)
      expect(Math.abs(sum - ((i.closed ?? clock.now) - i.created)), i.id).toBeLessThan(1000)
    }
  })
})

describe('changing work', () => {
  it('closes and opens again with the status', () => {
    store.setStatus(['BOK-417'], 'done')
    expect(get('BOK-417').closed).toBeTruthy()
    store.setStatus(['BOK-417'], 'todo')
    expect(get('BOK-417').closed).toBeUndefined()
  })
  it('tells several quick changes of the same thing once', () => {
    const before = get('BOK-417').changes.length
    store.edit(['BOK-417'], { priority: 1 }, 'x', true)
    store.edit(['BOK-417'], { priority: 3 }, 'x', true)
    expect(get('BOK-417').changes).toHaveLength(before + 1)
    expect(get('BOK-417').changes.at(-1)?.to).toBe('3')
  })
  it('leaves labels alone that only some of the selected have', () => {
    store.toggleLabels(['BOK-412', 'BOK-402'], ['polish'], ['bug', 'customer', 'speed'])
    expect(get('BOK-412').labels.sort()).toEqual(['bug', 'customer', 'polish'])
    expect(get('BOK-402').labels.sort()).toEqual(['polish', 'speed'])
  })
  it('numbers new issues by team and removes every trace of deleted ones', () => {
    const id = store.create({ team: 'gat', title: '  Lamp is broken ' }, true)
    expect(id).toBe('GAT-247')
    expect(get(id).title).toBe('Lamp is broken')
    store.remove(['BOK-412'])
    expect(store.issue('BOK-412')).toBeUndefined()
    expect(get('BOK-413').parent).toBeUndefined()
    expect(get('PLT-203').relations.some((r) => r.id === 'BOK-412')).toBe(false)
    expect(store.read().notices.some((n) => n.issue === 'BOK-412')).toBe(false)
  })
  it('links both sides, and a copy closes', () => {
    store.relate('BOK-436', 'duplicate', 'BOK-417')
    expect(get('BOK-436').status).toBe('canceled')
    expect(get('BOK-417').relations).toContainEqual({ kind: 'duplicate', id: 'BOK-436' })
    store.relate('GAT-235', 'blocked', 'GAT-227')
    expect(get('GAT-227').relations).toContainEqual({ kind: 'blocks', id: 'GAT-235' })
  })
  it('puts a card between its neighbours', () => {
    store.place('GAT-235', { status: 'doing' }, 'GAT-231', 'GAT-233')
    const order = ['GAT-231', 'GAT-235', 'GAT-233'].map((id) => get(id).rank)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
  })
})

describe('lists', () => {
  it('filter by what is, was and is not', () => {
    const show = { ...DEFAULT_DISPLAY, closed: 'all' as const }
    const had = pick(all(), [{ field: 'had', values: ['nb'] }], show)
    expect(had.every((i) => i.holds.some((h) => h.who === 'nb'))).toBe(true)
    const nobody = pick(all(), [{ field: 'holder', values: [''] }], show)
    expect(nobody.length).toBeGreaterThan(0)
    expect(nobody.every((i) => store.holder(i) === null)).toBe(true)
    const waits = pick(all(), [{ field: 'blocked', values: ['yes'] }], show)
    expect(waits.map((i) => i.id)).toContain('GAT-236')
  })
  it('hide finished work after a week, and parts when asked', () => {
    const week = pick(all(), [], DEFAULT_DISPLAY)
    expect(week.every((i) => !i.closed || i.closed > clock.now - 7 * DAY)).toBe(true)
    expect(pick(all(), [], { ...DEFAULT_DISPLAY, subIssues: false }).some((i) => i.parent)).toBe(false)
  })
  it.each(['status', 'holder', 'priority', 'project', 'label', 'cycle', 'team', 'none'] as const)(
    'show every issue exactly once when grouped by %s',
    (by) => {
      const items = pick(all(), [], { ...DEFAULT_DISPLAY, closed: 'all', group: by })
      const shown = group(items, { ...DEFAULT_DISPLAY, group: by }).flatMap((g) => g.items.map((i) => i.id))
      expect([...shown].sort()).toEqual(items.map((i) => i.id).sort())
    },
  )
})

describe('numbers', () => {
  it('count dropped work for nothing and begun work for a quarter', () => {
    const base = get('BOK-417')
    const make = (status: Issue['status'], estimate: number) => ({ ...base, status, estimate })
    expect(progress([make('done', 4), make('doing', 4), make('canceled', 9)])).toMatchObject({
      total: 8,
      done: 4,
      share: 0.625,
    })
    expect(progress([]).share).toBe(0)
  })
  it('burn up without ever going down or passing the scope', () => {
    const { start, end } = store.cycleDates(store.CYCLE_NOW)
    const days = burn(
      all().filter((i) => i.cycle === store.CYCLE_NOW),
      start,
      end,
    )
    expect(days).toHaveLength(14)
    const done = days.flatMap((d) => d.done ?? [])
    expect([...done].sort((a, b) => a - b)).toEqual(done)
    expect(days.every((d) => (d.started ?? 0) <= d.scope && (d.done ?? 0) <= (d.started ?? 0))).toBe(true)
  })
  it('say how long in few letters and in words', () => {
    expect([span(30_000), span(5 * 3.6e6), span(4 * DAY), span(90 * DAY)]).toEqual(['1m', '5h', '4d', '3mo'])
    expect([spanWords(DAY), spanWords(3 * DAY)]).toEqual(['1 day', '3 days'])
  })
  it('keep the parts of an issue in order of how far they are', () => {
    expect(children('BOK-412').map((i) => i.status)).toEqual(['done', 'doing', 'todo'])
  })
})

it('starts again with a damaged save instead of an empty page', async () => {
  localStorage.setItem('baton-work-3', '{"issues": tru')
  vi.resetModules()
  const fresh = await import('../apps/baton/src/data/store')
  expect(Object.keys(fresh.read().issues).length).toBeGreaterThan(40)
})
