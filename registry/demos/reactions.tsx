'use client'

import { CheckIcon, EyeIcon, HeartIcon, QuestionIcon, ThumbsUpIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { type Reaction, type ReactionKind, Reactions } from '@/components/ui/reactions'

const KINDS: ReactionKind[] = [
  { id: 'agree', label: 'Agree', icon: <ThumbsUpIcon /> },
  { id: 'love', label: 'Love it', icon: <HeartIcon /> },
  { id: 'seen', label: 'Seen', icon: <EyeIcon /> },
  { id: 'done', label: 'Done', icon: <CheckIcon /> },
  { id: 'unsure', label: 'Not sure', icon: <QuestionIcon /> },
]

function useReactions(start: Reaction[]) {
  const [reactions, setReactions] = useState(start)
  const toggle = (kind: string) =>
    setReactions((all) =>
      all.some((r) => r.kind === kind)
        ? all.map((r) => (r.kind === kind ? { ...r, mine: !r.mine } : r))
        : [...all, { kind, people: [], mine: true }],
    )
  return [reactions, toggle] as const
}

export function UnderAPost() {
  const [reactions, toggle] = useReactions([
    { kind: 'agree', people: ['Marit Aas', 'Jonas Okafor', 'Lin Wei', 'Petra Novak'], mine: true },
    { kind: 'seen', people: ['Samir Haddad', 'Ida Berg'] },
  ])
  return (
    <div className="grid max-w-md gap-3">
      <p>Can we move rehearsal to 18:30 on Thursday? The hall is locked before that.</p>
      <Reactions kinds={KINDS} reactions={reactions} onToggle={toggle} />
    </div>
  )
}

export function NoneYet() {
  const [reactions, toggle] = useReactions([])
  return (
    <div className="grid max-w-md gap-3">
      <p>New photos from the harbour are in the shared folder.</p>
      <Reactions kinds={KINDS} reactions={reactions} onToggle={toggle} />
    </div>
  )
}
