import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ActivityFeed } from '@/components/blocks/activity-feed'
import { NewPassword } from '@/components/blocks/reset-password'
import { SignUp } from '@/components/blocks/sign-up'
import { BookingPage } from '@/components/pages/booking-page'
import { ContactPage } from '@/components/pages/contact-page'
import { WaitlistPage } from '@/components/pages/waitlist-page'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

const lost = async () => {
  throw new Error('offline')
}

describe('a form whose handler is missing', () => {
  it('never says that the message arrived', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const user = userEvent.setup()
    render(<ContactPage about="broken" />)
    await user.type(screen.getByRole('textbox', { name: 'Your email' }), 'ana@studio.org')
    await user.type(screen.getByRole('textbox', { name: 'Which studio?' }), 'North')
    await user.type(screen.getByRole('textbox', { name: 'What did you do, and what happened?' }), 'It froze')
    await user.click(screen.getByRole('button', { name: 'Report the problem' }))
    expect(await screen.findByText(/ContactPage got no onSend/)).toBeTruthy()
    expect(screen.queryByText('Your message is with us')).toBeNull()
  })

  it('never says that the place is held', async () => {
    const user = userEvent.setup()
    render(<WaitlistPage />)
    await user.type(screen.getByRole('textbox'), 'ana@studio.org')
    await user.click(screen.getByRole('button', { name: 'Hold my place' }))
    expect(await screen.findByText(/WaitlistPage got no onJoin/)).toBeTruthy()
    expect(screen.queryByText('Your place is held')).toBeNull()
  })

  it('never says that a time is booked', async () => {
    const user = userEvent.setup()
    render(<BookingPage />)
    await user.click(screen.getAllByRole('radio')[0] as HTMLElement)
    await user.click(screen.getByRole('button', { name: 'Book this time' }))
    expect(await screen.findByText(/BookingPage got no onBook/)).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Booked' })).toBeNull()
  })
})

describe('what was typed', () => {
  it('is still there after looking at another topic', async () => {
    const user = userEvent.setup()
    render(<ContactPage about="bill" />)
    await user.type(screen.getByRole('textbox', { name: 'What should it say instead?' }), 'Less')
    await user.click(screen.getByText('Something does not work'))
    await user.click(screen.getByText('A bill looks wrong'))
    expect(screen.getByRole('textbox', { name: 'What should it say instead?' })).toHaveProperty(
      'value',
      'Less',
    )
  })

  it('stays in the box when a comment cannot be saved', async () => {
    const user = userEvent.setup()
    render(<ActivityFeed events={[]} onComment={lost} />)
    await user.type(screen.getByRole('textbox'), 'Looks good')
    await user.click(screen.getByRole('button', { name: 'Comment' }))
    expect((await screen.findByRole('alert')).textContent).toContain('Not sent')
    expect(screen.getByRole('textbox')).toHaveProperty('value', 'Looks good')
  })

  it('reaches onSubmit from the extra fields of a sign-up', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn(async () => undefined)
    render(
      <SignUp onSubmit={onSubmit}>
        <Field name="nick">
          <FieldLabel>Nickname</FieldLabel>
          <Input />
        </Field>
      </SignUp>,
    )
    await user.type(screen.getByRole('textbox', { name: 'Email' }), 'ana@studio.org')
    await user.type(screen.getByRole('textbox', { name: 'Nickname' }), 'Ana')
    await user.type(screen.getByLabelText('Password'), 'three wet teapots')
    await user.click(screen.getByRole('button', { name: 'Create account' }))
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ nick: 'Ana', email: 'ana@studio.org' }))
  })
})

describe('trying again', () => {
  it('sends the same password a second time after the server refused', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn(async () => 'Not saved. Try again in a minute.')
    render(<NewPassword email="ana@studio.org" onSave={onSave} />)
    await user.type(screen.getByLabelText('New password'), 'three wet teapots')
    const save = screen.getByRole('button', { name: 'Save new password' })
    await user.click(save)
    await screen.findByText('Not saved. Try again in a minute.')
    await user.click(save)
    expect(onSave).toHaveBeenCalledTimes(2)
  })

  it('gives the provider button back when the window was closed', async () => {
    const user = userEvent.setup()
    render(
      <SignUp
        providers={[{ id: 'g', label: 'Google' }]}
        onProvider={lost}
        onSubmit={async () => undefined}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Google' }))
    expect(await screen.findByRole('alert')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Google' }).getAttribute('aria-busy')).toBeNull()
  })
})
