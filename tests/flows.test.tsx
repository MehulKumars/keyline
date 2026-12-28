import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { type ApiKey, keyState, maskKey } from '../registry/components/blocks/api-keys.tsx'
import { type AuditEntry, auditCsv, groupByDay } from '../registry/components/blocks/audit-log.tsx'
import { deletionDay, sameAccount } from '../registry/components/blocks/delete-account.tsx'
import { exportPlan } from '../registry/components/blocks/export-dialog.tsx'
import {
  checkRow,
  guessColumns,
  type ImportField,
  ImportWizard,
  readRows,
  sortRows,
} from '../registry/components/blocks/import-wizard.tsx'
import { type Invitation, inviteState } from '../registry/components/blocks/invite-accept.tsx'
import { isLastWayIn, passkeyProblem } from '../registry/components/blocks/passkey-setup.tsx'
import { type ChangePlan, planDifference, planQuote } from '../registry/components/blocks/plan-change.tsx'
import { shareSummary, sortAddresses } from '../registry/components/blocks/share-dialog.tsx'
import { groupKey, recoveryText, TwoFactorSetup } from '../registry/components/blocks/two-factor-setup.tsx'
import { explainStatus, type HookAttempt, hookHealth } from '../registry/components/blocks/webhooks.tsx'
import { parseCsv, toCsv } from '../registry/lib/csv.ts'

afterEach(cleanup)

describe('csv', () => {
  it('reads quotes, separators, line breaks and short rows', () => {
    expect(parseCsv('\uFEFFName;Note\r\n"Rao; Devika";"said ""hi""\nthen left"\r\n\r\nOsei')).toEqual({
      headers: ['Name', 'Note'],
      rows: [
        ['Rao; Devika', 'said "hi"\nthen left'],
        ['Osei', ''],
      ],
    })
    expect(parseCsv('')).toEqual({ headers: [], rows: [] })
  })
  it('writes what it can read back, and disarms formulas when asked', () => {
    const rows = [['a,b', 'say "x"', '+49 30']]
    expect(parseCsv(toCsv(['1', '2', '3'], rows)).rows).toEqual(rows)
    expect(toCsv(['x'], [['=SUM(A1)'], [-4]], { safe: true })).toBe("x\n'=SUM(A1)\n-4")
  })
})

const fields: ImportField[] = [
  { key: 'name', label: 'Name', required: true, aliases: ['Guest'] },
  { key: 'email', label: 'Email', aliases: ['Mail'], check: (v) => (v.includes('@') ? undefined : 'No @.') },
]

describe('import', () => {
  it('guesses by name, then by part of a name, and uses a column once', () => {
    expect(guessColumns(['E-Mail', 'Guest', 'Guest name'], fields)).toEqual({ email: 0, name: 1 })
    expect(guessColumns(['Contact email address', 'Phone'], fields)).toEqual({ name: null, email: 0 })
  })
  it('sorts rows and keeps the line and the reason', () => {
    const rows = readRows(
      {
        headers: ['a', 'b'],
        rows: [
          ['Ash', 'a@b'],
          ['', 'x'],
          ['Bo', ''],
        ],
      },
      { name: 0, email: 1 },
    )
    expect(checkRow({ name: '', email: 'x' }, fields)).toEqual({ name: 'Name is missing.', email: 'No @.' })
    const { ready, skipped } = sortRows(rows, fields, new Set([4]))
    expect(ready.map((r) => r.line)).toEqual([2])
    expect(skipped.map((r) => [r.line, r.reason])).toEqual([
      [3, 'Name is missing. No @.'],
      [4, 'You left it out.'],
    ])
  })
  it('fixes a row in place, imports, and says what was skipped', async () => {
    const onImport = vi.fn(async () => undefined)
    render(
      <ImportWizard
        fields={fields}
        noun={['guest', 'guests']}
        onImport={onImport}
        defaultFile={{ name: 'g.csv', text: 'Guest,Mail\nAsh,ash@x\nBo,wrong\n,cy@x' }}
      />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Check the rows' }))
    await userEvent.type(screen.getByRole('textbox', { name: 'Email' }), '@x')
    await userEvent.click(screen.getByRole('button', { name: 'Import 2 guests' }))
    expect(await screen.findByText('2 guests imported.')).toBeTruthy()
    expect(screen.getByText('Name is missing.')).toBeTruthy()
    expect(onImport).toHaveBeenCalledTimes(1)
  })
})

describe('plan change', () => {
  const small: ChangePlan = {
    id: 's',
    name: 'S',
    price: 1000,
    about: '',
    includes: ['a', 'b'],
    limits: { seats: 1 },
  }
  const large: ChangePlan = { id: 'l', name: 'L', price: 4000, about: '', includes: ['a', 'c'] }
  const period = { start: '2026-04-01', end: '2026-05-01' }
  it('charges the difference for the days left when going up', () => {
    expect(planQuote(small, large, period, '2026-04-16')).toMatchObject({
      kind: 'up',
      daysLeft: 15,
      charge: 2000,
      credit: 500,
      dueToday: 1500,
      startsOn: '2026-04-16',
    })
  })
  it('charges nothing and waits for the end when going down', () => {
    expect(planQuote(large, small, period, '2026-04-16')).toMatchObject({
      kind: 'down',
      dueToday: 0,
      startsOn: '2026-05-01',
    })
  })
  it('says what is gained, lost and over the limit', () => {
    const usage = [{ key: 'seats', used: 4, over: (n: number) => `${n} people` }]
    expect(planDifference(large, small, usage)).toEqual({ gained: ['b'], lost: ['c'], over: ['3 people'] })
    expect(planDifference(small, large, usage).over).toEqual([])
  })
})

describe('keys and codes', () => {
  const now = Date.parse('2026-05-18T00:00:00Z')
  const key: ApiKey = { id: '1', name: 'x', hint: '', scopes: [], created: '2026-05-01T00:00:00Z' }
  it('never shows enough of a key to use it', () => {
    expect(maskKey('sk_live_abcdefghijklmnop')).toBe('sk_live_…mnop')
    expect(maskKey('short')).toBe('…')
  })
  it('spots keys that ended, end soon or lie unused', () => {
    expect(keyState(key, now).state).toBe('fine')
    expect(keyState({ ...key, expires: '2026-05-18T00:00:00Z' }, now).state).toBe('expired')
    expect(keyState({ ...key, expires: '2026-05-20T00:00:00Z' }, now)).toEqual({ state: 'ending', days: 2 })
    expect(keyState({ ...key, created: '2026-01-01T00:00:00Z' }, now).state).toBe('unused')
  })
  it('groups the key and labels the file of codes', () => {
    expect(groupKey('ABCDEFGHIJ')).toBe('ABCD EFGH IJ')
    expect(recoveryText('Shop', 'a@b.co', ['x1', 'x2'])).toContain('Account: a@b.co\n\nx1\nx2\n')
  })
  it('turns on only after a right code and stored recovery codes', async () => {
    const job = async () => []
    render(
      <TwoFactorSetup
        product="Shop"
        account="a@b.co"
        defaultStep="scan"
        defaultSecret={{ qr: null, key: 'ABCD' }}
        onStart={async () => ({ qr: null, key: 'ABCD' })}
        onConfirm={async (code) => (code === '123456' ? ['one-1', 'two-2'] : undefined)}
        onStop={async () => true}
        onNewCodes={job}
      />,
    )
    await userEvent.click(screen.getAllByRole('textbox')[0] as HTMLElement)
    await userEvent.keyboard('111111')
    expect(await screen.findByText(/That code is not right/)).toBeTruthy()
    await userEvent.click(screen.getAllByRole('textbox')[0] as HTMLElement)
    await userEvent.keyboard('123456')
    expect(await screen.findByText('one-1')).toBeTruthy()
    const done = screen.getByRole('button', { name: 'Done' }) as HTMLButtonElement
    expect(done.disabled).toBe(true)
    await userEvent.click(screen.getByRole('checkbox'))
    await userEvent.click(done)
    expect(screen.getByText('Two-step sign-in is on')).toBeTruthy()
  })
  it('explains passkey errors and stays quiet when the person closed the window', () => {
    const named = (name: string) => Object.assign(new Error(), { name })
    expect(passkeyProblem(named('NotAllowedError'))).toBeUndefined()
    expect(passkeyProblem(named('InvalidStateError'))).toContain('already has')
    expect(passkeyProblem('?')).toContain('not saved')
    expect(isLastWayIn([{ id: '1', name: 'a', added: '' }], false)).toBe(true)
    expect(isLastWayIn([{ id: '1', name: 'a', added: '' }], true)).toBe(false)
  })
})

describe('webhooks', () => {
  const attempt = (status: number | null): HookAttempt => ({ id: String(status), event: 'e', at: '', status })
  it('counts failures since the last one that arrived', () => {
    expect(hookHealth({ on: true, attempts: [attempt(500), attempt(null), attempt(200)] })).toEqual({
      state: 'failing',
      failed: 2,
    })
    expect(hookHealth({ on: true, attempts: [attempt(204), attempt(500)] }).state).toBe('fine')
    expect(hookHealth({ on: true, attempts: [] }).state).toBe('new')
    expect(hookHealth({ on: false, attempts: [attempt(500)] }).state).toBe('off')
  })
  it('says where to look', () => {
    expect(explainStatus(null)).toContain('Nothing answered')
    expect(explainStatus(401)).toContain('refused')
    expect(explainStatus(503)).toContain('Your server broke')
  })
})

describe('audit log', () => {
  const entry = (id: string, at: string): AuditEntry => ({
    id,
    at,
    who: { name: '=Eve' },
    action: 'x',
    did: 'did it',
  })
  it('groups by the day of the reader', () => {
    const list = [entry('1', '2026-04-14T00:30:00Z'), entry('2', '2026-04-13T23:30:00Z')]
    expect(groupByDay(list, 'UTC').map((d) => d.day)).toEqual(['2026-04-14', '2026-04-13'])
    expect(groupByDay(list, 'Europe/Copenhagen').map((d) => d.entries.length)).toEqual([2])
  })
  it('keeps formulas harmless in the export', () => {
    expect(auditCsv([entry('1', '2026-04-14T00:30:00Z')])).toContain("'=Eve")
  })
})

describe('invitations, sharing, leaving and exports', () => {
  const now = Date.parse('2026-09-08T00:00:00Z')
  const invite: Invitation = {
    place: 'P',
    from: 'F',
    email: 'Wren@example.com',
    role: 'r',
    expires: '2026-09-14T00:00:00Z',
  }
  it('knows which invitation page to show', () => {
    expect(inviteState(invite, 'wren@example.com', now)).toBe('ready')
    expect(inviteState(invite, 'other@example.com', now)).toBe('wrong-account')
    expect(inviteState(invite, undefined, now)).toBe('signed-out')
    expect(inviteState({ ...invite, expires: '2026-09-01T00:00:00Z' }, undefined, now)).toBe('expired')
    expect(inviteState({ ...invite, state: 'used' }, 'other@example.com', now)).toBe('used')
  })
  it('sorts addresses and says who can open it', () => {
    const people = [{ id: '1', email: 'me@x.co', role: 'owner' }]
    expect(sortAddresses('me@x.co, New@x.co new@x.co;oops', people)).toEqual({
      fresh: ['new@x.co'],
      known: ['me@x.co'],
      wrong: ['oops'],
    })
    const roles = [{ value: 'v', label: 'Can view' }]
    expect(shareSummary(people, { on: true, role: 'v', days: 7 }, roles)).toBe(
      'Anyone with the link can view for 7 days.',
    )
    expect(shareSummary(people, { on: false, role: 'v', days: 7 }, roles)).toBe('Off. Only you can open it.')
  })
  it('works out the last day and compares the typed account', () => {
    expect(deletionDay('2026-06-02', 30)).toBe('2026-07-02')
    expect(sameAccount(' Elif@Example.com', 'elif@example.com')).toBe(true)
    expect(sameAccount('', 'elif@example.com')).toBe(false)
  })
  it('guesses the size and sends large files by email', () => {
    const columns = [{ key: 'a', label: 'A', width: 9 }]
    expect(exportPlan(99, columns)).toEqual({ bytes: 1000, later: false })
    expect(exportPlan(60_000, columns, { weight: 2 }).later).toBe(true)
  })
})
