import './setup'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { DangerZone } from '@/components/blocks/danger-zone'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { CommandDialog } from '@/components/ui/command'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs'
import { Toaster, toast } from '@/components/ui/toast'

const focused = () => document.activeElement?.textContent

describe('dialog', () => {
  it('takes focus, closes on Escape and gives focus back', async () => {
    const user = userEvent.setup()
    render(
      <Dialog>
        <DialogTrigger>Rename</DialogTrigger>
        <DialogContent>
          <DialogTitle>Rename file</DialogTitle>
          <input aria-label="Name" />
        </DialogContent>
      </Dialog>,
    )
    const trigger = screen.getByRole('button', { name: 'Rename' })
    await user.click(trigger)
    const box = await screen.findByRole('dialog', { name: 'Rename file' })
    await waitFor(() => expect(box.contains(document.activeElement)).toBe(true))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(trigger))
  })
})

describe('alert dialog', () => {
  it('ignores a click outside but closes on Escape', async () => {
    const user = userEvent.setup()
    render(
      <AlertDialog>
        <AlertDialogTrigger>Delete</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogTitle>Delete it?</AlertDialogTitle>
          <AlertDialogClose>Keep it</AlertDialogClose>
        </AlertDialogContent>
      </AlertDialog>,
    )
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    await screen.findByRole('alertdialog')
    await waitFor(() => expect(focused()).toBe('Keep it'))
    await user.click(document.body.querySelector('[role=presentation]') as Element)
    expect(screen.queryByRole('alertdialog')).not.toBeNull()
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
  })
})

describe('type the name to confirm', () => {
  it('only goes on once the name matches, and shows why it failed', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn(async () => 'An invoice is still open.')
    render(
      <DangerZone
        actions={[
          {
            id: 'x',
            title: 'Delete the workshop',
            description: 'Everything goes.',
            label: 'Delete workshop',
            typeToConfirm: 'north-shed',
            onConfirm,
          },
        ]}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Delete workshop' }))
    const box = await screen.findByRole('textbox', { name: /north-shed/ })
    const go = () => screen.getByRole('button', { name: 'Delete workshop' }) as HTMLButtonElement
    await user.type(box, 'north-she{Enter}')
    expect(go().disabled).toBe(true)
    expect(onConfirm).not.toHaveBeenCalled()
    await user.type(box, 'd{Enter}')
    expect((await screen.findByRole('alert')).textContent).toContain('invoice')
    expect(screen.queryByRole('alertdialog')).not.toBeNull()
  })
})

describe('menu', () => {
  it('moves with arrows, runs with Enter and closes with Escape', async () => {
    const user = userEvent.setup()
    const copy = vi.fn()
    render(
      <DropdownMenu>
        <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Open</DropdownMenuItem>
          <DropdownMenuItem onClick={copy}>Duplicate</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    )
    await user.tab()
    await user.keyboard('{Enter}')
    await screen.findByRole('menu')
    await waitFor(() => expect(focused()).toBe('Open'))
    await user.keyboard('{ArrowDown}')
    await waitFor(() => expect(focused()).toBe('Duplicate'))
    await user.keyboard('{Enter}')
    expect(copy).toHaveBeenCalledOnce()
    await waitFor(() => expect(focused()).toBe('Actions'))
    await user.keyboard('{Enter}')
    await screen.findByRole('menu')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
  })
})

describe('toast', () => {
  it('offers Undo, runs it once and goes away', async () => {
    const user = userEvent.setup()
    const undo = vi.fn()
    render(<Toaster />)
    act(() => {
      toast('Note archived', { action: { label: 'Undo', onClick: undo } })
    })
    await user.click(await screen.findByRole('button', { name: 'Undo', hidden: true }))
    expect(undo).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByText('Note archived')).toBeNull())
  })
})

describe('tabs', () => {
  it('moves with arrows and Home and shows the chosen panel', async () => {
    const user = userEvent.setup()
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTab value="a">Notes</TabsTab>
          <TabsTab value="b">Files</TabsTab>
        </TabsList>
        <TabsPanel value="a">The notes</TabsPanel>
        <TabsPanel value="b">The files</TabsPanel>
      </Tabs>,
    )
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(focused()).toBe('Files')
    await user.keyboard('{Enter}')
    await waitFor(() => expect(screen.getByRole('tabpanel').textContent).toBe('The files'))
    await user.keyboard('{Home}{Enter}')
    await waitFor(() => expect(screen.getByRole('tabpanel').textContent).toBe('The notes'))
  })
})

describe('accordion', () => {
  it('opens and closes a section from the keyboard', async () => {
    const user = userEvent.setup()
    render(
      <Accordion>
        <AccordionItem value="a">
          <AccordionTrigger>Refunds</AccordionTrigger>
          <AccordionContent>Within 14 days.</AccordionContent>
        </AccordionItem>
      </Accordion>,
    )
    const trigger = screen.getByRole('button', { name: 'Refunds' })
    expect(screen.queryByText('Within 14 days.')).toBeNull()
    await user.tab()
    await user.keyboard('{Enter}')
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    expect(screen.queryByText('Within 14 days.')).not.toBeNull()
    await user.keyboard(' ')
    expect(trigger.getAttribute('aria-expanded')).toBe('false')
  })
})

describe('command palette', () => {
  it('opens with Ctrl K, filters by keyword, runs with Enter and closes', async () => {
    const user = userEvent.setup()
    const theme = vi.fn()
    render(
      <CommandDialog
        groups={[
          {
            label: 'Actions',
            items: [
              { value: 'new', label: 'New invoice' },
              { value: 'dark', label: 'Change theme', keywords: ['dark'], onSelect: theme },
            ],
          },
        ]}
      />,
    )
    await user.keyboard('{Control>}k{/Control}')
    const input = await screen.findByRole('combobox')
    await waitFor(() => expect(document.activeElement).toBe(input))
    await user.type(input, 'zzz')
    expect(screen.queryByRole('option')).toBeNull()
    expect(screen.queryByText(/Nothing matches/)).not.toBeNull()
    await user.clear(input)
    await user.type(input, 'dark')
    expect(screen.getAllByRole('option').map((o) => o.textContent)).toEqual(['Change theme'])
    await user.keyboard('{Enter}')
    expect(theme).toHaveBeenCalledOnce()
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })
})
