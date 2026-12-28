import { Scene, type SceneProps } from '@/lib/scene'

const HANDLE = 'M136 38h-20a12 12 0 0 0-12 12v10a12 12 0 0 0 12 12h20z'
const GRIP = 'M126 48h-6a4 4 0 0 0-4 4v6a4 4 0 0 0 4 4h6z'

export function WorkbenchScene(props: SceneProps) {
  return (
    <Scene
      plate={
        <>
          <path d={HANDLE + GRIP} fillRule="evenodd" />
          <rect x="336" y="64" width="80" height="14" rx="2" />
          <rect x="160" y="110" width="64" height="18" rx="2" />
        </>
      }
      {...props}
    >
      {/* On the wall: a saw, a mallet and a set square. */}
      <path d="M96 28h236M120 28v10M196 28v14" />
      <path d={HANDLE + GRIP} />
      <path d="M136 42h72v8M136 64l6 3 2-4.56 6 3 2-4.56 6 3 2-4.56 6 3 2-4.56 6 3 2-4.56 6 3 2-4.56 6 3 2-4.56 6 3 2-4.56 6 3 2-4.56" />
      <path d="M234 28v10M254 28v10M240 56v20a4 4 0 0 0 8 0V56" />
      <rect x="226" y="38" width="36" height="18" rx="2" />
      <path d="M288 28v10l36 36h-36zM296 57.3V66h8.7z" />
      {/* On the bench: a vice, and a plank with the plane on it. */}
      <path d="M36 64v20M36 74h14M62 74h8" />
      <path d="M62 62H52a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10zM70 88V62h12a2 2 0 0 1 2 2v8h14v6H88v10" />
      <path d="M328 88v-8a2 2 0 0 1 2-2h92a2 2 0 0 1 2 2v8" />
      <rect x="336" y="64" width="80" height="14" rx="2" />
      <path d="M350 64v-3M356 55a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM370 64l12-20.8 6 3.5L378 64M394 64l3-12a5 5 0 0 1 5-4h4v16" />
      <path d="M176 87c-6-15 18-18 18-7 0 8-11 7-10 0" />
      <rect x="24" y="88" width="432" height="12" rx="3" />
      <path d="M52 100v40M66 100v40M414 100v40M428 100v40M66 128h348" />
      {/* Below: the toolbox and three tins. */}
      <rect x="160" y="110" width="64" height="18" rx="2" />
      <path d="M178 110v-2a2 2 0 0 1 2-2h24a2 2 0 0 1 2 2v2" />
      <path d="M288 128v-14h18v14M312 128v-20h18v20M336 128v-10h18v10M285 114h24M309 108h24M333 118h24" />
      <path d="M188 123h16" className="stroke-brand-foreground" />
    </Scene>
  )
}
