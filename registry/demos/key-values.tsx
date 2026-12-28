'use client'

import { useState } from 'react'
import { KeyValues } from '@/components/ui/key-values'

export function Production() {
  const [value, setValue] = useState([
    { id: 'db', name: 'DATABASE_URL', value: 'postgres://bookings@10.0.4.12/harbour' },
    { id: 'tide', name: 'TIDE_STATION', value: 'falmouth' },
    { id: 'mail', name: 'MAIL_FROM', value: 'berths@harbour.example' },
    { id: 'hold', name: 'HOLD_MINUTES', value: '30' },
  ])
  return (
    <KeyValues
      className="panel max-w-2xl p-5"
      label="Variables for production"
      value={value}
      onValueChange={setValue}
    />
  )
}

export function Problems() {
  const [value, setValue] = useState([
    { id: 'a', name: 'TIDE_STATION', value: 'falmouth' },
    { id: 'b', name: '2FA_ISSUER', value: 'Harbour' },
    { id: 'c', name: 'TIDE_STATION', value: 'brest' },
  ])
  return (
    <KeyValues
      className="panel max-w-2xl p-5"
      label="Variables for preview"
      value={value}
      onValueChange={setValue}
    />
  )
}

export function NothingYet() {
  const [value, setValue] = useState<{ id: string; name: string; value: string }[]>([])
  return (
    <KeyValues
      className="panel max-w-2xl p-5"
      label="Variables for staging"
      value={value}
      onValueChange={setValue}
    />
  )
}
