import './setup'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { DatePicker } from '@/components/ui/date-picker'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { NumberField } from '@/components/ui/number-field'
import { OTPField } from '@/components/ui/otp-field'
import { PasswordField } from '@/components/ui/password-field'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

const fruit = [
  { value: 'mango', label: 'Mango' },
  { value: 'guava', label: 'Guava' },
  { value: 'fig', label: 'Fig' },
]

describe('button', () => {
  it('ignores clicks while loading but keeps focus and says it is busy', async () => {
    const user = userEvent.setup()
    const click = vi.fn()
    render(
      <Button loading onClick={click}>
        Save
      </Button>,
    )
    await user.tab()
    const button = screen.getByRole('button', { name: /Save/ })
    expect(document.activeElement).toBe(button)
    await user.click(button)
    await user.keyboard('{Enter}')
    expect(click).not.toHaveBeenCalled()
    expect(button.getAttribute('aria-busy')).toBe('true')
  })
  it('cannot be clicked or reached when disabled', async () => {
    const user = userEvent.setup()
    const click = vi.fn()
    render(
      <Button disabled onClick={click}>
        Save
      </Button>,
    )
    await user.tab()
    await user.click(screen.getByRole('button'))
    expect(click).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(document.body)
  })
})

describe('form and field errors', () => {
  it.each([
    ['input', <Input key="i" required />],
    ['password', <PasswordField key="p" required />],
    ['date picker', <DatePicker key="d" required />],
  ])('ties the error to the %s and focuses the first one', async (_, control) => {
    const user = userEvent.setup()
    render(
      <Form>
        <Field name="first">
          <FieldLabel>First</FieldLabel>
          {control}
          <FieldError match="valueMissing">Fill this in.</FieldError>
        </Field>
        <Field name="second">
          <FieldLabel>Second</FieldLabel>
          <Input required />
          <FieldError match="valueMissing">And this.</FieldError>
        </Field>
        <Button type="submit">Send</Button>
      </Form>,
    )
    await user.click(screen.getByRole('button', { name: 'Send' }))
    const first = screen.getByLabelText('First', { selector: 'input' })
    await waitFor(() => expect(document.activeElement).toBe(first))
    expect(first.getAttribute('aria-invalid')).toBe('true')
    const described = (first.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent)
      .join(' ')
    expect(described).toContain('Fill this in.')
  })
})

describe('select', () => {
  it('opens, moves and chooses with the keyboard', async () => {
    const user = userEvent.setup()
    const change = vi.fn()
    render(
      <Select items={fruit} onValueChange={change}>
        <SelectTrigger aria-label="Fruit" placeholder="Pick one" />
        <SelectContent>
          {fruit.map((f) => (
            <SelectItem key={f.value} value={f.value}>
              {f.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    )
    await user.tab()
    await user.keyboard('{Enter}')
    await screen.findByRole('option', { name: 'Guava' })
    await user.keyboard('{ArrowDown}{Enter}')
    await waitFor(() => expect(change).toHaveBeenCalled())
    expect(screen.getByRole('combobox', { name: 'Fruit' }).textContent).not.toContain('Pick one')
  })
})

describe('combobox', () => {
  it('filters as you type and takes one choice', async () => {
    const user = userEvent.setup()
    render(<Combobox aria-label="Fruit" items={fruit} />)
    const input = screen.getByRole('combobox', { name: 'Fruit' }) as HTMLInputElement
    await user.type(input, 'gu')
    await screen.findByRole('option', { name: 'Guava' })
    expect(screen.queryByRole('option', { name: 'Mango' })).toBeNull()
    await user.keyboard('{ArrowDown}{Enter}')
    await waitFor(() => expect(input.value).toBe('Guava'))
  })
  it('takes several as chips that can be removed', async () => {
    const user = userEvent.setup()
    const change = vi.fn()
    render(<Combobox multiple aria-label="Fruit" items={fruit} onValueChange={change} />)
    await user.click(screen.getByRole('combobox', { name: 'Fruit' }))
    await user.click(await screen.findByRole('option', { name: 'Mango' }))
    await user.click(screen.getByRole('option', { name: 'Fig' }))
    expect(change).toHaveBeenLastCalledWith([fruit[0], fruit[2]], expect.anything())
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', { name: 'Remove Mango' }))
    expect(change).toHaveBeenLastCalledWith([fruit[2]], expect.anything())
  })
})

describe('number field', () => {
  it('stops at its limits', async () => {
    const user = userEvent.setup()
    render(<NumberField aria-label="Seats" defaultValue={2} min={1} max={3} />)
    const input = screen.getByRole('textbox', { name: 'Seats' }) as HTMLInputElement
    await user.click(input)
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}')
    expect(input.value).toBe('3')
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(input.value).toBe('1')
    await user.clear(input)
    await user.type(input, '99')
    await user.tab()
    expect(input.value).toBe('3')
  })
})

describe('otp field', () => {
  it('fills every box from one paste', async () => {
    const user = userEvent.setup()
    const done = vi.fn()
    render(<OTPField aria-label="Code" onValueComplete={done} />)
    const boxes = screen.getAllByRole('textbox') as HTMLInputElement[]
    await user.click(boxes[0] as HTMLInputElement)
    await user.paste('482913')
    expect(boxes.map((b) => b.value).join('')).toBe('482913')
    expect(done).toHaveBeenCalled()
  })
})

describe('password field', () => {
  it('shows and hides what was typed', async () => {
    const user = userEvent.setup()
    render(<PasswordField aria-label="Password" />)
    const input = screen.getByLabelText('Password', { selector: 'input' }) as HTMLInputElement
    await user.type(input, 'open sesame')
    const toggle = screen.getByRole('button', { name: 'Show password' })
    expect(input.type).toBe('password')
    await user.click(toggle)
    expect(input.type).toBe('text')
    expect(toggle.getAttribute('aria-pressed')).toBe('true')
    await user.click(toggle)
    expect(input.type).toBe('password')
    expect(input.value).toBe('open sesame')
  })
})

describe('date picker', () => {
  it('reads a typed date and explains one it cannot read', async () => {
    const user = userEvent.setup()
    const change = vi.fn()
    render(<DatePicker aria-label="Due" onValueChange={change} />)
    const input = screen.getByRole('textbox', { name: 'Due' })
    await user.type(input, '31/02/2027{Enter}')
    expect(screen.getByRole('alert').textContent).toContain('Type a date like')
    expect(input.getAttribute('aria-invalid')).toBe('true')
    await user.clear(input)
    await user.type(input, '12/03/2027{Enter}')
    expect(change).toHaveBeenLastCalledWith(new Date(2027, 2, 12))
    expect(screen.queryByRole('alert')).toBeNull()
  })
  it('picks from the calendar with the keyboard and closes it', async () => {
    const user = userEvent.setup()
    const change = vi.fn()
    render(<DatePicker aria-label="Due" defaultValue={new Date(2027, 2, 12)} onValueChange={change} />)
    await user.click(screen.getByRole('button', { name: 'Open calendar' }))
    await waitFor(() => expect(document.activeElement?.getAttribute('aria-label')).toContain('12 March'))
    await user.keyboard('{ArrowRight}{ArrowDown}{Enter}')
    expect(change).toHaveBeenLastCalledWith(new Date(2027, 2, 20))
    await waitFor(() => expect(screen.queryByRole('grid')).toBeNull())
  })
})

describe('slider', () => {
  it('steps with arrows and jumps to the ends', async () => {
    const user = userEvent.setup()
    render(<Slider thumbLabels={['Budget']} defaultValue={50} min={0} max={100} step={5} />)
    const thumb = screen.getByLabelText('Budget') as HTMLInputElement
    // No layout here, so the thumb stays unmeasured and hidden from Tab.
    act(() => thumb.focus())
    await user.keyboard('{ArrowRight}')
    expect(thumb.value).toBe('55')
    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(thumb.value).toBe('45')
    await user.keyboard('{End}')
    expect(thumb.value).toBe('100')
    await user.keyboard('{Home}')
    expect(thumb.value).toBe('0')
  })
})

describe('toggle group', () => {
  it('always keeps one segment chosen and moves with arrows', async () => {
    const user = userEvent.setup()
    render(
      <ToggleGroup aria-label="View" defaultValue={['list']}>
        <ToggleGroupItem value="list">List</ToggleGroupItem>
        <ToggleGroupItem value="grid">Grid</ToggleGroupItem>
      </ToggleGroup>,
    )
    const list = screen.getByRole('button', { name: 'List' })
    const grid = screen.getByRole('button', { name: 'Grid' })
    await user.click(list)
    expect(list.getAttribute('aria-pressed')).toBe('true')
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(grid)
    await user.keyboard(' ')
    expect(grid.getAttribute('aria-pressed')).toBe('true')
    expect(list.getAttribute('aria-pressed')).toBe('false')
  })
})
