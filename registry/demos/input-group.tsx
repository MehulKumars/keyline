import { CopyIcon, MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'

/** Icon, unit, prefix and button, each inside one outline. */
export function Kinds() {
  const [query, setQuery] = useState('monsoon')
  return (
    <div className="grid max-w-sm gap-3">
      <InputGroup>
        <InputGroupAddon>
          <MagnifyingGlassIcon />
        </InputGroupAddon>
        <InputGroupInput aria-label="Search recipes" value={query} onValueChange={setQuery} />
        {query && (
          <InputGroupButton size="icon-sm" aria-label="Clear search" onClick={() => setQuery('')}>
            <XIcon />
          </InputGroupButton>
        )}
      </InputGroup>
      <InputGroup>
        <InputGroupAddon>₹</InputGroupAddon>
        <InputGroupInput aria-label="Price" inputMode="decimal" defaultValue="1450" />
        <InputGroupAddon>per night</InputGroupAddon>
      </InputGroup>
      <InputGroup>
        <InputGroupInput aria-label="Share link" readOnly defaultValue="https://rota.example/w/night-shift" />
        <InputGroupButton variant="secondary">
          <CopyIcon /> Copy
        </InputGroupButton>
      </InputGroup>
      <InputGroup>
        <InputGroupAddon>@</InputGroupAddon>
        <InputGroupInput aria-label="Handle" aria-invalid defaultValue="meera ceramics" />
      </InputGroup>
    </div>
  )
}
