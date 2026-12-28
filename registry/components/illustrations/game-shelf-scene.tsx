import { Scene, type SceneProps } from '@/lib/scene'

export function GameShelfScene(props: SceneProps) {
  return (
    <Scene
      plate={
        <>
          <rect x="66" y="68" width="32" height="28" rx="2" />
          <rect x="132" y="60" width="12" height="52" />
          <rect x="216" y="30" width="40" height="36" rx="3" />
          <circle cx="396" cy="66" r="10" />
        </>
      }
      {...props}
    >
      {/* A cartridge from the front, four from the side. */}
      <path d="M62 60h40a4 4 0 0 1 4 4v48H58V64a4 4 0 0 1 4-4zM70 104v8M78 104v8M86 104v8M94 104v8" />
      <rect x="66" y="68" width="32" height="28" rx="2" />
      <path d="M122 60h32a2 2 0 0 1 2 2v50h-36V62a2 2 0 0 1 2-2zM132 60v52M144 60v52M126 72v12M150 72v12" />
      <path d="M140 76v12M76 92l10-12 10 12z" className="stroke-brand-foreground" />
      <g transform="rotate(-15 169.5 112)">
        <rect x="169.5" y="60" width="12" height="52" rx="2" />
        <path d="M175.5 72v12" />
      </g>
      {/* The handheld, with a level left on. */}
      <rect x="208" y="22" width="56" height="90" rx="6" />
      <rect x="216" y="30" width="40" height="36" rx="3" />
      <path d="M226 62h10v-9h10v-9h8" className="stroke-brand-foreground" />
      <path d="M224 77v14M217 84h14M218 103h4M228 103h4M243 104l3-5M251 104l3-5" />
      <circle cx="253" cy="79" r="4" />
      <circle cx="242" cy="87" r="4" />
      {/* Loose ones in a pile. */}
      <rect x="292" y="98" width="56" height="14" rx="2" />
      <rect x="296" y="84" width="56" height="14" rx="2" />
      <rect x="288" y="70" width="56" height="14" rx="2" />
      <path d="M302 105h18M306 91h28M298 77h12" />
      {/* One that still has its box. */}
      <rect x="372" y="44" width="52" height="68" rx="2" />
      <path d="M380 44v68M380 100l12-12 8 8 14-14 10 10" />
      <circle cx="396" cy="66" r="10" />
      <rect x="32" y="112" width="416" height="10" rx="2" />
      <path d="M88 122v18l18-18M392 122v18l-18-18" />
    </Scene>
  )
}
