import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { DialogueBox } from '@/components/blocks/dialogue-box'
import { GameMenu } from '@/components/blocks/game-menu'
import { LessonLayout } from '@/components/blocks/lesson-layout'
import { ChatPage } from '@/components/pages/chat-page'
import { MonitorPage } from '@/components/pages/monitor-page'
import { PhoneApp } from '@/components/pages/phone-app'

it('fills the screen with the whole document, so the sheet of a tank is on it', async () => {
  const user = userEvent.setup()
  const fill = vi.fn()
  document.documentElement.requestFullscreen = fill
  render(<MonitorPage />)
  await user.click(screen.getByRole('button', { name: 'Fill the screen' }))
  expect(fill).toHaveBeenCalledOnce()
})

it('keeps the cursor in the box after the first question', async () => {
  const user = userEvent.setup()
  render(<ChatPage state="empty" />)
  const box = screen.getByRole('textbox', { name: 'Message' })
  await user.type(box, 'When is the roof repaired?{Enter}')
  expect(screen.getByRole('textbox', { name: 'Message' })).toBe(box)
  expect(document.activeElement).toBe(box)
})

it('chooses the marked answer with Enter', async () => {
  const user = userEvent.setup()
  const onChoice = vi.fn()
  render(
    <DialogueBox
      speed={0}
      onChoice={onChoice}
      lines={[{ id: 'a', text: 'Well?', choices: [{ label: 'Yes', to: 'end' }] }]}
    />,
  )
  screen.getByRole('region', { name: 'Talk' }).focus()
  await user.keyboard('{Enter}')
  expect(onChoice).toHaveBeenCalledWith('a', 'end')
})

it('turns the music off with a press on the last lit block', async () => {
  const user = userEvent.setup()
  const onChange = vi.fn()
  render(
    <GameMenu
      title="Paused"
      label="Menu"
      items={[{ kind: 'range', label: 'Music', value: 1, max: 3, onChange }]}
    />,
  )
  const block = screen.getByRole('slider', { name: 'Music' }).querySelector('span > span')
  await user.click(block as HTMLElement)
  expect(onChange).toHaveBeenCalledWith(0)
})

it('has the exercise of a lesson only once in the page', () => {
  render(
    <LessonLayout course={{ title: 'Knots', href: '#' }} outline={[]} title="Bowline" aside={<p>Tie one</p>}>
      Text
    </LessonLayout>,
  )
  expect(screen.getAllByText('Tie one')).toHaveLength(1)
})

it('remembers what someone cannot eat after a look at the shopping', async () => {
  const user = userEvent.setup()
  render(<PhoneApp />)
  await user.click(screen.getByRole('button', { name: 'You' }))
  await user.click(screen.getByRole('switch', { name: 'No nuts' }))
  await user.click(screen.getByRole('button', { name: /Shopping/ }))
  await user.click(screen.getByRole('button', { name: 'You' }))
  expect(screen.getByRole('switch', { name: 'No nuts' }).getAttribute('aria-checked')).toBe('true')
})
