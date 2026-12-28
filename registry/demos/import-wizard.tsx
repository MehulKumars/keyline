'use client'

import { type ImportField, ImportWizard } from '@/components/blocks/import-wizard'
import { Button } from '@/components/ui/button'

const guests: ImportField[] = [
  { key: 'name', label: 'Name', required: true, aliases: ['Guest', 'Full name'] },
  {
    key: 'email',
    label: 'Email',
    required: true,
    aliases: ['E-mail address', 'Mail'],
    check: (v) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? undefined : 'An address needs an @ and an ending like .com.',
  },
  {
    key: 'seats',
    label: 'Seats',
    aliases: ['Party size', 'Number of people'],
    check: (v) => (/^[1-8]$/.test(v) ? undefined : 'Use a whole number from 1 to 8.'),
  },
  { key: 'table', label: 'Table', aliases: ['Table no'] },
  { key: 'diet', label: 'Food to avoid', aliases: ['Allergies', 'Dietary'] },
]

const list = {
  name: 'midsummer-dinner.csv',
  text: `Guest,E-mail address,Party size,Allergies,Invited by,Phone
Amara Osei,amara.osei@example.com,2,,Lena,555 0101
Jonas Lindqvist,jonas.lindqvist@example,2,Shellfish,Lena,555 0102
"Marchetti, Paola",paola@example.com,4,,Kofi,555 0103
Devika Rao,devika.rao@example.com,two,Peanuts,Kofi,555 0104
Sam Whitlock,sam.whitlock@example.com,1,,Lena,555 0105
,h.brandt@example.com,2,Gluten,Kofi,555 0106
Yuki Tanabe,yuki.tanabe@example.com,3,,Lena,555 0107
Noor Haddad,noor.haddad@example.com,2,"Eggs, milk",Kofi,555 0108`,
}

const send = async () => {
  await new Promise((r) => setTimeout(r, 900))
  return undefined
}

export function FixRows() {
  return (
    <ImportWizard
      className="max-w-4xl p-5 sm:p-8"
      fields={guests}
      noun={['guest', 'guests']}
      defaultFile={list}
      defaultStep="rows"
      onImport={send}
      after={<Button>Open the guest list</Button>}
    />
  )
}

export function MatchColumns() {
  return (
    <ImportWizard
      className="max-w-4xl p-5 sm:p-8"
      fields={guests}
      noun={['guest', 'guests']}
      defaultFile={list}
      onImport={send}
      after={<Button>Open the guest list</Button>}
    />
  )
}

export function ChooseFile() {
  return (
    <ImportWizard
      className="max-w-4xl p-5 sm:p-8"
      fields={guests}
      noun={['guest', 'guests']}
      onImport={send}
    />
  )
}
