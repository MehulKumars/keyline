import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Basket, type BasketLine } from '@/components/blocks/basket'
import { Checkout } from '@/components/blocks/checkout'
import { ProductDetail } from '@/components/blocks/product-detail'
import { ProductList } from '@/components/blocks/product-list'
import { SlotPicker } from '@/components/blocks/slot-picker'
import { type WeekEvent, WeekView } from '@/components/blocks/week-view'
import { Toaster } from '@/components/ui/toast'

const lines: BasketLine[] = [
  { id: 'hook', name: 'Coat hook', price: 480, quantity: 2 },
  { id: 'twine', name: 'Twine', price: 180, quantity: 1 },
  { id: 'pegs', name: 'Pegs', price: 220, quantity: 1 },
]

describe('basket', () => {
  function Shop() {
    const [now, setNow] = useState(lines)
    return (
      <>
        <Basket
          lines={now}
          onLinesChange={setNow}
          delivery={60}
          action={<button type="button">Pay</button>}
        />
        <Toaster />
      </>
    )
  }

  it('puts a removed line back where it was', async () => {
    const user = userEvent.setup()
    render(<Shop />)
    expect(screen.getByText('₹1,420')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Remove Twine' }))
    expect(screen.queryByText('Twine')).toBeNull()
    expect(screen.getByText('₹1,240')).toBeTruthy()
    expect(document.activeElement?.getAttribute('data-slot')).toBe('basket')
    await user.click(await screen.findByRole('button', { name: 'Undo' }))
    const names = within(screen.getByRole('region', { name: 'Basket' }))
      .getAllByRole('listitem')
      .map((li) => li.querySelector('p')?.textContent)
    expect(names).toEqual(['Coat hook', 'Twine', 'Pegs'])
  })

  it('says what goes here when it is empty', () => {
    render(<Basket lines={[]} onLinesChange={() => {}} action={null} />)
    expect(screen.getByText('Your basket is empty')).toBeTruthy()
  })
})

describe('product detail', () => {
  const props = {
    name: 'Coat hook',
    line: 'Two arms.',
    price: 480,
    pictures: [{ id: 'front', label: 'Front', media: <span /> }],
    delivery: 'Leaves today.',
    options: [
      {
        id: 'finish',
        label: 'Finish',
        values: [
          { value: 'zinc', label: 'Zinc', soldOut: 'Back on 12 January' },
          { value: 'raw', label: 'Raw iron' },
          { value: 'painted', label: 'Painted', extra: 40 },
        ],
      },
    ],
  }

  it('starts with one that can be bought, adds the extra and confirms', async () => {
    const user = userEvent.setup()
    const onAdd = vi.fn()
    render(<ProductDetail {...props} onAdd={onAdd} />)
    expect(screen.getByRole('radio', { name: 'Raw iron' }).getAttribute('aria-checked')).toBe('true')
    await user.click(screen.getByRole('radio', { name: 'Painted' }))
    expect(screen.getByText('₹520')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Add to basket' }))
    expect(onAdd).toHaveBeenCalledWith({ finish: 'painted' }, 1)
    expect(await screen.findByText('Added to your basket.')).toBeTruthy()
  })

  it('lets people look at a sold out one and says when it is back', async () => {
    const user = userEvent.setup()
    render(<ProductDetail {...props} onAdd={() => {}} />)
    await user.click(screen.getByRole('radio', { name: 'Zinc, sold out' }))
    expect(screen.getByRole('button', { name: 'Sold out' }).hasAttribute('disabled')).toBe(true)
    expect(screen.getByText('Back on 12 January.')).toBeTruthy()
  })

  it('says so when adding failed', async () => {
    const user = userEvent.setup()
    render(<ProductDetail {...props} onAdd={() => Promise.reject(new Error('offline'))} />)
    await user.click(screen.getByRole('button', { name: 'Add to basket' }))
    expect(await screen.findByText(/did not reach your basket/)).toBeTruthy()
  })
})

describe('product list', () => {
  it('offers a way back when nothing matches', async () => {
    const user = userEvent.setup()
    render(
      <ProductList
        nouns={['hook', 'hooks']}
        products={[{ id: 'a', name: 'Coat hook', href: '#a', price: 480, media: <span /> }]}
      />,
    )
    expect(screen.getByText('1 hook')).toBeTruthy()
    await user.type(screen.getByRole('searchbox'), 'ladder')
    expect(screen.getByText('Nothing here matches')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Show all hooks' }))
    expect(screen.getByRole('link', { name: 'Coat hook' })).toBeTruthy()
  })
})

describe('checkout', () => {
  const shop = (onOrder: () => Promise<unknown>) => (
    <Checkout
      lines={lines}
      deliveries={[
        { value: 'post', label: 'By post', when: 'Wednesday', price: 60 },
        { value: 'collect', label: 'Collect it', when: 'In an hour', price: 0, noAddress: true },
      ]}
      payment={<p>Card fields</p>}
      onOrder={onOrder}
    />
  )

  it('names what is missing and sends nothing', async () => {
    const user = userEvent.setup()
    const onOrder = vi.fn(async () => {})
    render(shop(onOrder))
    await user.click(screen.getByRole('button', { name: 'Pay ₹1,420' }))
    expect(await screen.findByText('Enter an email so we can send the receipt.')).toBeTruthy()
    expect(screen.getByText('Enter the city.')).toBeTruthy()
    expect(onOrder).not.toHaveBeenCalled()
  })

  it('asks for no address when collecting, and shows why an order failed', async () => {
    const user = userEvent.setup()
    const onOrder = vi.fn(() => Promise.reject(new Error('Nothing was charged. Use another card.')))
    render(shop(onOrder))
    await user.click(screen.getByText('Collect it', { selector: '.font-medium' }))
    expect(screen.queryByRole('textbox', { name: 'City' })).toBeNull()
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'mira@example.com')
    await user.type(screen.getByRole('textbox', { name: 'Full name' }), 'Mira Sen')
    await user.click(screen.getByRole('button', { name: 'Pay ₹1,360' }))
    expect(onOrder).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'mira@example.com', name: 'Mira Sen', delivery: 'collect' }),
    )
    expect((await screen.findByRole('alert')).textContent).toContain('Use another card.')
  })
})

describe('slot picker', () => {
  it('sorts times by the clock of the place, not of the device', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(
      <SlotPicker
        // Still 10 January in most of the world, already the 11th in Kyoto.
        slots={[{ start: '2027-01-10T23:30:00Z' }, { start: '2027-01-11T09:00:00Z' }]}
        value={null}
        onValueChange={onValueChange}
        timeZone="Asia/Tokyo"
        place="Kyoto"
      />,
    )
    expect(screen.getByRole('heading', { name: 'Monday, 11 January' })).toBeTruthy()
    expect(screen.getByText(/Times in Kyoto \(GMT\+9\)/)).toBeTruthy()
    const times = screen.getAllByRole('radio')
    expect(times).toHaveLength(2)
    expect(times[0]?.textContent).toMatch(/^8:30 am/)
    await user.click(times[1] as HTMLElement)
    expect(onValueChange).toHaveBeenCalledWith('2027-01-11T09:00:00Z')
  })

  it('says so when nothing is free', () => {
    render(<SlotPicker slots={[]} onValueChange={() => {}} timeZone="Asia/Kolkata" place="Pune" />)
    expect(screen.getByRole('heading', { name: 'Nothing free' })).toBeTruthy()
  })
})

describe('week view', () => {
  const at = (day: number, hour: number) => new Date(2027, 0, day, hour)
  const events: WeekEvent[] = [
    { id: 'a', title: 'Mixing', start: at(4, 9), end: at(4, 11) },
    { id: 'b', title: 'Printing', start: at(4, 10), end: at(4, 12) },
    { id: 'c', title: 'Repair', start: at(6, 10), end: at(6, 11) },
    { id: 'd', title: 'Night shift', start: at(6, 21), end: at(7, 0) },
  ]
  const grid = (id: string) => document.querySelector<HTMLElement>(`[data-event="${id}"]`)

  it('moves with the arrow keys and skips empty days', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    render(
      <WeekView week={at(5, 0)} onWeekChange={() => {}} events={events} now={at(5, 10)} onOpen={onOpen} />,
    )
    grid('a')?.focus()
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(grid('b'))
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(grid('c'))
    await user.keyboard('{Enter}')
    expect(onOpen).toHaveBeenCalledWith(events[2])
    await user.keyboard('{ArrowLeft}')
    expect(document.activeElement).toBe(grid('b'))
  })

  it('puts overlapping events side by side and makes room for late ones', () => {
    render(<WeekView week={at(5, 0)} onWeekChange={() => {}} events={events} now={at(5, 10)} />)
    expect(grid('a')?.parentElement?.style.width).toBe('50%')
    expect(grid('b')?.parentElement?.style.left).toBe('50%')
    expect(grid('c')?.parentElement?.style.width).toBe('100%')
    expect(grid('d')?.parentElement?.style.height).toBe('9.75rem')
  })
})
