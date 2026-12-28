'use client'

import { useState } from 'react'
import { type Passkey, PasskeySetup } from '@/components/blocks/passkey-setup'

const mine: Passkey[] = [
  { id: '1', name: 'Phone', added: 'Added on 3 March', used: 'Used today', synced: true },
  { id: '2', name: 'Reading room computer', added: 'Added on 19 May', used: 'Used two weeks ago' },
  { id: '3', name: 'Blue security key', added: 'Added on 2 June', used: 'Never used' },
]

const wait = () => new Promise((r) => setTimeout(r, 900))

/** The real window of the browser is not opened here: the new passkey is made up. */
function Demo({
  start,
  otherWays,
  supported = true,
}: {
  start: Passkey[]
  otherWays?: boolean
  supported?: boolean
}) {
  const [keys, setKeys] = useState(start)
  return (
    <PasskeySetup
      className="max-w-3xl p-5 sm:p-8"
      passkeys={keys}
      supported={supported}
      otherWays={otherWays}
      onCreate={async () => {
        await wait()
        setKeys((now) => [...now, { id: crypto.randomUUID(), name: 'This device', added: 'Added just now' }])
      }}
      onRename={(id, name) => setKeys((now) => now.map((k) => (k.id === id ? { ...k, name } : k)))}
      onRemove={async (id) => {
        await wait()
        setKeys((now) => now.filter((k) => k.id !== id))
      }}
    />
  )
}

export function LibraryAccount() {
  return <Demo start={mine} />
}

export function FirstPasskey() {
  return <Demo start={[]} />
}

export function OnlyWayIn() {
  return <Demo start={mine.slice(0, 1)} otherWays={false} />
}

export function OldBrowser() {
  return <Demo start={[]} supported={false} />
}
