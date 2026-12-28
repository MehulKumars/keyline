'use client'

import { useState } from 'react'
import { type BuildStep, BuildSteps } from '@/components/ui/build-steps'

const install = 'Lockfile is up to date\nPackages: +412\nDone in 11.8 s'
const failure = `src/berths/assign.test.ts
  assigns the smallest berth that fits
    expected 23, received 31

    18 |   const berth = assign(boat({ length: 9.4 }), berths)
  > 19 |   expect(berth.number).toBe(23)
       |                        ^
    20 | })

148 passed, 1 failed`

export function OneFailed() {
  const [steps, setSteps] = useState<BuildStep[]>([
    { id: 'get', name: 'Get the code', state: 'done', seconds: 2.4 },
    { id: 'install', name: 'Install packages', state: 'done', seconds: 11.8, output: install },
    {
      id: 'test',
      name: 'Run tests',
      state: 'failed',
      seconds: 73,
      note: '1 of 149 tests failed',
      output: failure,
    },
    { id: 'build', name: 'Build the site', state: 'skipped', note: 'Tests have to pass first' },
    { id: 'deploy', name: 'Deploy to harbour.example', state: 'skipped' },
  ])
  function put(id: string, part: Partial<BuildStep>) {
    setSteps((old) => old.map((step) => (step.id === id ? { ...step, ...part } : step)))
  }
  return (
    <BuildSteps
      className="max-w-2xl"
      steps={steps}
      onRetry={() => {
        put('test', { state: 'running', seconds: 0, note: undefined, output: undefined })
        setTimeout(() => put('test', { state: 'done', seconds: 71, output: '149 passed' }), 4000)
      }}
    />
  )
}

export function StillRunning() {
  return (
    <BuildSteps
      className="max-w-2xl"
      steps={[
        {
          id: 'read',
          name: 'Read bookings-2026.csv',
          state: 'done',
          seconds: 0.8,
          output: '18,204 rows, 9 columns',
        },
        {
          id: 'match',
          name: 'Match boats to owners',
          state: 'running',
          seconds: 128,
          output: '11,900 of 18,204 matched',
        },
        { id: 'write', name: 'Write to the new table', state: 'waiting' },
        { id: 'mail', name: 'Send a summary to the harbour office', state: 'waiting' },
      ]}
    />
  )
}
