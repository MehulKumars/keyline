import './setup'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { FilterBuilder, type FilterRule, passes } from '@/components/blocks/filter-builder'
import { Picker } from '@/components/ui/picker'

const items = ['Todo', 'Doing', 'Done'].map((label) => ({ value: label.toLowerCase(), label }))

function Labels({ made }: { made: (label: string) => void }) {
  const [on, setOn] = useState(['todo'])
  return (
    <>
      <Picker
        multiple
        open
        items={items}
        value={on}
        mixed={['done']}
        onValueChange={setOn}
        onCreate={made}
        placeholder="Labels"
      />
      <output>{on.join(' ')}</output>
    </>
  )
}

function Page() {
  const [rules, setRules] = useState<FilterRule[]>([])
  return (
    <>
      <FilterBuilder
        fields={[{ id: 'state', label: 'State', options: [{ value: 'lent', label: 'Lent out' }] }]}
        value={rules}
        onValueChange={setRules}
      />
      <output>{JSON.stringify(rules)}</output>
    </>
  )
}

describe('picker', () => {
  it('chooses by typing and closes', async () => {
    const user = userEvent.setup()
    const chose = vi.fn()
    render(
      <Picker
        items={items}
        value="todo"
        onValueChange={chose}
        placeholder="Change status"
        trigger={<button type="button">Todo</button>}
      />,
    )
    // Named by its text, which a combobox would not be.
    await user.click(screen.getByRole('button', { name: 'Todo' }))
    await user.type(await screen.findByRole('combobox', { name: 'Change status' }), 'doi{Enter}')
    expect(chose).toHaveBeenCalledWith('doing')
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
  })
  it('takes the first row with Enter right after opening, and never changes a choice that way', async () => {
    const user = userEvent.setup()
    const chose = vi.fn()
    const view = render(<Picker open items={items} value={null} onValueChange={chose} placeholder="Status" />)
    await screen.findByRole('combobox', { name: 'Status' })
    await user.keyboard('{Enter}')
    expect(chose).toHaveBeenLastCalledWith('todo')
    view.unmount()
    chose.mockClear()
    render(<Picker open items={items} value="doing" onValueChange={chose} placeholder="Status" />)
    await screen.findByRole('combobox', { name: 'Status' })
    await user.keyboard('{Enter}')
    expect(chose).not.toHaveBeenCalledWith('todo')
  })
  it('takes a number while nothing is typed', async () => {
    const user = userEvent.setup()
    const chose = vi.fn()
    render(<Picker numbered open items={items} value={null} onValueChange={chose} placeholder="Status" />)
    await user.type(await screen.findByRole('combobox', { name: 'Status' }), '3')
    expect(chose).toHaveBeenCalledWith('done')
  })
  it('keeps several, says which are mixed, and makes a new one', async () => {
    const user = userEvent.setup()
    const made = vi.fn()
    render(<Labels made={made} />)
    await user.click(await screen.findByRole('option', { name: /Doing/ }))
    expect(screen.getByText('todo doing')).toBeTruthy()
    expect(screen.getByRole('option', { name: /Done, on for some/ })).toBeTruthy()
    await user.type(screen.getByRole('combobox', { name: 'Labels' }), 'Crash')
    await user.click(await screen.findByRole('option', { name: /Create .Crash./ }))
    expect(made).toHaveBeenCalledWith('Crash')
  })
})

describe('filter builder', () => {
  it('turns a rule round and reads lists, single values and nothing', () => {
    const labels: FilterRule[] = [{ field: 'label', values: ['bug'] }]
    expect(passes(labels, () => ['ui', 'bug'])).toBe(true)
    expect(passes(labels, () => [])).toBe(false)
    expect(passes([{ field: 'label', not: true, values: ['bug'] }], () => [])).toBe(true)
    expect(passes([{ field: 'who', values: [''] }], () => null)).toBe(true)
    expect(passes([{ field: 'label', values: [''] }], () => [])).toBe(true)
  })
  it('adds a condition in two steps', async () => {
    const user = userEvent.setup()
    render(<Page />)
    await user.click(screen.getByRole('button', { name: 'Add a filter' }))
    await user.click(await screen.findByRole('option', { name: 'State' }))
    await user.click(await screen.findByRole('option', { name: 'Lent out' }))
    expect(screen.getByText('[{"field":"state","values":["lent"]}]')).toBeTruthy()
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', { name: /State is\. Leave out/ }))
    expect(screen.getByText(/"not":true/)).toBeTruthy()
  })
})
