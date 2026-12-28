import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { invoiceTotals } from '@/components/blocks/invoice'
import { ContactPage } from '@/components/pages/contact-page'
import { HelpPage } from '@/components/pages/help-page'
import { StatusPage } from '@/components/pages/status-page'
import { WaitlistPage } from '@/components/pages/waitlist-page'

describe('invoice', () => {
  it('adds tax once per rate, in whole cents', () => {
    expect(
      invoiceTotals([
        { quantity: 1, price: 180, tax: 21 },
        { quantity: 2, price: 46.5, tax: 21 },
        { quantity: 3, price: 11.9, tax: 6 },
      ]),
    ).toEqual({
      net: 308.7,
      taxes: [
        { rate: 21, base: 273, amount: 57.33 },
        { rate: 6, base: 35.7, amount: 2.14 },
      ],
      total: 368.17,
    })
  })
})

describe('contact page', () => {
  it('shows the form only for needs that have one', async () => {
    const user = userEvent.setup()
    render(<ContactPage />)
    expect(screen.queryByRole('textbox')).toBeNull()
    await user.click(screen.getByText('A kiln is on and something is wrong'))
    expect(screen.queryByRole('textbox')).toBeNull()
    expect(screen.getByRole('link', { name: /\+32/ })).toBeTruthy()
    await user.click(screen.getByText('A bill looks wrong'))
    expect(screen.getByRole('textbox', { name: 'Invoice number' })).toBeTruthy()
  })

  it('names each empty field, then sends', async () => {
    const user = userEvent.setup()
    const onSend = vi.fn(async () => {})
    render(<ContactPage about="bill" onSend={onSend} />)
    await user.click(screen.getByRole('button', { name: 'Send to billing' }))
    expect(await screen.findByText('Enter an address we can answer.')).toBeTruthy()
    expect(screen.getByText('Write a sentence or two.')).toBeTruthy()
    expect(onSend).not.toHaveBeenCalled()
    await user.type(screen.getByRole('textbox', { name: 'Your email' }), 'ana@studio.org')
    await user.type(screen.getByRole('textbox', { name: 'Invoice number' }), 'KQ 1')
    await user.type(screen.getByRole('textbox', { name: 'What should it say instead?' }), 'Less')
    await user.click(screen.getByRole('button', { name: 'Send to billing' }))
    expect(await screen.findByText('Your message is with us')).toBeTruthy()
    expect(onSend).toHaveBeenCalledWith(
      'bill',
      expect.objectContaining({ email: 'ana@studio.org', detail: 'KQ 1', message: 'Less' }),
    )
  })

  it('keeps the text when sending fails', async () => {
    const user = userEvent.setup()
    render(<ContactPage about="broken" onSend={() => Promise.reject(new Error('no'))} />)
    await user.type(screen.getByRole('textbox', { name: 'Your email' }), 'ana@studio.org')
    await user.type(screen.getByRole('textbox', { name: 'Which studio?' }), 'Ours')
    await user.type(screen.getByRole('textbox', { name: /What did you do/ }), 'It broke')
    await user.click(screen.getByRole('button', { name: 'Report the problem' }))
    expect(await screen.findByText(/did not arrive/)).toBeTruthy()
    expect(screen.getByDisplayValue('It broke')).toBeTruthy()
  })
})

it('the status page sums up its services in one sentence', () => {
  const service = (name: string, state: 'working' | 'slow' | 'down') => ({ name, does: '', state })
  const { rerender } = render(<StatusPage />)
  const heading = () => screen.getByRole('heading', { level: 1 }).textContent
  expect(heading()).toBe('Everything is working')
  rerender(<StatusPage services={[service('Booking', 'down'), service('Billing', 'working')]} />)
  expect(heading()).toBe('Booking not working. The rest is fine')
  rerender(<StatusPage services={[service('Booking', 'down'), service('Billing', 'down')]} />)
  expect(heading()).toBe('Nothing is working right now')
  rerender(<StatusPage services={[service('Booking', 'slow'), service('Billing', 'slow')]} />)
  expect(heading()).toBe('Booking and Billing running slow')
})

it('the waitlist confirms with the address', async () => {
  const user = userEvent.setup()
  render(<WaitlistPage onJoin={async () => {}} />)
  await user.click(screen.getByRole('button', { name: 'Hold my place' }))
  expect(await screen.findByText('Enter an address to hold the place for.')).toBeTruthy()
  await user.type(screen.getByRole('textbox'), 'ana@studio.org{Enter}')
  expect(await screen.findByText('Your place is held')).toBeTruthy()
})

it('help finds pages by words that are not in the title', async () => {
  const user = userEvent.setup()
  render(<HelpPage />)
  await user.type(screen.getByRole('searchbox'), 'csv')
  expect(screen.getByRole('link', { name: /Export the firing log/ })).toBeTruthy()
  await user.type(screen.getByRole('searchbox'), 'zzz')
  expect(screen.getByRole('link', { name: 'write to us' })).toBeTruthy()
})
