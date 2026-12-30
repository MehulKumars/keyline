'use client'

import { useState } from 'react'
import { CommentThread, type ThreadComment } from '@/components/blocks/comment-thread'

const NOW = new Date('2026-05-14T15:20:00Z')
const minutes = (n: number) => new Date(NOW.getTime() - n * 60000)

const START: ThreadComment[] = [
  {
    id: 'c1',
    author: { name: 'Hanna Virtanen' },
    body: 'The west stair is drawn with **17 risers**, but the section shows 18. Which one did the carpenter get?',
    at: minutes(1500),
  },
  {
    id: 'c2',
    author: { name: 'Mateus Rocha' },
    body: 'He has 18. The plan is wrong:\n\n- floor to floor is 3,060 mm\n- 18 risers give 170 mm each\n\nI will fix sheet `A-204` today.',
    at: minutes(170),
    edited: true,
    mine: true,
  },
  {
    id: 'c3',
    author: { name: 'Hanna Virtanen' },
    body: 'Good, thank you. Please send it to the site office too, they print from the old folder.',
    at: minutes(12),
  },
]

function useThread(start: ThreadComment[], settled = false) {
  const [comments, setComments] = useState(start)
  const [resolved, setResolved] = useState(settled)
  return {
    comments,
    resolved,
    onResolvedChange: setResolved,
    now: NOW,
    onReply: async (body: string) => {
      await new Promise((done) => setTimeout(done, 400))
      setComments((all) => [
        ...all,
        { id: `r${all.length}`, author: { name: 'Mateus Rocha' }, body, at: NOW, mine: true },
      ])
    },
    onEdit: (id: string, body: string) =>
      setComments((all) => all.map((c) => (c.id === id ? { ...c, body, edited: true } : c))),
    onDelete: (id: string) => setComments((all) => all.filter((c) => c.id !== id)),
  }
}

export function DrawingReview() {
  return <CommentThread {...useThread(START)} about="Sheet A-204, west stair" className="max-w-lg" />
}

export function Settled() {
  return <CommentThread {...useThread(START, true)} about="Sheet A-204, west stair" className="max-w-lg" />
}

export function FirstComment() {
  return <CommentThread {...useThread([])} about="Sheet A-310, roof" className="max-w-lg" />
}
