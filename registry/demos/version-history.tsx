'use client'

import { useState } from 'react'
import { type Version, VersionHistory } from '@/components/ui/version-history'

const NOW = new Date('2026-06-18T16:30:00Z')

const MONDAY = `Sourdough, two loaves

900 g strong white flour
100 g rye
700 g water
20 g salt
200 g starter

Mix everything and leave it for one hour.
Fold four times, every 30 minutes.
Shape, and prove overnight in the fridge.
Bake at 240 °C for 45 minutes.`

const TUESDAY = MONDAY.replace('700 g water', '740 g water').replace(
  'Mix everything and leave it for one hour.',
  'Mix flour and water and leave it for one hour.\nAdd the salt and the starter.',
)
const TODAY = TUESDAY.replace(
  'Bake at 240 °C for 45 minutes.',
  'Bake at 250 °C for 20 minutes with the lid on.\nTake the lid off and bake 25 minutes more.',
)

const VERSIONS: Version[] = [
  { id: 'v4', at: new Date('2026-06-18T15:52:00Z'), author: 'Ida Berg', text: TODAY },
  {
    id: 'v3',
    at: new Date('2026-06-17T11:20:00Z'),
    author: 'Samir Haddad',
    text: TUESDAY,
    name: 'Used in the June course',
  },
  {
    id: 'v2',
    at: new Date('2026-06-17T09:05:00Z'),
    author: 'Samir Haddad',
    text: MONDAY.replace('700 g water', '740 g water'),
  },
  { id: 'v1', at: new Date('2026-06-15T18:41:00Z'), author: 'Ida Berg', text: MONDAY },
]

export function Recipe() {
  const [versions, setVersions] = useState(VERSIONS)
  return (
    <VersionHistory
      versions={versions}
      now={NOW}
      onRestore={async (old) => {
        await new Promise((done) => setTimeout(done, 500))
        const name = `Restored from ${old.name ?? old.author}`
        setVersions((all) => [
          { id: `v${all.length + 1}`, at: NOW, author: 'Ida Berg', text: old.text, name },
          ...all,
        ])
      }}
      className="max-w-4xl"
    />
  )
}

export function OnlyOne() {
  return <VersionHistory versions={VERSIONS.slice(-1)} now={NOW} className="max-w-4xl" />
}
