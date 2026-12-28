import { fireEvent, render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Button } from '@/components/ui/button'
import { Carousel } from '@/components/ui/carousel'
import { Combobox } from '@/components/ui/combobox'
import { DatePicker, parseDate } from '@/components/ui/date-picker'
import { Field, FieldLabel } from '@/components/ui/field'
import { FileDrop } from '@/components/ui/file-drop'
import { Form } from '@/components/ui/form'
import { LoopVideo } from '@/components/ui/loop-video'
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { Slider } from '@/components/ui/slider'
import { Textarea } from '@/components/ui/textarea'
import { money } from '@/lib/money'

/* jsdom has no layout, so it lacks these. Everything counts as on screen. */
class Observer {
  constructor(private seen: (entries: { isIntersecting: boolean }[]) => void) {}
  observe() {
    this.seen([{ isIntersecting: true }])
  }
  unobserve() {}
  disconnect() {}
}
beforeEach(() => {
  vi.stubGlobal('ResizeObserver', Observer)
  vi.stubGlobal('IntersectionObserver', Observer)
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
})

describe('date picker', () => {
  it('reads a two digit birth year as the last century', () => {
    expect(parseDate('12/03/85')).toEqual(new Date(1985, 2, 12))
    expect(parseDate('12/03/27')).toEqual(new Date(2027, 2, 12))
  })

  it.each([
    'en-IN',
    'en-US',
    'fr',
    'de',
    'es',
    'pt-BR',
    'it',
    'nl',
    'pl',
    'sv',
    'ru',
    'hi',
    'ja',
    'ko',
    'zh',
    'vi',
  ])('reads back every month as it writes it in %s', (locale) => {
    const format = new Intl.DateTimeFormat(locale, { dateStyle: 'medium' })
    for (let month = 0; month < 12; month++) {
      const date = new Date(2027, month, 12)
      expect(parseDate(format.format(date), locale), format.format(date)).toEqual(date)
    }
  })

  it('does not guess between two months that start the same', () => {
    expect(parseDate('12 jui 2027', 'fr')).toBeNull()
  })

  it('keeps a form from sending a date it has refused', () => {
    const send = vi.fn()
    render(
      <Form onFormSubmit={send}>
        <Field name="day">
          <FieldLabel>Day</FieldLabel>
          <DatePicker />
        </Field>
        <button type="submit">Send</button>
      </Form>,
    )
    const box = screen.getByRole('textbox')
    const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    fireEvent.change(box, { target: { value: '31 Feb 2027' } })
    fireEvent.blur(box)
    submit()
    expect(send).not.toHaveBeenCalled()
    fireEvent.change(box, { target: { value: '28 Feb 2027' } })
    fireEvent.blur(box)
    submit()
    expect(send).toHaveBeenCalledOnce()
  })
})

it('does not promise a form field that would always be empty', () => {
  const { container } = render(<FileDrop {...{ name: 'receipts' }} onFiles={() => {}} />)
  expect(container.querySelector('input')?.hasAttribute('name')).toBe(false)
})

it('goes back from the end of a carousel that shows two slides at once', () => {
  render(
    <Carousel label="Walks">
      <p>One</p>
      <p>Two</p>
      <p>Three</p>
      <p>Four</p>
    </Carousel>,
  )
  const list = screen.getByRole('list')
  const set = (el: Element, values: Record<string, number>) => {
    for (const [key, value] of Object.entries(values))
      Object.defineProperty(el, key, { value, configurable: true })
  }
  ;[...list.children].forEach((slide, i) => {
    set(slide, { offsetLeft: i * 321, offsetWidth: 309 })
  })
  // The last place it can scroll to is before the third slide.
  set(list, { clientWidth: 672, scrollWidth: 1272, scrollLeft: 600 })
  const move = vi.fn()
  list.scrollTo = move as never
  fireEvent.scroll(list)
  fireEvent.click(screen.getByRole('button', { name: 'Previous' }))
  expect(move.mock.lastCall?.[0].left).toBe(321)
  move.mockClear()
  fireEvent.keyDown(list, { key: 'ArrowLeft' })
  expect(move.mock.lastCall?.[0].left).toBe(321)
})

it('knows the chosen option when the list is made anew on every render', () => {
  const fruit = () => [
    { value: 'fig', label: 'Fig' },
    { value: 'guava', label: 'Guava' },
  ]
  render(<Combobox aria-label="Fruit" items={fruit()} defaultValue={fruit()[1]} />)
  fireEvent.keyDown(screen.getByRole('combobox'), { key: 'ArrowDown' })
  expect(screen.getByRole('option', { name: 'Guava' }).getAttribute('aria-selected')).toBe('true')
  expect(screen.getByRole('option', { name: 'Fig' }).getAttribute('aria-selected')).toBe('false')
})

it('plays a clip and follows it when the caller passes a ref and onPlay', () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue()
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {})
  const ref = createRef<HTMLVideoElement>()
  const onPlay = vi.fn()
  render(<LoopVideo ref={ref} onPlay={onPlay} src="tide.mp4" label="The tide coming in" />)
  expect(ref.current?.tagName).toBe('VIDEO')
  expect(play).toHaveBeenCalled()
  fireEvent.play(ref.current as HTMLVideoElement)
  expect(onPlay).toHaveBeenCalledOnce()
  expect(screen.getByRole('button', { name: 'Stop the clip' })).toBeTruthy()
})

it('keeps the name of a button while it is loading', () => {
  render(
    <>
      <style>{'.invisible{visibility:hidden}'}</style>
      <Button loading>Save</Button>
    </>,
  )
  expect(screen.getByRole('button', { name: 'Save' })).toBeTruthy()
})

it('gives a form the words of a textarea that has its own name', () => {
  const send = vi.fn()
  render(
    <Form onFormSubmit={send}>
      <Field>
        <FieldLabel>Note</FieldLabel>
        <Textarea name="note" id="note" defaultValue="Two high chairs" />
      </Field>
      <button type="submit">Send</button>
    </Form>,
  )
  expect(screen.getByText('Note').getAttribute('for')).toBe('note')
  fireEvent.click(screen.getByRole('button', { name: 'Send' }))
  expect(send.mock.lastCall?.[0]).toEqual({ note: 'Two high chairs' })
})

it('names a slider after the label of its field', () => {
  render(
    <Field>
      <FieldLabel>Volume</FieldLabel>
      <Slider defaultValue={40} />
    </Field>,
  )
  // Without layout the thumb counts as hidden, so the link to the label is checked and not the name.
  const slider = screen.getByRole('slider', { hidden: true })
  expect(slider.hasAttribute('aria-label')).toBe(false)
  expect(document.getElementById(slider.getAttribute('aria-labelledby') ?? '')?.textContent).toBe('Volume')
})

it('opens the sidebar and says so, also when the trigger has its own onClick', () => {
  const press = vi.fn()
  render(
    <SidebarProvider storageKey="component-fixes">
      <SidebarTrigger onClick={press} />
    </SidebarProvider>,
  )
  const trigger = screen.getByRole('button', { name: 'Toggle sidebar' })
  expect(trigger.getAttribute('aria-expanded')).toBe('true')
  fireEvent.click(trigger)
  expect(press).toHaveBeenCalledOnce()
  expect(trigger.getAttribute('aria-expanded')).toBe('false')
})

it('writes money with the decimals its currency has', () => {
  expect(money(480)).toBe('₹480')
  expect(money(4.5, 'GBP', 'en-GB')).toBe('£4.50')
  expect(money(1.255, 'KWD', 'en')).toContain('1.255')
})
