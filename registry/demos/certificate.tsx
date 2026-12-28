'use client'

import { PrinterIcon } from '@phosphor-icons/react'
import { Certificate } from '@/components/blocks/certificate'
import { Button } from '@/components/ui/button'

/** For a programming course. Print it to see the sheet. */
export function PythonCourse() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 print:max-w-none print:p-0">
      <Certificate
        actions={
          <Button variant="secondary" onClick={() => window.print()}>
            <PrinterIcon />
            Print or save as PDF
          </Button>
        }
        issuer="Lantern Street School of Code"
        person="Ilse Marchetti"
        course="Python from zero"
        shown={[
          'A budget script that reads a bank file and sorts spending by month',
          'A dice game for two players, with tests for its rules',
          'A walk through both programs, explaining every line',
        ]}
        date="2026-12-18"
        check={{ id: 'LS-2026-0418', url: 'lanternstreet.example/check' }}
        signed={{ name: 'Tomek Wrona', role: 'Teacher, read and ran the work' }}
      />
    </div>
  )
}
