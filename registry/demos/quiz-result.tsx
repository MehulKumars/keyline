'use client'

import { useState } from 'react'
import { QuizResult } from '@/components/blocks/quiz-result'

/** Two topics to repeat, two that are fine. */
export function EndOfChapter() {
  const [retry, setRetry] = useState(false)
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <QuizResult
        quiz={retry ? 'Second round begins with 3 questions' : 'Check after chapter 3'}
        onRetry={() => setRetry(true)}
        topics={[
          {
            title: 'names and values',
            asked: 3,
            missed: [],
            lesson: { title: 'Values and names', href: '#values' },
          },
          {
            title: 'where a range ends',
            asked: 2,
            lesson: { title: 'Counting with range', href: '#range', length: '6 minutes' },
            missed: [
              {
                question: 'Which numbers does range(1, 4) give?',
                yours: '1, 2, 3 and 4',
                right: '1, 2 and 3',
                why: 'The end is where Python stops, before using it. That is why range(0, 4) gives exactly four numbers.',
              },
              {
                question: 'How often does a loop over range(5) run?',
                yours: '4 times',
                right: '5 times',
                why: 'It starts at 0, and 0 to 4 are five numbers.',
              },
            ],
          },
          {
            title: 'changing a list',
            asked: 4,
            lesson: { title: 'Lists that grow', href: '#grow', length: '8 minutes' },
            missed: [
              {
                question: 'What does names.append("Ines") give back?',
                yours: 'The longer list',
                right: 'Nothing',
                why: 'append changes the list you already have. If you write names = names.append("Ines"), your list is gone.',
              },
            ],
          },
          {
            title: 'if and else',
            asked: 3,
            missed: [],
            lesson: { title: 'Yes or no questions', href: '#if' },
          },
        ]}
      />
    </div>
  )
}

/** Nothing missed: the page is short and points onwards. */
export function NothingMissed() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <QuizResult
        quiz="Knots, part one"
        next={{ title: 'Joining two ropes', href: '#join' }}
        topics={[
          { title: 'the bowline', asked: 4, missed: [], lesson: { title: 'The bowline', href: '#bowline' } },
        ]}
      />
    </div>
  )
}
