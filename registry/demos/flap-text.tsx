import { useState } from 'react'
import { FlapText } from '@/components/motion/flap-text'
import { Button } from '@/components/ui/button'

const BOARDS = [
  [
    { time: '14:05', to: 'Porto', gate: 'B12', note: 'Boarding' },
    { time: '14:20', to: 'Bergen', gate: 'A03', note: 'On time' },
    { time: '14:45', to: 'Lyon', gate: 'B07', note: 'On time' },
  ],
  [
    { time: '14:20', to: 'Bergen', gate: 'A03', note: 'Boarding' },
    { time: '14:45', to: 'Lyon', gate: 'C21', note: 'New gate' },
    { time: '15:10', to: 'Split', gate: 'A11', note: 'On time' },
  ],
  [
    { time: '14:45', to: 'Lyon', gate: 'C21', note: 'Boarding' },
    { time: '15:10', to: 'Split', gate: 'A11', note: 'On time' },
    { time: '15:35', to: 'Vilnius', gate: 'B02', note: 'Late 25' },
  ],
]

/** Only the letters that change turn round. */
export function Departures() {
  const [at, setAt] = useState(0)
  const board = BOARDS[at % BOARDS.length] ?? []
  return (
    <div className="grid w-full max-w-2xl gap-5">
      <table className="w-full text-left">
        <thead className="text-muted-foreground text-sm">
          <tr>
            <th className="pb-2 font-normal">Leaves</th>
            <th className="pb-2 font-normal">To</th>
            <th className="pb-2 font-normal max-sm:hidden">Gate</th>
            <th className="pb-2 font-normal">Now</th>
          </tr>
        </thead>
        <tbody className="text-xs sm:text-xl">
          {board.map((flight, row) => (
            // The rows are places on the board, not flights.
            <tr key={row}>
              <td className="py-1 pr-3">
                <FlapText length={5}>{flight.time}</FlapText>
              </td>
              <td className="py-1 pr-3">
                <FlapText length={7}>{flight.to}</FlapText>
              </td>
              <td className="py-1 pr-3 max-sm:hidden">
                <FlapText length={3}>{flight.gate}</FlapText>
              </td>
              <td className="py-1">
                <FlapText length={8}>{flight.note}</FlapText>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Button variant="outline" className="justify-self-start" onClick={() => setAt(at + 1)}>
        Twenty minutes later
      </Button>
    </div>
  )
}

export function OneWord() {
  const words = ['Closed', 'Open', 'Back at 2']
  const [at, setAt] = useState(0)
  return (
    <div className="grid justify-items-center gap-5">
      <FlapText length={9} className="text-4xl">
        {words[at % words.length] as string}
      </FlapText>
      <Button variant="outline" onClick={() => setAt(at + 1)}>
        Turn the sign
      </Button>
    </div>
  )
}
