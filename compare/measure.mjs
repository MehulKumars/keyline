/** Opens the built pages in Chrome: how fast they are, and whether they can be used without a mouse. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { chromium } from '@playwright/test'

const libs = process.argv[2]?.split(',') ?? [
  'kulfi',
  'shadcn',
  'radix',
  'mantine',
  'chakra',
  'heroui',
  'mui',
  'antd',
]
const part = process.argv[3] ?? 'speed,use'
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }
const server = createServer((q, r) => {
  try {
    const path = new URL(q.url, 'http://x').pathname
    const file = join('dist', path.endsWith('/') ? `${path}index.html` : path)
    const body = readFileSync(file)
    r.writeHead(200, { 'content-type': T[extname(file)] ?? 'application/octet-stream' }).end(body)
  } catch {
    r.writeHead(404).end()
  }
}).listen(6100)
const at = (lib, page) => `http://localhost:6100/${lib}/${page}/`
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome' })
const axe = readFileSync('node_modules/axe-core/axe.min.js', 'utf8')
const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]
mkdirSync('results', { recursive: true })
const read = (f) => {
  try {
    return JSON.parse(readFileSync(`results/${f}.json`, 'utf8'))
  } catch {
    return {}
  }
}

/** Five hundred rows on a processor four times slower than this one, and how long a click takes to show. */
async function speed(lib) {
  const mount = [],
    update = [],
    open = []
  for (let i = 0; i < 7; i++) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const cdp = await page.context().newCDPSession(page)
    await page.goto(`${at(lib, 'many')}?wait`)
    await page.waitForFunction(() => window.go)
    await page.waitForTimeout(200)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    const after = `new Promise((done) => requestAnimationFrame(() => { const c = new MessageChannel(); c.port1.onmessage = () => done(performance.now()); c.port2.postMessage(0) }))`
    mount.push(
      await page.evaluate(
        `(async () => { const t = performance.now(); window.go(); while (document.querySelectorAll('tr,[role=row]').length < 500) await new Promise((r) => setTimeout(r, 0)); return (await ${after}) - t })()`,
      ),
    )
    await page.waitForTimeout(400)
    for (let k = 0; k < 3; k++)
      update.push(
        await page.evaluate(
          `(async () => { const t = performance.now(); window.turn(); return (await ${after}) - t })()`,
        ),
      )
    await page.close()
  }
  for (let i = 0; i < 5; i++) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const cdp = await page.context().newCDPSession(page)
    await page.goto(at(lib, 'screen'))
    await page.getByRole('button', { name: 'New order' }).waitFor()
    await page.waitForTimeout(300)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await page.evaluate(() => {
      window.slow = 0
      new PerformanceObserver((l) => {
        for (const e of l.getEntries()) if (e.interactionId) window.slow = Math.max(window.slow, e.duration)
      }).observe({ type: 'event', durationThreshold: 16, buffered: false })
    })
    await page.getByRole('button', { name: 'New order' }).click()
    await page.getByRole('dialog').waitFor()
    await page.waitForTimeout(900)
    open.push(await page.evaluate(() => window.slow))
    await page.close()
  }
  return { mount: Math.round(middle(mount)), update: Math.round(middle(update)), open: middle(open) }
}

const focusInfo = () => {
  const e = document.activeElement
  return {
    tag: e?.tagName,
    role: e?.getAttribute('role'),
    text: (e?.getAttribute('aria-label') ?? e?.textContent ?? '').trim().slice(0, 40),
    inDialog: !!e?.closest('[role=dialog],dialog'),
  }
}

/** Every step is what a person does who uses only the keyboard, or a screen reader. */
async function use(lib) {
  const done = {}
  const fresh = async (options = {}) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, ...options })
    await page.goto(at(lib, 'screen'))
    await page.getByRole('button', { name: 'New order' }).waitFor({ timeout: 8000 })
    await page.waitForTimeout(250)
    return page
  }
  const step = async (name, work, options) => {
    const page = await fresh(options)
    page.setDefaultTimeout(2500)
    try {
      done[name] = (await work(page)) ?? true
    } catch (e) {
      done[name] = `error: ${String(e.message).split('\n')[0].slice(0, 90)}`
    }
    await page.close()
  }
  const check = (ok, why) => (ok ? true : why)
  const openDialog = async (page) => {
    await page.getByRole('button', { name: 'New order' }).focus()
    await page.keyboard.press('Enter')
    await page.getByRole('dialog').waitFor()
    await page.waitForTimeout(450)
  }

  await step('dialog has its title as name', async (p) => {
    await openDialog(p)
    return check(await p.getByRole('dialog', { name: 'New order' }).count(), 'no name')
  })
  await step('focus moves into the dialog', async (p) => {
    await openDialog(p)
    return check((await p.evaluate(focusInfo)).inDialog, 'stays outside')
  })
  await step('Tab stays in the dialog', async (p) => {
    await openDialog(p)
    for (let i = 0; i < 14; i++) {
      await p.keyboard.press('Tab')
      const f = await p.evaluate(focusInfo)
      if (!f.inDialog && f.tag !== 'BODY' && !/^(SPAN|DIV)$/.test(f.tag))
        return `leaves to ${f.text || f.tag}`
    }
  })
  await step('Escape closes the dialog', async (p) => {
    await openDialog(p)
    await p.keyboard.press('Escape')
    await p.waitForTimeout(600)
    return check(!(await p.getByRole('dialog').count()), 'stays open')
  })
  await step('focus returns to the button', async (p) => {
    await openDialog(p)
    await p.keyboard.press('Escape')
    await p.waitForTimeout(600)
    const f = await p.evaluate(focusInfo)
    return check(f.text === 'New order', `goes to ${f.text || f.tag}`)
  })
  await step('the page behind is out of reach', async (p) => {
    await openDialog(p)
    return check(
      await p.evaluate(() => {
        const h = document.querySelector('h1')
        for (let e = h; e; e = e.parentElement)
          if (e.inert || e.getAttribute('aria-hidden') === 'true') return true
        return document.querySelector('[role=dialog],dialog').getAttribute('aria-modal') === 'true'
      }),
      'still read out',
    )
  })
  const sendEmpty = async (p) => {
    await openDialog(p)
    await p.getByRole('dialog').getByRole('button', { name: 'Save order' }).click()
    await p.waitForTimeout(500)
  }
  await step('an empty field is marked as wrong', async (p) => {
    await sendEmpty(p)
    return check(
      (await p.getByRole('dialog').getByRole('textbox').first().getAttribute('aria-invalid')) === 'true',
      'not marked',
    )
  })
  await step('the reason is read with the field', async (p) => {
    await sendEmpty(p)
    return check(
      await p
        .getByRole('dialog')
        .getByRole('textbox')
        .first()
        .evaluate((e) =>
          ['aria-describedby', 'aria-errormessage']
            .flatMap((a) => (e.getAttribute(a) ?? '').split(' '))
            .some((id) => id && /Write who it is for/.test(document.getElementById(id)?.textContent ?? '')),
        ),
      'not connected',
    )
  })
  const save = async (p) => {
    await openDialog(p)
    await p.getByRole('dialog').getByRole('textbox').first().fill('Ida')
    await p.getByRole('dialog').getByRole('button', { name: 'Save order' }).click()
    await p.waitForTimeout(700)
  }
  await step('the message is announced', async (p) => {
    await save(p)
    return check(
      await p.evaluate(() => {
        const all = [...document.querySelectorAll('*')].filter(
          (e) => e.childElementCount === 0 && e.textContent.trim() === 'Order saved',
        )
        return all.some((e) =>
          e.closest('[aria-live]:not([aria-live=off]),[role=status],[role=alert],[role=log]'),
        )
      }),
      'silent',
    )
  })
  const shown = (e) => {
    let t = `${e.value ?? ''} ${e.textContent}`
    for (let i = 0, a = e.parentElement; i < 3 && a; i++, a = a.parentElement) t += ` ${a.textContent}`
    return t
  }
  const pick = (p) =>
    p
      .getByRole('combobox', { name: 'Status' })
      .or(p.getByRole('button', { name: /Status/ }))
      .first()
  await step('select has its label', async (p) =>
    check(
      await p
        .getByRole('combobox', { name: /Status/ })
        .or(p.getByRole('button', { name: /Status/ }))
        .count(),
      'no name',
    ),
  )
  await step('select opens and picks with the keys', async (p) => {
    await pick(p).focus()
    await p.keyboard.press('ArrowDown')
    await p.waitForTimeout(450)
    if (!(await p.getByRole('option').count())) return 'does not open'
    await p.keyboard.press('ArrowDown')
    await p.keyboard.press('Enter')
    await p.waitForTimeout(400)
    const text = await pick(p).evaluate(shown)
    return check(/New|Baking/.test(text), `shows ${text.slice(0, 30)}`)
  })
  await step('select finds by typing', async (p) => {
    await pick(p).focus()
    await p.keyboard.press('ArrowDown')
    await p.waitForTimeout(400)
    await p.keyboard.type('Rea', { delay: 40 })
    await p.waitForTimeout(250)
    await p.keyboard.press('Enter')
    await p.waitForTimeout(400)
    const text = await pick(p).evaluate(shown)
    return check(/Ready/.test(text), `shows ${text.slice(0, 30)}`)
  })
  const menu = async (p) => {
    await p.getByRole('button', { name: 'Actions for 1002' }).focus()
    await p.keyboard.press('Enter')
    await p.getByRole('menu').waitFor()
    await p.waitForTimeout(400)
  }
  const item = (p) =>
    p.evaluate(() => {
      const e = document.activeElement
      const id = e?.getAttribute('aria-activedescendant')
      return ((id ? document.getElementById(id) : e)?.textContent ?? '').trim()
    })
  await step('menu opens on its first item', async (p) => {
    await menu(p)
    const t = await item(p)
    return check(t === 'Edit', `on "${t.slice(0, 20)}"`)
  })
  await step('menu moves with arrows and End', async (p) => {
    await menu(p)
    await p.keyboard.press('End')
    const a = await item(p)
    await p.keyboard.press('ArrowUp')
    const b = await item(p)
    return check(a === 'Delete' && b === 'Duplicate', `End: ${a.slice(0, 12)}, up: ${b.slice(0, 12)}`)
  })
  await step('menu finds by typing', async (p) => {
    await menu(p)
    await p.keyboard.type('del', { delay: 40 })
    await p.waitForTimeout(200)
    const t = await item(p)
    return check(t === 'Delete', `on "${t.slice(0, 20)}"`)
  })
  await step('menu gives focus back', async (p) => {
    await menu(p)
    await p.keyboard.press('Escape')
    await p.waitForTimeout(450)
    const f = await p.evaluate(focusInfo)
    return check(f.text === 'Actions for 1002', `goes to ${f.text || f.tag}`)
  })
  const onTab = (p, name) =>
    p
      .getByRole('tab', { name })
      .evaluate((e) => e === document.activeElement || e.contains(document.activeElement))
  await step('tabs move with arrows', async (p) => {
    await p.getByRole('tab', { name: 'Open' }).focus()
    await p.keyboard.press('ArrowRight')
    await p.waitForTimeout(150)
    return check(await onTab(p, 'Done'), 'arrow does nothing')
  })
  await step('tabs know Home and End', async (p) => {
    await p.getByRole('tab', { name: 'Open' }).focus()
    await p.keyboard.press('End')
    await p.waitForTimeout(150)
    return check(await onTab(p, 'Archive'), 'End does nothing')
  })
  await step('a panel is named by its tab', async (p) =>
    check(await p.getByRole('tabpanel', { name: 'Open' }).count(), 'no name'),
  )
  await step('radios move with arrows', async (p) => {
    await p.getByRole('radio', { name: 'Noon' }).focus()
    await p.keyboard.press('ArrowRight')
    await p.waitForTimeout(150)
    return check(await p.getByRole('radio', { name: 'Evening' }).isChecked(), 'arrow does nothing')
  })
  await step('radios are a named group', async (p) =>
    check(await p.getByRole('radiogroup', { name: 'Pickup' }).count(), 'no group'),
  )
  await step('switch says it is a switch', async (p) =>
    check(
      await p.getByRole('switch', { name: 'Compact rows' }).count(),
      'read as a checkbox, or without a name',
    ),
  )
  await step('tooltip shows on focus', async (p) => {
    await p.getByRole('button', { name: 'Print list' }).focus()
    await p.keyboard.press('Shift+Tab')
    await p.keyboard.press('Tab')
    await p.waitForTimeout(1100)
    return check(await p.getByText('Print the list').first().isVisible(), 'mouse only')
  })
  await step('tooltip text is read with the button', async (p) => {
    const b = p.getByRole('button', { name: 'Print list' })
    await b.focus()
    await p.keyboard.press('Shift+Tab')
    await p.keyboard.press('Tab')
    await p.waitForTimeout(1100)
    return check(
      await b.evaluate((e) =>
        (e.getAttribute('aria-describedby') ?? '')
          .split(' ')
          .some((id) => id && document.getElementById(id)?.textContent.includes('Print the list')),
      ),
      'not connected',
    )
  })
  await step('Escape hides the tooltip', async (p) => {
    const at = await p.getByRole('button', { name: 'Print list' }).boundingBox()
    await p.mouse.move(at.x - 40, at.y + 60)
    await p.mouse.move(at.x + at.width / 2, at.y + at.height / 2, { steps: 8 })
    await p.waitForTimeout(2000)
    if (!(await p.getByText('Print the list').first().isVisible())) return 'never shown'
    await p.keyboard.press('Escape')
    await p.waitForTimeout(500)
    return check(
      !(await p
        .getByText('Print the list')
        .first()
        .isVisible()
        .catch(() => false)),
      'stays',
    )
  })
  await step(
    'the dialog does not move for people who asked for less motion',
    async (p) => {
      await p.getByRole('button', { name: 'New order' }).focus()
      await p.evaluate(() => {
        window.boxes = []
        const t = performance.now()
        const look = () => {
          const d = document.querySelector('[role=dialog],dialog[open]')
          if (d) {
            const r = d.getBoundingClientRect()
            if (r.width) window.boxes.push([r.x, r.y, r.width, r.height])
          }
          if (performance.now() - t < 1500) requestAnimationFrame(look)
        }
        look()
      })
      await p.keyboard.press('Enter')
      await p.getByRole('dialog').waitFor()
      await p.waitForTimeout(800)
      const most = await p.evaluate(() => {
        const last = window.boxes.at(-1)
        return Math.max(...window.boxes.map((b) => Math.max(...b.map((v, k) => Math.abs(v - last[k])))))
      })
      return check(most < 1, `moves by ${Math.round(most)} px`)
    },
    { reducedMotion: 'reduce' },
  )
  // A circle of 24 px around the middle of a control has to belong to it, or to its label. Invisible shapes count, hidden inputs do not.
  await step('every control can be hit in an area of 24 px', async (p) => {
    const small = await p.evaluate(() =>
      [
        ...document.querySelectorAll(
          'button,a[href],input:not([type=hidden]),[role=button],[role=tab],[role=combobox],[role=checkbox],[role=switch],[role=radio]',
        ),
      ].flatMap((e) => {
        const label =
          e.closest('label') ?? (e.id ? document.querySelector(`label[for="${CSS.escape(e.id)}"]`) : null)
        if (e.getAttribute('aria-hidden') === 'true' || getComputedStyle(e).visibility === 'hidden') return []
        const own = e.getBoundingClientRect()
        const hidden =
          own.width < 4 || getComputedStyle(e).opacity === '0' || getComputedStyle(e).clipPath !== 'none'
        if (hidden && !label) return []
        const r = hidden ? label.getBoundingClientRect() : own
        if (!r.width) return []
        const x = r.x + r.width / 2,
          y = r.y + r.height / 2
        const mine = (a, b) => {
          const hit = document.elementFromPoint(a, b)
          return (
            !!hit &&
            (e.contains(hit) ||
              (hit.contains(e) && hit.closest('label') === label && !!label) ||
              !!label?.contains(hit))
          )
        }
        const ok = [
          [0, -11.5],
          [0, 11.5],
          [-11.5, 0],
          [11.5, 0],
        ].every(([a, b]) => mine(x + a, y + b))
        return ok
          ? []
          : [
              `${e.getAttribute('role') ?? (e.type && e.type !== 'submit' ? e.type : e.tagName.toLowerCase())} ${Math.round(r.height)}px`,
            ]
      }),
    )
    return check(!small.length, [...new Set(small)].join(', '))
  })
  const looks = async (p, role, name) => {
    const e = p.getByRole(role, { name }).first()
    const b = await e.evaluate((x) => {
      const l = x.closest('label') ?? x
      const r = (x.getBoundingClientRect().width > 4 ? x : l).getBoundingClientRect()
      return { x: r.x, y: r.y, width: r.width, height: r.height }
    })
    return (
      await p.screenshot({
        clip: {
          x: Math.max(0, b.x - 6),
          y: Math.max(0, b.y - 6),
          width: Math.min(b.width + 12, 60),
          height: b.height + 12,
        },
      })
    ).toString('base64')
  }
  const turned = (role, name) => async (p) => {
    await p.mouse.move(0, 0)
    const off = await looks(p, role, name)
    await p.getByRole(role, { name }).first().focus()
    await p.keyboard.press('Space')
    await p.evaluate(() => document.activeElement?.blur())
    await p.waitForTimeout(500)
    return check(off !== (await looks(p, role, name)), 'looks the same on and off')
  }
  await step('strong contrast mode shows a ticked box', turned('checkbox', 'Only late'), {
    forcedColors: 'active',
  })
  await step(
    'strong contrast mode shows a switch that is on',
    async (p) =>
      turned(
        (await p.getByRole('switch', { name: 'Compact rows' }).count()) ? 'switch' : 'checkbox',
        'Compact rows',
      )(p),
    { forcedColors: 'active' },
  )
  for (const [name, prepare] of [
    ['the screen', async () => {}],
    ['the open dialog', openDialog],
    ['the open menu', menu],
  ])
    await step(`axe finds nothing in ${name}`, async (p) => {
      await prepare(p)
      await p.waitForTimeout(300)
      await p.evaluate(axe)
      const found = await p.evaluate(async () =>
        (
          await window.axe.run(document, {
            rules: {
              region: { enabled: false },
              'landmark-one-main': { enabled: false },
              'page-has-heading-one': { enabled: false },
            },
          })
        ).violations.map((v) => `${v.id} ×${v.nodes.length}`),
      )
      return check(!found.length, found.join(', '))
    })
  const page = await fresh()
  mkdirSync('results/shots', { recursive: true })
  await page.screenshot({ path: `results/shots/${lib}.png` })
  await openDialog(page)
  await page.screenshot({ path: `results/shots/${lib}-dialog.png` })
  await page.close()
  return done
}

const all = { speed: read('speed'), use: read('use') }
for (const lib of libs) {
  if (part.includes('speed')) {
    all.speed[lib] = await speed(lib)
    console.log(lib, JSON.stringify(all.speed[lib]))
  }
  if (part.includes('use')) {
    all.use[lib] = await use(lib)
    const bad = Object.entries(all.use[lib]).filter(([, v]) => v !== true)
    console.log(`${lib} ${Object.keys(all.use[lib]).length - bad.length}/${Object.keys(all.use[lib]).length}`)
    for (const [k, v] of bad) console.log(`   ✗ ${k}: ${v}`)
  }
}
writeFileSync('results/speed.json', JSON.stringify(all.speed, null, 2))
writeFileSync('results/use.json', JSON.stringify(all.use, null, 2))
await browser.close()
server.close()
