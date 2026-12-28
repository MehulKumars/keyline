import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { squeeze } from '@/components/ui/audio-player'
import { readHex, writeHex } from '@/components/ui/color-picker'
import { parsePatch } from '@/components/ui/diff-view'
import { cropArea } from '@/components/ui/image-crop'
import { PromptInput } from '@/components/ui/prompt-input'
import { addTags } from '@/components/ui/tag-input'
import { clock } from '@/components/ui/video-player'

describe('prompt input', () => {
  it('sends with Enter and not with Shift and Enter, and keeps the words when sending fails', async () => {
    const send = vi.fn().mockResolvedValueOnce(true).mockRejectedValueOnce(new Error('offline'))
    render(<PromptInput onSend={send} />)
    const box = screen.getByRole<HTMLTextAreaElement>('textbox')
    fireEvent.change(box, { target: { value: 'High tide?' } })
    fireEvent.keyDown(box, { key: 'Enter', shiftKey: true })
    expect(send).not.toHaveBeenCalled()
    fireEvent.keyDown(box, { key: 'Enter' })
    expect(send).toHaveBeenCalledWith('High tide?', [])
    await waitFor(() => expect(box.value).toBe(''))
    fireEvent.change(box, { target: { value: 'And low?' } })
    fireEvent.keyDown(box, { key: 'Enter' })
    await waitFor(() => expect(box.value).toBe('And low?'))
  })

  it('keeps a draft for each conversation', () => {
    const { rerender } = render(<PromptInput draftKey="harbour" onSend={() => {}} />)
    const box = screen.getByRole<HTMLTextAreaElement>('textbox')
    fireEvent.change(box, { target: { value: 'Which berth' } })
    rerender(<PromptInput draftKey="bakery" onSend={() => {}} />)
    expect(box.value).toBe('')
    rerender(<PromptInput draftKey="harbour" onSend={() => {}} />)
    expect(box.value).toBe('Which berth')
  })
})

it('reads a patch, also when a removed line looks like a file header', () => {
  const [hunk] = parsePatch('--- a/x\n+++ b/x\n@@ -3,2 +3,2 @@ f()\n same\n--- gone\n+new\n')
  expect(hunk).toMatchObject({ oldStart: 3, newStart: 3, title: 'f()' })
  expect(hunk?.lines).toEqual([
    { type: 'same', text: 'same' },
    { type: 'removed', text: '-- gone' },
    { type: 'added', text: 'new' },
  ])
})

it('takes the good tags from a pasted list and gives a reason for the rest', () => {
  const { tags, refused } = addTags('wren, Robin\nowl; kite', ['robin'], { max: 3 })
  expect(tags).toEqual(['robin', 'wren', 'owl'])
  expect(refused.map((r) => r.tag)).toEqual(['Robin', 'kite'])
})

it('reads and writes colours without changing them', () => {
  for (const hex of ['#2f7f9e', '#000000', '#ffffff', '#c4512d', '#8a5fb0b3'])
    expect(writeHex(readHex(hex) as never)).toBe(hex)
  expect(readHex('f00')).toMatchObject({ h: 0, s: 1, v: 1 })
  expect(readHex('#12')).toBeNull()
})

it('words time and keeps the loudest peak', () => {
  expect([clock(75), clock(3675), clock(Number.NaN)]).toEqual(['1:15', '1:01:15', '0:00'])
  expect(squeeze([0.1, 0.9, 0.2, 0.3], 2)).toEqual([0.9, 0.3])
})

it('never cuts outside the picture and keeps the shape', () => {
  const wide = 1.6
  const corner = cropArea({ x: 1, y: 0, zoom: 2 }, wide, 1)
  expect(corner.x + corner.width).toBeCloseTo(1)
  expect(corner.y).toBe(0)
  expect((corner.width * wide) / corner.height).toBeCloseTo(1)
  expect(cropArea({ x: 0.5, y: 0.5, zoom: 1 }, wide, 3)).toMatchObject({ x: 0, width: 1 })
})
