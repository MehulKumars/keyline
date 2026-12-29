'use client'

import { CaretDownIcon, CaretUpIcon, ClockIcon, MinusIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { ButtonGroup, ButtonGroupLine } from '@/components/ui/button-group'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

/** The action people nearly always want, with the others one press away. */
export function PublishWithMore() {
  return (
    <ButtonGroup label="Publish">
      <Button>Publish now</Button>
      <ButtonGroupLine />
      <DropdownMenu>
        <DropdownMenuTrigger render={<Button size="icon" aria-label="More ways to publish" />}>
          <CaretDownIcon weight="bold" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem>
            <ClockIcon /> Tomorrow at 07:00
          </DropdownMenuItem>
          <DropdownMenuItem>
            <TrashIcon /> Throw the draft away
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </ButtonGroup>
  )
}

/** Two ways along the same line. */
export function LettersAndZoom() {
  const [letter, setLetter] = useState(14)
  const [zoom, setZoom] = useState(100)
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="flex items-center gap-3 text-sm tabular-nums">
        <ButtonGroup label="Move between letters">
          <Button
            variant="outline"
            size="icon"
            aria-label="Letter before"
            onClick={() => setLetter(letter - 1)}
          >
            <CaretUpIcon />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Next letter"
            onClick={() => setLetter(letter + 1)}
          >
            <CaretDownIcon />
          </Button>
        </ButtonGroup>
        Letter {letter} of 212
      </div>
      <ButtonGroup label="Zoom">
        <Button variant="outline" size="icon" aria-label="Smaller" onClick={() => setZoom(zoom - 10)}>
          <MinusIcon />
        </Button>
        <Button variant="outline" className="w-20 tabular-nums" onClick={() => setZoom(100)}>
          {zoom}%
        </Button>
        <Button variant="outline" size="icon" aria-label="Larger" onClick={() => setZoom(zoom + 10)}>
          <PlusIcon />
        </Button>
      </ButtonGroup>
    </div>
  )
}
