/**
 * Runs inside the page. It is sent there as text, so everything it needs stands inside this one function.
 * It only measures. What a finding means and how to fix it is in rules.ts.
 */
export interface Raw {
  rule: string
  /** What it is about, as a person would say it: button "Export". */
  what: string
  /** The number behind it. */
  detail: string
  /** Where it is on the page, for the marks on the picture. */
  box?: [x: number, y: number, width: number, height: number]
}
export interface Measured {
  found: Raw[]
  /** What stands out on the first screen, strongest first. */
  first: string[]
  /** Accessible names of everything that can be used, and all text, for `--expect`. */
  controls: { name: string; role: string }[]
  text: string
}
export interface Ask {
  /** Fingers are larger than a pointer. */
  touch: boolean
  /** The width that was asked for. A phone makes its window wider when something sticks out. */
  width: number
  /** Colour is measured in both modes, everything else once per width. */
  only?: 'colour'
}

export function measure(ask: Ask): Measured {
  const found: Raw[] = []
  const round = Math.round
  const wide = Math.min(ask.width, document.documentElement.clientWidth)
  const high = innerHeight

  // ---- What is on the page -------------------------------------------------------------------------------

  const style = new Map<Element, CSSStyleDeclaration>()
  const css = (el: Element) => {
    let s = style.get(el)
    if (!s) {
      s = getComputedStyle(el)
      style.set(el, s)
    }
    return s
  }
  const seen = (el: Element) =>
    el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true })
  const place = (r: DOMRect): [number, number, number, number] => [
    round(r.left + scrollX),
    round(r.top + scrollY),
    round(r.width),
    round(r.height),
  ]
  const short = (text: string, most = 48) => {
    const t = text.replace(/\s+/g, ' ').trim()
    return t.length > most ? `${t.slice(0, most - 1)}…` : t
  }
  /** Text for screen readers is one pixel large on purpose. */
  const onlyHeard = (el: Element) => {
    for (let up: Element | null = el; up && up !== document.body; up = up.parentElement) {
      const r = up.getBoundingClientRect()
      const s = css(up)
      if (r.width <= 1 && r.height <= 1 && s.overflow !== 'visible') return true
      if (s.clip === 'rect(0px, 0px, 0px, 0px)' || s.clipPath === 'inset(50%)') return true
    }
    return false
  }
  const decoration = (el: Element) => Boolean(el.closest('[aria-hidden="true"], [inert]'))

  const nameOf = (el: Element): string => {
    const by = el.getAttribute('aria-labelledby')
    if (by) {
      const text = by
        .split(/\s+/)
        .map((id) => document.getElementById(id)?.textContent ?? '')
        .join(' ')
      if (text.trim()) return short(text, 80)
    }
    const label = el.getAttribute('aria-label')
    if (label?.trim()) return short(label, 80)
    if (
      el instanceof HTMLInputElement ||
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement
    ) {
      const text = [...(el.labels ?? [])].map((l) => l.textContent).join(' ')
      if (text.trim()) return short(text, 80)
      if (el instanceof HTMLInputElement && /^(submit|button|reset)$/.test(el.type))
        return el.value || el.type
    }
    const own = [...el.querySelectorAll('img[alt], svg[aria-label], svg title')]
      .map((i) => i.getAttribute('alt') ?? i.getAttribute('aria-label') ?? i.textContent ?? '')
      .join(' ')
    const text = `${el.textContent ?? ''} ${own}`
    if (text.trim()) return short(text, 80)
    const wrap = el.closest('label')?.textContent
    if (wrap?.trim()) return short(wrap, 80)
    return short(el.getAttribute('title') ?? el.getAttribute('placeholder') ?? '', 80)
  }
  const roleOf = (el: Element) => {
    const role = el.getAttribute('role')
    if (role) return role
    if (el instanceof HTMLInputElement)
      return (
        { checkbox: 'checkbox', radio: 'radio', range: 'slider', submit: 'button', button: 'button' }[
          el.type
        ] ?? 'field'
      )
    return (
      { A: 'link', BUTTON: 'button', SELECT: 'select', TEXTAREA: 'field', SUMMARY: 'button' }[el.tagName] ??
      'control'
    )
  }
  const say = (el: Element) => {
    const name = el.matches('a, button, input, select, textarea, summary, [role]') ? nameOf(el) : ''
    const text = name || short(el.textContent ?? '')
    const kind = el.matches('a, button, input, select, textarea, summary')
      ? roleOf(el)
      : ({
          H1: 'headline',
          H2: 'heading',
          H3: 'heading',
          IMG: 'picture',
          P: 'text',
          LI: 'item',
          TABLE: 'table',
        }[el.tagName] ?? 'box')
    const slot = el.closest('[data-slot]')?.getAttribute('data-slot')
    return text
      ? `${kind} “${short(text)}”`
      : `${kind}${slot ? ` in ${slot}` : ` <${el.tagName.toLowerCase()}>`}`
  }
  const add = (rule: string, el: Element | null, what: string, detail: string, r?: DOMRect) => {
    const box = r ?? el?.getBoundingClientRect()
    found.push({ rule, what, detail, box: box && box.width > 0 ? place(box) : undefined })
  }

  const all = [...document.body.querySelectorAll('*')].filter(
    (el) => !el.closest('script, style, template, noscript, [data-look-skip]') && seen(el),
  )

  interface Words {
    el: Element
    text: string
    /** One rectangle for each line. */
    lines: DOMRect[]
    box: DOMRect
  }
  /** Every element that has text of its own, with where that text really is. */
  const words: Words[] = []
  for (const el of all) {
    if (el.closest('svg') || el.matches('option, textarea, select')) continue
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue?.trim())
    if (!own.length || onlyHeard(el)) continue
    const range = document.createRange()
    const lines: DOMRect[] = []
    for (const node of own) {
      range.selectNodeContents(node)
      lines.push(...[...range.getClientRects()].filter((r) => r.width > 1 && r.height > 1))
    }
    // What a box cuts off is not there for the eye.
    for (let up: Element | null = el; up && up !== document.body && lines.length; up = up.parentElement) {
      if (css(up).overflowX === 'visible') continue
      const b = up.getBoundingClientRect()
      for (let i = lines.length - 1; i >= 0; i--) {
        const q = lines[i] as DOMRect
        const [x0, x1] = [Math.max(q.left, b.left), Math.min(q.right, b.right)]
        const [y0, y1] = [Math.max(q.top, b.top), Math.min(q.bottom, b.bottom)]
        if (x1 - x0 > 1 && y1 - y0 > 1) lines[i] = new DOMRect(x0, y0, x1 - x0, y1 - y0)
        else lines.splice(i, 1)
      }
    }
    if (!lines.length) continue
    const [l, t] = [Math.min(...lines.map((r) => r.left)), Math.min(...lines.map((r) => r.top))]
    const box = new DOMRect(
      l,
      t,
      Math.max(...lines.map((r) => r.right)) - l,
      Math.max(...lines.map((r) => r.bottom)) - t,
    )
    words.push({
      el,
      text: own
        .map((n) => n.nodeValue)
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim(),
      lines,
      box,
    })
  }

  // ---- Colour --------------------------------------------------------------------------------------------

  const pen = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', {
    willReadFrequently: true,
  })
  const colours = new Map<string, [number, number, number, number]>()
  const rgba = (colour: string): [number, number, number, number] => {
    const known = colours.get(colour)
    if (known) return known
    if (!pen) return [0, 0, 0, 1]
    pen.clearRect(0, 0, 1, 1)
    pen.fillStyle = 'transparent'
    pen.fillStyle = colour
    pen.fillRect(0, 0, 1, 1)
    const [r = 0, g = 0, b = 0, a = 0] = pen.getImageData(0, 0, 1, 1).data
    const out: [number, number, number, number] = [r, g, b, a / 255]
    colours.set(colour, out)
    return out
  }
  const over = (top: number[], under: number[]) => {
    const a = top[3] ?? 1
    return [0, 1, 2].map((i) => (top[i] ?? 0) * a + (under[i] ?? 0) * (1 - a))
  }
  const light = (c: number[]) => {
    const [r = 0, g = 0, b = 0] = c.map((v) => {
      const s = v / 255
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const ratio = (a: number[], b: number[]) => {
    const [x, y] = [light(a), light(b)]
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
  }
  /** The colour behind an element, or null where a picture, a gradient or a filter makes it unknowable. */
  const behind = (el: Element, at = el.getBoundingClientRect()): number[] | null => {
    const layers: number[][] = []
    const [x, y] = [at.left + at.width / 2, at.top + at.height / 2]
    for (let up: Element | null = el; up; up = up.parentElement) {
      const s = css(up)
      // A label can hang on a line one pixel wide. The colour of the line is not behind it.
      const r = up.getBoundingClientRect()
      const root = up === document.body || up === document.documentElement
      if (!root && (x < r.left - 1 || x > r.right + 1 || y < r.top - 1 || y > r.bottom + 1)) continue
      if (s.backgroundImage !== 'none' || s.mixBlendMode !== 'normal' || s.filter !== 'none') return null
      if (up !== el && s.position !== 'static') {
        // Something else may be painted between the text and its box.
        const between = [...up.children].some(
          (c) =>
            !c.contains(el) && /^(IMG|VIDEO|CANVAS|SVG)$/i.test(c.tagName) && css(c).position === 'absolute',
        )
        if (between) return null
      }
      const c = rgba(s.backgroundColor)
      if (c[3] > 0) layers.push(c)
      if (c[3] >= 0.999) break
    }
    let under: number[] = [255, 255, 255]
    for (const layer of layers.reverse()) under = over(layer, under)
    return under
  }
  /** What cannot be used now may be pale, and so may its label. */
  const switchedOff = (el: Element) =>
    Boolean(
      el.closest('[disabled], [aria-disabled="true"], [data-disabled]') ||
        el.closest('label')?.querySelector('[disabled], [aria-disabled="true"], [data-disabled]'),
    )
  const faint = new Map<string, { n: number; at: Words; ratio: number; need: number }>()
  for (const w of words) {
    if (decoration(w.el) || switchedOff(w.el)) continue
    const s = css(w.el)
    const under = behind(w.el, w.box)
    if (!under) continue
    let see = 1
    for (let up: Element | null = w.el; up; up = up.parentElement) see *= Number(css(up).opacity)
    const ink = rgba(s.color)
    const top = over([ink[0], ink[1], ink[2], ink[3] * see], under)
    const size = Number.parseFloat(s.fontSize)
    const large = size >= 24 || (size >= 18.66 && Number(s.fontWeight) >= 700)
    const need = large ? 3 : 4.5
    const has = ratio(top, under)
    if (has >= need - 0.05) continue
    const key = `${s.color}${under.map(round).join()}${need}`
    const before = faint.get(key)
    if (before) before.n++
    else faint.set(key, { n: 1, at: w, ratio: has, need })
  }
  for (const f of faint.values())
    add(
      'low-contrast',
      f.at.el,
      say(f.at.el),
      `${f.ratio.toFixed(1)} to 1, needs ${f.need}${f.n > 1 ? `, and ${f.n - 1} more like it` : ''}`,
      f.at.box,
    )
  if (ask.only === 'colour') return { found, first: [], controls: [], text: '' }

  // ---- Room ----------------------------------------------------------------------------------------------

  const clips = (s: CSSStyleDeclaration) => s.overflowX !== 'visible'
  const cutOff = (el: Element) => {
    for (let up = el.parentElement; up && up !== document.documentElement; up = up.parentElement)
      if (clips(css(up))) return true
    return false
  }
  const extra = document.documentElement.scrollWidth - wide
  if (extra > 1) {
    const guilty = all
      .filter((el) => el.getBoundingClientRect().right > wide + 1 && !cutOff(el))
      // The innermost ones are the reason, their parents only go along.
      .filter((el, _, list) => ![...el.children].some((c) => list.includes(c)))
      .slice(0, 3)
    for (const el of guilty.length ? guilty : [document.body])
      add(
        'sideways',
        el,
        say(el),
        `the page is ${extra} px wider than the screen${guilty.length ? '' : ', by something invisible, such as a larger touch area at the edge'}${guilty.length ? `, this ends at ${round(el.getBoundingClientRect().right)} of ${wide}` : ''}`,
      )
  }

  for (const el of all) {
    const s = css(el)
    if (el.closest('svg') || onlyHeard(el) || decoration(el)) continue
    const has = words.some((w) => w.el === el)
    if (!has) continue
    const cutX = el.scrollWidth - el.clientWidth
    const cutY = el.scrollHeight - el.clientHeight
    if (/hidden|clip/.test(s.overflowX) && cutX > 1 && el.clientWidth > 0) {
      if (s.textOverflow !== 'ellipsis')
        add('cut-text', el, say(el), `${cutX} px of it are cut off on the right`)
      else if (el.closest('h1, h2, button, [role=tab], label'))
        add('cut-text', el, say(el), `ends in … with ${cutX} px missing, and people need to read it`)
    } else if (
      /hidden|clip/.test(s.overflowY) &&
      cutY > Number.parseFloat(s.fontSize) * 0.6 &&
      s.webkitLineClamp === 'none' &&
      el.clientHeight > 4
    )
      add('cut-text', el, say(el), `${cutY} px of it are cut off at the bottom`)
  }

  /** Text over text. Only when both can really be seen there. */
  const lines = words
    .filter((w) => !decoration(w.el))
    .flatMap((w) => w.lines.map((r) => ({ w, r })))
    .sort((a, b) => a.r.top - b.r.top)
  const clashes = new Set<string>()
  for (let i = 0; i < lines.length && clashes.size < 12; i++) {
    const a = lines[i] as (typeof lines)[number]
    for (let j = i + 1; j < lines.length; j++) {
      const b = lines[j] as (typeof lines)[number]
      if (b.r.top > a.r.bottom - 3) break
      if (a.w === b.w || a.w.el.contains(b.w.el) || b.w.el.contains(a.w.el)) continue
      const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left)
      const y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top)
      if (x < 4 || y < Math.min(a.r.height, b.r.height) * 0.3) continue
      const [px, py] = [Math.max(a.r.left, b.r.left) + x / 2, Math.max(a.r.top, b.r.top) + y / 2]
      const from = scrollY
      if (py < 0 || py > high) scrollTo(0, py + scrollY - high / 2)
      const stack = document.elementsFromPoint(px, py - (scrollY - from))
      const [ia, ib] = [stack.findIndex((e) => a.w.el === e), stack.findIndex((e) => b.w.el === e)]
      scrollTo(0, from)
      if (ia < 0 || ib < 0) continue
      const lower = Math.max(ia, ib)
      const covered = stack.slice(0, lower).some((e) => rgba(css(e).backgroundColor)[3] > 0.5)
      const key = `${say(a.w.el)}${say(b.w.el)}`
      if (covered || clashes.has(key)) continue
      clashes.add(key)
      add(
        'overlap',
        b.w.el,
        `${say(a.w.el)} and ${say(b.w.el)}`,
        `they lie over each other by ${round(x)} by ${round(y)} px`,
        b.r,
      )
    }
  }

  /** A box people can see: it has a line around it, or a colour that is not the one behind it. */
  const surface = (el: Element) => {
    const s = css(el)
    if (s.boxShadow !== 'none') return true
    const lined = ['top', 'right', 'bottom', 'left'].every(
      (side) => Number.parseFloat(s.getPropertyValue(`border-${side}-width`)) > 0,
    )
    if (lined) return true
    const own = rgba(s.backgroundColor)
    if (own[3] < 0.02) return s.backgroundImage !== 'none'
    const under = el.parentElement && behind(el.parentElement)
    return !under || over(own, under).some((v, i) => Math.abs(v - (under[i] as number)) > 2)
  }
  const cramped = new Set<Element>()
  for (const w of words) {
    if (decoration(w.el) || w.el.closest('pre, code, kbd, table, [role=grid], [data-slot=calendar]')) continue
    let box: Element | null = w.el
    for (; box && box !== document.body; box = box.parentElement) if (surface(box)) break
    if (!box || box === document.body || cramped.has(box)) continue
    const r = box.getBoundingClientRect()
    if (r.width < 90 || r.height < 24 || r.width >= wide - 1 || clips(css(box))) continue
    const [left, right] = [w.box.left - r.left, r.right - w.box.right]
    if (left < -1 || right < -1) {
      const by = round(Math.max(-left, -right))
      if (by > 2 && css(w.el).position !== 'absolute') {
        cramped.add(box)
        add('leaves-box', w.el, say(w.el), `it stands ${by} px outside the box it belongs to`, w.box)
      }
    } else if (left < 5 && css(w.el).textAlign !== 'center') {
      cramped.add(box)
      add('cramped', w.el, say(w.el), `${round(left)} px from the edge of its box`, w.box)
    }
  }

  // ---- Lines things stand on -----------------------------------------------------------------------------

  /** Left edges that several things share. Whoever misses one by a few pixels looks like an accident. */
  const edges = new Map<number, Element[]>()
  const blocks = all.filter((el) => {
    if (
      !el.matches('h1, h2, h3, h4, p, ul, ol, dl, table, form, figure, img, [data-slot=card], section > div')
    )
      return false
    if (
      decoration(el) ||
      onlyHeard(el) ||
      el.closest('svg, [role=dialog], [data-slot=calendar], pre, td, th')
    )
      return false
    const r = el.getBoundingClientRect()
    return r.width > 40 && r.height > 8 && css(el).textAlign !== 'center' && r.left >= 0 && r.left < wide
  })
  for (const el of blocks) {
    const x = round(el.getBoundingClientRect().left)
    edges.set(x, [...(edges.get(x) ?? []), el])
  }
  const strong = [...edges].filter(([, list]) => list.length >= 4).map(([x]) => x)
  const strays: string[] = []
  for (const [x, list] of edges) {
    if (list.length > 2 || x === 0) continue
    const near = strong.find((s) => s !== x && Math.abs(s - x) > 1 && Math.abs(s - x) <= 6)
    if (near === undefined) continue
    for (const el of list) {
      const text = say(el)
      if (strays.includes(text) || strays.length > 5) continue
      strays.push(text)
      add(
        'near-miss',
        el,
        text,
        `starts at ${x} px, ${edges.get(near)?.length} other things start at ${near}`,
      )
    }
  }

  /** Cards side by side whose bottoms nearly match, but do not. */
  for (const parent of all) {
    const kids = [...parent.children].filter((k) => seen(k) && surface(k))
    if (kids.length < 2 || kids.length > 24) continue
    const rows = new Map<number, Element[]>()
    for (const k of kids) {
      const r = k.getBoundingClientRect()
      if (r.width < 120 || r.height < 60) continue
      const y = round(r.top)
      rows.set(y, [...(rows.get(y) ?? []), k])
    }
    for (const row of rows.values()) {
      if (row.length < 2) continue
      const bottoms = row.map((k) => k.getBoundingClientRect().bottom)
      const by = round(Math.max(...bottoms) - Math.min(...bottoms))
      if (by >= 3 && by <= 90)
        add(
          'ragged-row',
          parent,
          say(row[0] as Element),
          `${row.length} boxes in a row, their lower edges differ by ${by} px`,
        )
    }
  }

  // ---- Empty room ----------------------------------------------------------------------------------------

  const tall = document.documentElement.scrollHeight
  const CELL = 24
  const [cols, rows] = [Math.ceil(wide / CELL), Math.min(1200, Math.ceil(tall / CELL))]
  const grid = new Uint8Array(cols * rows)
  const ink = (r: DOMRect) => {
    const [x0, x1] = [Math.max(0, Math.floor(r.left / CELL)), Math.min(cols, Math.ceil(r.right / CELL))]
    const [y0, y1] = [
      Math.max(0, Math.floor((r.top + scrollY) / CELL)),
      Math.min(rows, Math.ceil((r.bottom + scrollY) / CELL)),
    ]
    for (let y = y0; y < y1; y++) grid.fill(1, y * cols + x0, y * cols + Math.max(x0, x1))
  }
  for (const w of words) for (const r of w.lines) ink(r)
  for (const el of all) {
    const r = el.getBoundingClientRect()
    if (el.matches('img, video, canvas, svg, input, textarea, select, button, iframe, hr')) ink(r)
    // A box in a box is a thing. The large bands a page is made of are not.
    else if (r.height < high * 0.9 && r.width < wide * 0.96 && surface(el)) ink(r)
    else {
      // A ruled list is not empty between its words.
      const s = css(el)
      if (Number.parseFloat(s.borderTopWidth)) ink(new DOMRect(r.left, r.top, r.width, 1))
      if (Number.parseFloat(s.borderBottomWidth)) ink(new DOMRect(r.left, r.bottom - 1, r.width, 1))
    }
    // What sticks goes along and fills the whole way.
    const way = css(el).position === 'sticky' && el.parentElement?.getBoundingClientRect()
    if (way) ink(new DOMRect(r.left, way.top, r.width, way.height))
  }
  /** The largest rectangle without anything in it, by the usual stack over column heights. */
  const heights = new Int32Array(cols + 1)
  // Below the last thing the page is over, and that is no hole.
  const end = Math.floor(grid.lastIndexOf(1) / cols) + 1
  let best = { area: 0, x: 0, y: 0, w: 0, h: 0 }
  for (let y = 0; y < end; y++) {
    for (let x = 0; x < cols; x++) heights[x] = grid[y * cols + x] ? 0 : (heights[x] as number) + 1
    const stack: number[] = []
    for (let x = 0; x <= cols; x++) {
      while (stack.length && (heights[stack.at(-1) as number] as number) >= (heights[x] as number)) {
        const h = heights[stack.pop() as number] as number
        const from = stack.length ? (stack.at(-1) as number) + 1 : 0
        const w = x - from
        // Narrow margins and thin gaps are what a layout is made of.
        if (h * CELL < high * 0.42 || w * CELL < wide * 0.42) continue
        if (h * w > best.area) best = { area: h * w, x: from, y: y - h + 1, w, h }
      }
      stack.push(x)
    }
  }
  if (best.area * CELL * CELL > wide * high * 0.3) {
    const r = new DOMRect(best.x * CELL, best.y * CELL - scrollY, best.w * CELL, best.h * CELL)
    const side =
      best.w > cols * 0.9 ? 'across the whole width' : best.x < cols * 0.1 ? 'on the left' : 'on the right'
    add(
      'empty',
      null,
      `an empty area ${side}`,
      `${best.w * CELL} by ${best.h * CELL} px, from ${best.y * CELL} px down the page`,
      r,
    )
  }

  // ---- Type ----------------------------------------------------------------------------------------------

  const sizes = new Map<number, number>()
  const families = new Map<string, Element>()
  let tiny = 0
  let tinyAt: Words | undefined
  for (const w of words) {
    if (decoration(w.el)) continue
    const s = css(w.el)
    const size = Math.round(Number.parseFloat(s.fontSize) * 10) / 10
    if (w.box.top + scrollY < high * 1.2) sizes.set(size, (sizes.get(size) ?? 0) + 1)
    if (size < 11.5) {
      tiny++
      tinyAt ??= w
    }
    const family = s.fontFamily.split(',')[0]?.replace(/["']/g, '').trim() ?? ''
    if (family && !families.has(family)) families.set(family, w.el)
    if (w.el.matches('p, li, dd, blockquote') && w.lines.length > 3) {
      const per = w.text.length / new Set(w.lines.map((l) => round(l.top))).size
      if (per > 95) add('long-lines', w.el, say(w.el), `about ${round(per)} letters in a line`)
    }
  }
  if (tiny && tinyAt)
    add(
      'tiny-text',
      tinyAt.el,
      say(tinyAt.el),
      `${css(tinyAt.el).fontSize}${tiny > 1 ? `, and ${tiny - 1} more` : ''}`,
      tinyAt.box,
    )
  if (sizes.size > 7)
    add(
      'many-sizes',
      null,
      'the first screen',
      `${sizes.size} sizes of text: ${[...sizes.keys()].sort((a, b) => b - a).join(', ')} px`,
    )
  const ruler = document.createElement('span')
  ruler.textContent = 'mmmmmmwwiiiijjj Aa0123'
  ruler.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font-size:80px'
  document.body.append(ruler)
  const width = (family: string) => {
    ruler.style.fontFamily = family
    return ruler.offsetWidth
  }
  const GENERIC =
    /^(serif|sans-serif|monospace|system-ui|ui-\w+(-\w+)?|cursive|fantasy|emoji|math|-apple-system|BlinkMacSystemFont)$/i
  for (const [family, el] of families) {
    if (GENERIC.test(family)) continue
    // A face that is declared and was never needed is fine: it is for letters this page does not have.
    const faces = [...document.fonts].filter((f) => f.family.replace(/["']/g, '') === family)
    if (faces.length && faces.every((f) => f.status !== 'error')) continue
    const missing = ['serif', 'monospace'].every((g) => width(`"${family}", ${g}`) === width(g))
    if (missing) add('font-missing', el, `the typeface ${family}`, 'it did not load, so another one is shown')
  }
  ruler.remove()

  // ---- Things to use -------------------------------------------------------------------------------------

  const USABLE =
    'a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=switch], [role=checkbox], [role=slider], [role=combobox], [role=menuitem]'
  const usable = all.filter((el) => el.matches(USABLE) && !onlyHeard(el) && !decoration(el))
  const controls = usable.map((el) => ({ name: nameOf(el), role: roleOf(el) }))
  const reactOf = (el: Element) => {
    const key = Object.keys(el).find((k) => k.startsWith('__reactProps$'))
    return key ? ((el as unknown as Record<string, Record<string, unknown>>)[key] ?? null) : null
  }
  /** Whether something listens on it or on what is around it. Only React tells, so elsewhere it is not asked. */
  const listens = (el: Element) => {
    if (!reactOf(el)) return true
    for (let up: Element | null = el, i = 0; up && i < 6; up = up.parentElement, i++) {
      const props = reactOf(up) ?? {}
      if (
        Object.keys(props).some((k) =>
          /^on(Click|Pointer(Down|Up)|Mouse(Down|Up)|Key(Down|Up)|Change|Submit|Focus)/.test(k),
        )
      )
        return true
    }
    return false
  }
  /** Some styles are only for iPhones, and no other browser shows them. */
  const forPhones: string[] = []
  const collect = (list: CSSRuleList, inside: boolean) => {
    for (const rule of list) {
      const own = inside || (rule instanceof CSSSupportsRule && /touch-callout/.test(rule.conditionText))
      if (own && rule instanceof CSSStyleRule && rule.style.fontSize) forPhones.push(rule.selectorText)
      if ('cssRules' in rule) collect(rule.cssRules as CSSRuleList, own)
    }
  }
  if (ask.touch)
    for (const sheet of document.styleSheets)
      try {
        collect(sheet.cssRules, false)
      } catch {
        // A sheet from another address does not let itself be read.
      }
  let small = 0
  for (const el of usable) {
    const r = el.getBoundingClientRect()
    const name = nameOf(el)
    const off = el.matches('[disabled], [aria-disabled=true], [data-disabled]')
    if (!name) add('nameless', el, say(el), 'a screen reader has nothing to say here')
    if (el instanceof HTMLAnchorElement) {
      const to = el.getAttribute('href') ?? ''
      const place =
        // #/orders is a page of an app that keeps its address there.
        /^#[^/!]/.test(to) && !document.getElementById(decodeURIComponent(to.slice(1)))
      if (to === '' || to === '#' || to.startsWith('javascript:')) {
        if (!reactOf(el)?.onClick) add('goes-nowhere', el, say(el), `its address is “${to}”`)
      } else if (place) add('goes-nowhere', el, say(el), `there is no ${to} on this page`)
    } else if (el instanceof HTMLButtonElement && !off && !(el.type === 'submit' && el.form) && !listens(el))
      add('does-nothing', el, say(el), 'nothing happens when it is pressed')
    // The invisible part around a small button counts: that is what it is for.
    const more = getComputedStyle(el, '::after')
    const grow = more.position === 'absolute' && more.content !== 'none'
    const w = Math.max(r.width, grow ? Number.parseFloat(more.width) || 0 : 0)
    const h = Math.max(r.height, grow ? Number.parseFloat(more.height) || 0 : 0)
    const inText = el.matches('a') && css(el).display === 'inline'
    const labelled = el instanceof HTMLInputElement && (el.labels?.length ?? 0) > 0
    if (!inText && !labelled && !off && r.width > 0 && Math.min(w, h) < (ask.touch ? 24 : 18) && ++small <= 4)
      add('small-target', el, say(el), `${round(w)} by ${round(h)} px`)
    if (
      ask.touch &&
      !forPhones.some((selector) => el.matches(selector)) &&
      el.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select') &&
      Number.parseFloat(css(el).fontSize) < 16
    )
      add('zooms-in', el, say(el), `its text is ${css(el).fontSize}, so an iPhone zooms in on it`)
  }
  if (small > 4) add('small-target', null, `${small - 4} more small targets`, 'the same fault')

  /** A control that something else lies on. Looked at in the middle of the screen, where bars do not reach. */
  for (const el of usable.slice(0, 160)) {
    if (el.matches('input[type=checkbox], input[type=radio], input[type=file], input[type=range]')) continue
    const r = el.getBoundingClientRect()
    if (r.width < 4 || r.height < 4) continue
    const were: [Element, number, number][] = []
    for (let up = el.parentElement; up; up = up.parentElement)
      if (up.scrollHeight > up.clientHeight || up.scrollWidth > up.clientWidth)
        were.push([up, up.scrollTop, up.scrollLeft])
    // Beside a column that sticks, one place is covered and the next one is free. It is enough that one is.
    let lid: Element | null = null
    for (const inline of ['center', 'end', 'start'] as const) {
      el.scrollIntoView({ block: 'center', inline, behavior: 'instant' })
      const n = el.getBoundingClientRect()
      /** What lies on it at a spot, or null when the spot is its own. */
      const on = (dx: number, dy: number) => {
        const [x, y] = [n.left + n.width * dx, n.top + n.height * dy]
        if (x <= 0 || x >= wide || y <= 0 || y >= high) return null
        const hit = document.elementFromPoint(x, y)
        if (!hit || el.contains(hit) || hit.contains(el) || hit.closest('label')?.contains(el)) return null
        return hit.closest(USABLE)?.contains(el) || el.closest(USABLE)?.contains(hit) ? null : hit
      }
      // In a calendar the events lie on the day, and beside them the day can still be pressed.
      const lids = [on(0.5, 0.5), on(0.2, 0.25), on(0.8, 0.25), on(0.2, 0.75), on(0.8, 0.75)]
      lid = lids.filter(Boolean).length >= 4 ? (lids[0] ?? null) : null
      if (!lid) break
    }
    if (lid) add('covered', el, say(el), `${say(lid)} lies on it`, r)
    for (const [up, top, left] of were) up.scrollTo({ top, left, behavior: 'instant' })
  }

  // ---- Pictures ------------------------------------------------------------------------------------------

  for (const img of all.filter((el): el is HTMLImageElement => el instanceof HTMLImageElement)) {
    const r = img.getBoundingClientRect()
    const what = img.alt
      ? `picture “${short(img.alt)}”`
      : `picture ${short(img.currentSrc.split('/').pop() ?? '')}`
    if (img.complete && !img.naturalWidth && img.currentSrc)
      add('broken-picture', img, what, 'it did not load')
    if (!img.hasAttribute('alt')) add('no-alt', img, what, 'it has no alt text')
    if (!img.naturalWidth || r.width < 24) continue
    const [is, should] = [r.width / r.height, img.naturalWidth / img.naturalHeight]
    if (css(img).objectFit === 'fill' && Math.abs(is / should - 1) > 0.04)
      add(
        'stretched',
        img,
        what,
        `${round(r.width)} by ${round(r.height)} px, but it is ${img.naturalWidth} by ${img.naturalHeight}`,
      )
    if (!/\.svg/.test(img.currentSrc) && img.naturalWidth < r.width * 0.9)
      add('blurry', img, what, `shown ${round(r.width)} px wide, but it only has ${img.naturalWidth}`)
  }

  // ---- What it says --------------------------------------------------------------------------------------

  const wrong =
    /\b(undefined|NaN|\[object Object\]|Invalid Date|lorem ipsum|dolor sit amet)\b|\{\{.*?\}\}|\$\{.*?\}|\bnull\b(?=[\s,.]|$)/i
  for (const w of words) {
    if (
      w.el.closest(
        'pre, code, kbd, samp, [data-slot=terminal], [data-slot=code-block], [data-slot=json-view]',
      )
    )
      continue
    const hit = wrong.exec(w.text)
    if (hit) add('broken-text', w.el, say(w.el), `it says “${hit[0]}”`, w.box)
  }

  /** 1,140.50 and 1.140,50 and ₹12,48,500 as a number. Null when it is not one amount. */
  const amount = (text: string): number | null => {
    const t = text.replace(/\s/g, ' ').trim()
    const m = /^[^\d-]{0,5}(-?\d[\d.,' ]*)(?:[^\d]{0,12})$/.exec(t)
    if (!m || /%|:|\//.test(t)) return null
    let n = (m[1] as string).replace(/[' ]/g, '').replace(/[.,]$/, '')
    const [dot, comma] = [n.lastIndexOf('.'), n.lastIndexOf(',')]
    const last = Math.max(dot, comma)
    const tail = n.length - last - 1
    if (last >= 0 && (tail === 1 || tail === 2) && !(dot >= 0 && comma >= 0 && dot === comma))
      n = `${n.slice(0, last).replace(/[.,]/g, '')}.${n.slice(last + 1)}`
    else n = n.replace(/[.,]/g, '')
    return Number.isFinite(Number(n)) ? Number(n) * (/^[^\d]*[-−–(]/.test(t) && Number(n) > 0 ? -1 : 1) : null
  }
  const TOTAL = /^(grand |order )?(total|sum|gesamt|summe|altogether)\b/i
  const PART = /^(sub|zwischen)-?(total|summe)\b|^items\b/i
  const adds = (label: string, parts: { label: string; n: number }[], total: number, el: Element) => {
    // After a subtotal only what follows is added to it.
    const from = parts.findLastIndex((p) => PART.test(p.label))
    const list = from >= 0 ? parts.slice(from) : parts
    if (list.length < 2) return
    const sum = list.reduce((s, p) => s + p.n, 0)
    if (Math.abs(sum - total) < 0.011) return
    // Taxes are often included. Then the lines without them have to be right.
    const plain = list.filter((p) => !/tax|vat|gst|mwst|includ/i.test(p.label)).reduce((s, p) => s + p.n, 0)
    if (Math.abs(plain - total) < 0.011) return
    add(
      'wrong-sum',
      el,
      `“${short(label)}”`,
      `it says ${total}, the ${list.length} lines above it make ${Math.round(sum * 100) / 100}`,
    )
  }
  for (const table of all.filter((el): el is HTMLTableElement => el instanceof HTMLTableElement)) {
    const lines = [...table.rows].map((row) => [...row.cells].map((c) => c.textContent?.trim() ?? ''))
    lines.forEach((cells, i) => {
      if (!TOTAL.test(cells[0] ?? '')) return
      // The last cell of the row, against the last cell of the rows above.
      const total = amount(cells.at(-1) ?? '')
      if (total === null) return
      const parts = lines.slice(0, i).flatMap((c) => {
        const n = c.length > 1 ? amount(c.at(-1) ?? '') : null
        return n === null ? [] : [{ label: c[0] ?? '', n }]
      })
      if (parts.length === table.rows.length - 2 || parts.length >= 2)
        adds(cells[0] ?? '', parts, total, table.rows[i] as Element)
    })
  }
  /** The same for lists: rows with a word on the left and an amount on the right. */
  const row = (el: Element): { label: string; n: number } | null => {
    const texts = words.filter((w) => el.contains(w.el)).map((w) => w.text)
    if (texts.length < 2 || texts.length > 4) return null
    const n = amount(texts.at(-1) ?? '')
    return n === null ? null : { label: texts[0] as string, n }
  }
  for (const w of words) {
    if (!TOTAL.test(w.text) || w.text.length > 24 || w.el.closest('table')) continue
    const line = w.el.parentElement
    const own = line && row(line)
    if (!line || !own) continue
    // The lines stand before it, in the same list or in the list before it.
    const box = line.parentElement
    const before = box ? [...box.children].slice(0, [...box.children].indexOf(line)) : []
    const list = before.flatMap((b) => (row(b) ? [b] : [...b.children]))
    const parts = list.map(row).filter((r): r is { label: string; n: number } => r !== null)
    if (parts.length === list.length) adds(own.label, parts, own.n, line)
  }

  // ---- Order and head ------------------------------------------------------------------------------------

  const heads = all.filter(
    (el) => /^H[1-6]$/.test(el.tagName) && !decoration(el) && !el.closest('[role=dialog]'),
  )
  const ones = heads.filter((h) => h.tagName === 'H1')
  if (ones.length !== 1)
    add(
      'headline',
      ones[1] ?? null,
      'the headline',
      ones.length ? `there are ${ones.length} h1` : 'there is no h1',
    )
  heads.forEach((h, i) => {
    const [is, was] = [Number(h.tagName[1]), Number(heads[i - 1]?.tagName[1] ?? 1)]
    if (is > was + 1) add('heading-jump', h, say(h), `h${is} after h${was}`)
  })
  const head: string[] = []
  if (!document.title.trim()) head.push('a title')
  if (!document.documentElement.lang) head.push('the language on <html lang>')
  if (!document.querySelector('meta[name=viewport]'))
    head.push('the viewport meta tag, without it phones show it tiny')
  if (head.length) add('head', null, 'the page', `missing: ${head.join(', ')}`)

  // ---- What comes first ----------------------------------------------------------------------------------

  const weight = (w: Words) => {
    const s = css(w.el)
    const under = behind(w.el) ?? [255, 255, 255]
    return (
      Number.parseFloat(s.fontSize) ** 1.6 *
      (0.6 + Number(s.fontWeight) / 1000) *
      Math.min(1, ratio(rgba(s.color), under) / 7)
    )
  }
  /** A headline that can be edited is a field, and it is seen like any other. */
  const written = all
    .filter(
      (el): el is HTMLTextAreaElement | HTMLInputElement => el.matches('textarea, input') && 'value' in el,
    )
    .filter((el) => el.value.trim() && !/checkbox|radio|range|hidden|file/.test(el.type))
    .map((el) => ({ el, text: el.value, lines: [], box: el.getBoundingClientRect() }))
  const top = [...words, ...written]
    .filter((w) => !decoration(w.el) && w.box.top + scrollY < high && w.box.bottom + scrollY > 0)
    .map((w) => ({
      text: `“${short(w.text, 60)}” (${round(Number.parseFloat(css(w.el).fontSize))} px)`,
      by: weight(w),
    }))
    .sort((a, b) => b.by - a.by)
  const media = all
    .filter((el) => el.matches('img, video, canvas, svg') && !el.parentElement?.closest('svg'))
    .map((el) => ({ el, r: el.getBoundingClientRect() }))
    .filter(({ r }) => r.top + scrollY < high * 0.9 && r.width * r.height > wide * high * 0.06)
    .sort((a, b) => b.r.width * b.r.height - a.r.width * a.r.height)[0]
  const first = top.slice(0, 3).map((t) => t.text)
  if (media)
    first.push(
      `${media.el.tagName.toLowerCase()} of ${round(media.r.width)} by ${round(media.r.height)} px, ${round(((media.r.width * Math.min(media.r.height, high)) / (wide * high)) * 100)}% of the screen`,
    )

  return {
    found,
    first,
    controls,
    text: words.map((w) => w.text).join('\n'),
  }
}
