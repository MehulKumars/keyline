import { PlusIcon, XIcon } from '@phosphor-icons/react'
import { useRef, useState } from 'react'
import { PresenceItem, PresenceList } from '@/components/motion/presence-list'
import { Button } from '@/components/ui/button'

const start = ['Head torch', 'Gas canister, 230 g', 'Water filter', 'Rain jacket']
const spare = ['Wool socks', 'Map of the north ridge', 'First aid kit', 'Tent pegs', 'Coffee']

export function PackingList() {
  const [items, setItems] = useState(start)
  const list = useRef<HTMLDivElement>(null)
  const next = spare.find((s) => !items.includes(s))

  const remove = (item: string, index: number) => {
    setItems(items.filter((i) => i !== item))
    // Keep the keyboard where it was: on the next item, or the last one.
    const buttons = [...(list.current?.querySelectorAll<HTMLElement>('li button') ?? [])]
    ;(buttons[index + 1] ?? buttons[index - 1])?.focus()
  }

  return (
    <div ref={list} className="w-full max-w-sm">
      <div className="flex items-center justify-between pb-2">
        <h3 className="font-semibold">Still to pack</h3>
        <Button
          size="sm"
          variant="secondary"
          disabled={!next}
          onClick={() => next && setItems([next, ...items])}
        >
          <PlusIcon weight="bold" /> Add item
        </Button>
      </div>
      <PresenceList>
        {items.map((item, i) => (
          <PresenceItem
            key={item}
            className="flex h-11 w-full items-center justify-between border-border border-t text-sm"
          >
            {item}
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={`Remove ${item}`}
              onClick={() => remove(item, i)}
            >
              <XIcon />
            </Button>
          </PresenceItem>
        ))}
      </PresenceList>
    </div>
  )
}
