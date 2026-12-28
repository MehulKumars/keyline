import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DialogueBox } from '@/components/blocks/dialogue-box'
import { Exercise } from '@/components/blocks/exercise'
import { GameMenu } from '@/components/blocks/game-menu'
import { MissingPage } from '@/components/blocks/missing-page'

vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }))

describe('exercise', () => {
  it('gives the reason for a wrong answer, and offers the answer after two tries', async () => {
    const done = vi.fn()
    render(
      <Exercise
        onDone={done}
        question={{
          id: 'q',
          kind: 'choice',
          question: 'Two and two?',
          options: [
            { id: 'a', label: 'Three', why: 'One short' },
            { id: 'b', label: 'Five', why: 'One over' },
            { id: 'c', label: 'Four' },
          ],
          answer: 'c',
          explanation: 'Count your fingers',
        }}
      />,
    )
    const check = () => screen.getByRole('button', { name: 'Check answer' })
    await userEvent.click(screen.getByText('Three'))
    await userEvent.click(check())
    expect(screen.getByText('One short')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Show the answer' })).toBeNull()
    await userEvent.click(screen.getByText('Five'))
    await userEvent.click(check())
    await userEvent.click(screen.getByRole('button', { name: 'Show the answer' }))
    expect(screen.getByText('Count your fingers')).toBeTruthy()
    expect(done).toHaveBeenCalledExactlyOnceWith('shown')
  })
})

describe('not found', () => {
  const pages = [
    { label: 'Opening hours', href: '/hours' },
    { label: 'Ingredients', href: '/ingredients' },
  ]
  it('offers the page that was probably meant', () => {
    render(<MissingPage path="/ingredents" pages={pages} />)
    expect(screen.getByText('Did you mean')).toBeTruthy()
    expect(screen.queryByText('Opening hours')).toBeNull()
  })
  it('offers the usual pages when nothing is close', () => {
    render(<MissingPage path="/xyzzy-1984" pages={pages} />)
    expect(screen.getByText('Pages people look for')).toBeTruthy()
    expect(screen.getByText('Opening hours')).toBeTruthy()
  })
})

describe('game menu', () => {
  it('skips what is off, and changes a value with left and right', () => {
    const volume = vi.fn()
    render(
      <GameMenu
        title="Paused"
        label="Pause"
        items={[
          { label: 'Go on', onSelect() {} },
          { label: 'Load', disabled: true, onSelect() {} },
          { label: 'Sound', kind: 'range', value: 4, onChange: volume },
        ]}
      />,
    )
    const menu = screen.getByRole('navigation')
    fireEvent.keyDown(menu, { key: 'ArrowDown' })
    fireEvent.keyDown(menu, { key: 'ArrowRight' })
    expect(volume).toHaveBeenCalledWith(5)
  })
})

describe('dialogue', () => {
  it('waits for a choice and follows it', async () => {
    const end = vi.fn()
    render(
      <DialogueBox
        onEnd={end}
        lines={[
          {
            id: 'a',
            text: 'Tea or coffee?',
            choices: [
              { label: 'Tea', to: 't' },
              { label: 'Coffee', to: 'c' },
            ],
          },
          { id: 't', text: 'It is cold.', to: 'end' },
          { id: 'c', text: 'There is none.', to: 'end' },
        ]}
      />,
    )
    fireEvent.click(screen.getByRole('region'))
    expect(end).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole('button', { name: 'Coffee' }))
    expect(screen.getAllByText('There is none.').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('region'))
    expect(end).toHaveBeenCalledOnce()
  })
})
