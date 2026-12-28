'use client'

import { type TwoFactorSecret, TwoFactorSetup } from '@/components/blocks/two-factor-setup'

const wait = () => new Promise((r) => setTimeout(r, 700))

/** A stand-in that looks like a QR code and holds nothing. Yours comes from the server. */
function SampleQr() {
  const size = 25
  const filled = (x: number, y: number) => {
    for (const [a, b] of [
      [0, 0],
      [size - 7, 0],
      [0, size - 7],
    ] as const) {
      if (x < a - 1 || x > a + 7 || y < b - 1 || y > b + 7) continue
      const ring = Math.max(Math.abs(x - a - 3), Math.abs(y - b - 3))
      return ring < 2 || ring === 3
    }
    return (x * 7 + y * 13 + ((x * y) % 5) * 3) % 5 < 2
  }
  const path = Array.from({ length: size * size }, (_, i) => [i % size, Math.floor(i / size)] as const)
    .filter(([x, y]) => filled(x, y))
    .map(([x, y]) => `M${x} ${y}h1v1h-1z`)
    .join('')
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label="QR code for your app"
      shapeRendering="crispEdges"
    >
      <path fill="currentColor" d={path} />
    </svg>
  )
}

const secret: TwoFactorSecret = { qr: <SampleQr />, key: 'SAMPLEKEYNOTREAL' }
const codes = [
  'b7kq-02mx',
  'w4fd-91rt',
  'n3hz-58ca',
  'p9ye-46ju',
  'c1vs-73gk',
  'x6ma-20wd',
  'h8tn-35qe',
  'r2bj-67fy',
]

const shared = {
  className: 'max-w-3xl p-5 sm:p-8',
  product: 'Tidewater Credit Union',
  account: 'nadia.ferreira@example.com',
  onStart: async () => {
    await wait()
    return secret
  },
  /** 000000 is the wrong code, to see what that looks like. */
  onConfirm: async (code: string) => {
    await wait()
    return code === '000000' ? undefined : codes
  },
  onStop: async (code: string) => {
    await wait()
    return code !== '000000'
  },
  onNewCodes: async () => {
    await wait()
    return codes
  },
}

export function ScanTheCode() {
  return <TwoFactorSetup {...shared} defaultStep="scan" defaultSecret={secret} />
}

export function KeepTheCodes() {
  return <TwoFactorSetup {...shared} defaultStep="codes" defaultCodes={codes} />
}

export function AlreadyOn() {
  return <TwoFactorSetup {...shared} active={{ codesLeft: 2 }} />
}

export function StillOff() {
  return <TwoFactorSetup {...shared} />
}
