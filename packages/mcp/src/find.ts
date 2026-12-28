import type { Part, Theme } from './data.ts'

const STOP = new Set(
  'a an and the of for to in on with that this is it as or by from at be my your our some something thing things show shows showing need want people user users page screen app website site ui component part element react which when where can let lets like use using yes no after before few are you was were then'.split(
    ' ',
  ),
)

/** Cuts the endings that do not change what a word is about, so "deleting" finds "delete". */
function stem(word: string): string {
  if (word.length < 4) return word
  const w = word
    .replace(/(?:ies|ied)$/, 'y')
    .replace(/(?:ations?|ing|ed|er|s)$/, '')
    .replace(/([^aeiou])\1$/, '$1')
  return (w.length < 3 ? word : w).replace(/e$/, '')
}

export function words(text: string): string[] {
  const all = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []
  const kept = all.filter((w) => !STOP.has(w))
  return [...new Set((kept.length ? kept : all).map(stem))]
}

interface Fields {
  part: Part
  name: Set<string>
  keys: Set<string>
  use: Set<string>
  rest: Set<string>
}

// One plan asks a dozen times, and the words of a part do not change in between.
const seen = new WeakMap<Part, Fields>()
function fieldsOf(part: Part): Fields {
  const known = seen.get(part)
  if (known) return known
  const fields = {
    part,
    name: new Set(words(`${part.name.replaceAll('-', ' ')} ${part.title}`)),
    keys: new Set(words(part.keywords.join(' '))),
    use: new Set(words(part.useWhen.join(' '))),
    rest: new Set(words(`${part.summary} ${part.group}`)),
  }
  seen.set(part, fields)
  return fields
}

export interface Match {
  part: Part
  score: number
  /** Share of the asked words this part knows about, 0 to 1. */
  covers: number
}

/**
 * Ranks parts for a request in plain words. A word that few parts mention counts for more,
 * and "avoid when ..., use X" pushes X up and this part down.
 */
export function findParts(parts: Part[], query: string, kind?: string): { matches: Match[]; fits: boolean } {
  const asked = words(query)
  const plain = query.toLowerCase().trim()
  const fields = parts.map(fieldsOf)
  const knows = (f: Fields, w: string) =>
    (f.name.has(w) ? 6 : 0) + (f.keys.has(w) ? 5 : 0) + (f.use.has(w) ? 3 : 0) + (f.rest.has(w) ? 2 : 0)
  const rare = new Map(
    asked.map((w) => [w, Math.log(1 + parts.length / (1 + fields.filter((f) => knows(f, w)).length))]),
  )

  const pushed = new Map<string, number>()
  const push = (name: string, by: number) => pushed.set(name, (pushed.get(name) ?? 0) + by)
  for (const p of parts)
    for (const line of p.avoidWhen) {
      const at = line.search(/:\s*use\b/i)
      const about = at < 0 ? [] : words(line.slice(0, at))
      const hits = asked.filter((w) => about.includes(w)).length
      if (!hits) continue
      push(p.name, -hits)
      const better = ` ${line.slice(at).toLowerCase()} `
      for (const q of parts)
        if (
          q !== p &&
          better.includes(q.title.toLowerCase()) &&
          words(q.title).every((w) => words(better).includes(w))
        )
          push(q.name, hits)
    }

  const matches = fields
    .filter((f) => !kind || f.part.kind === kind)
    .map((f) => {
      const { part } = f
      const known = asked.filter((w) => knows(f, w))
      let score = known.reduce((n, w) => n + knows(f, w) * (rare.get(w) ?? 1), 0)
      if (plain === part.name || plain === part.title.toLowerCase()) score += 100
      for (const k of part.keywords) if (k.includes(' ') && plain.includes(k.toLowerCase())) score += 12
      if (score > 0) score += (pushed.get(part.name) ?? 0) * 3
      // Someone who asks for three things wants the part that knows all three.
      score *= 0.4 + 0.6 * (asked.length ? known.length / asked.length : 0)
      // Helpers come along by themselves. Nobody searches for them without asking for the kind.
      if (part.kind === 'lib' && !kind && score < 100) score /= 3
      const strong = known.some((w) => f.name.has(w) || f.keys.has(w))
      return { part, score, covers: asked.length ? known.length / asked.length : 0, strong }
    })
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score || a.part.name.localeCompare(b.part.name))

  // One shared word out of many is a coincidence, not a fit.
  const best = matches[0]
  // A sentence holds words no part can know, so a few good hits are enough on their own.
  const hits = best ? Math.round(best.covers * asked.length) : 0
  const fits =
    best !== undefined && (hits >= (best.strong ? 2 : 3) || best.covers >= (best.strong ? 0.4 : 0.6))
  return { matches, fits }
}

/** Orders themes for a product, by what each says it is good and not good for. */
export function rankThemes(themes: Theme[], about: string, onlyFitting = false): Theme[] {
  const asked = words(about)
  // What comes after "where" only describes the setting, so a word found there says less.
  const hits = (text: string) =>
    text
      .split(/ where /)
      .map(words)
      .reduce((n, own, i) => n + asked.filter((a) => own.includes(a)).length * (i ? 1 : 2), 0)
  const ranked = themes
    .map((theme, i) => ({ theme, score: hits(theme.goodFor) - hits(theme.notFor) + (i === 0 ? 1.5 : 0) }))
    .sort((a, b) => b.score - a.score)
  // For a short answer: a theme nothing speaks for is not a suggestion.
  return (onlyFitting ? ranked.filter((t) => t.score > 0) : ranked).map((t) => t.theme)
}

export interface Ranked<R> {
  recipe: R
  score: number
  /** Which of the asked words it knows. */
  hits: string[]
}

/**
 * Orders recipes for a request, best first, without those that share nothing with it.
 * In "checkout for my shop" the checkout is what is asked for, so words before "for" count double.
 * When two are equal, the one named first in the request wins, then the one first in the list.
 */
export function rankRecipes<R extends { title: string; words: string[] }>(
  recipes: R[],
  asked: string,
): Ranked<R>[] {
  const flat = (text: string) => ` ${(text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).join(' ')} `
  const plain = flat(asked)
  // "A site about trains" is not an about page. That one is found by its whole name.
  const all = words(asked).filter((w) => w !== 'about')
  const head = words(asked.split(/ (?:for|of|about|where|that) /i)[0] ?? '')
  return recipes
    .map((recipe) => {
      const names = [recipe.title, ...recipe.words]
      const own = words(names.join(' '))
      const hits = all.filter((w) => own.includes(w))
      const score = hits.reduce((n, w) => n + (head.includes(w) ? 2 : 1), 0)
      return { recipe, hits, score: score + (names.some((n) => plain.includes(flat(n))) ? 1 : 0) }
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || all.indexOf(a.hits[0] ?? '') - all.indexOf(b.hits[0] ?? ''))
}
