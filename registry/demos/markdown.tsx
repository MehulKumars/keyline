'use client'

import { useState } from 'react'
import { Markdown } from '@/components/ui/markdown'

const HANDOVER = `## Closing the kiln room

The last firing ends at **21:40**. Someone stays until the inside reads below 90 °C, because the lid lock does *not* wait for that.

- [x] Glaze buckets closed and labelled
- [x] Cone 6 packs counted, 14 left
- [ ] Vent switched to night
- [ ] Key back in the box by the sink

> [!WARNING]
> Kiln 2 shows \`E-13\` when the door sensor is dusty. Wipe it and start again. If it comes back, leave the kiln off and call Marit.

### Firing times

| Programme | Top temperature | Hours |
| :-- | --: | --: |
| Biscuit | 1000 °C | 9 |
| Stoneware | 1222 °C | 11 |
| Lustre | 780 °C | 5 |

To print the log for tomorrow:

\`\`\`sh print-log.sh
kiln log --last 1d --format a4 | lp -d studio
\`\`\`

Older notes are at https://kiln.example/notes.`

export function StudioHandover() {
  const [text, setText] = useState(HANDOVER)
  return <Markdown source={text} onSourceChange={setText} topHeading={2} />
}

export function FromAStranger() {
  return (
    <Markdown
      images={false}
      source={`Same here on version 4.2. My steps:

1. Open a map with more than 200 pins
2. Press <kbd>Ctrl</kbd> + F
   - the box opens, but typing does nothing
3. [Click here](javascript:alert('hi')) and see

~~Restarting helps.~~ It does not. ![Screenshot of the frozen box](https://maps.example/frozen.png)`}
    />
  )
}
