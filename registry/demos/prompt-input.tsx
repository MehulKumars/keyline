import { useEffect, useState } from 'react'
import { PromptInput } from '@/components/ui/prompt-input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'

const depths = { quick: 'Quick answer', careful: 'Careful answer' }

/** Send something: the button turns into Stop for four seconds, and the next question can be typed. */
export function WithDepth() {
  const [running, setRunning] = useState(false)
  useEffect(() => {
    if (!running) return
    const id = setTimeout(() => setRunning(false), 4000)
    return () => clearTimeout(id)
  }, [running])
  return (
    <div className="w-full max-w-xl">
      <PromptInput
        accept=".pdf,.gpx,image/*"
        maxSize={10_000_000}
        placeholder="Ask about a harbour, a tide or a route"
        running={running}
        onSend={() => setRunning(true)}
        onStop={() => setRunning(false)}
        tools={
          <Select items={depths} defaultValue="quick">
            <SelectTrigger
              aria-label="Kind of answer"
              className="w-auto border-transparent bg-transparent hover:bg-accent"
            />
            <SelectContent>
              {Object.entries(depths).map(([value, name]) => (
                <SelectItem key={value} value={value}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />
    </div>
  )
}

/** Only words. A long draft grows the box to about eight lines, then it scrolls. */
export function LongDraft() {
  return (
    <div className="w-full max-w-xl">
      <PromptInput
        defaultValue={
          'We leave Falmouth on Friday around six in the evening with a crew of four, two of them new to night sailing.\n\nWhich of the three anchorages can we reach before dark, and what is the way out if the wind turns south-west?'
        }
        onSend={() => {}}
      />
    </div>
  )
}
