import { Scene, type SceneProps } from '@/lib/scene'

export function ShopFrontScene(props: SceneProps) {
  return (
    <Scene
      plate={
        <>
          {/* Only what is lit has colour. */}
          <path d="M70 28h20l-4 24H74z" />
          <rect x="152" y="88" width="108" height="36" rx="2" />
          <rect x="292" y="98" width="28" height="22" rx="2" />
        </>
      }
      {...props}
    >
      <path d="M44 116v12M36 128h16l-2 12H38z" />
      <circle cx="44" cy="104" r="12" />
      <path d="M80 140V52M70 28h20l-4 24H74zM64 28h32M80 28v-6" />
      <path d="M136 140V26a4 4 0 0 1 4-4h200a4 4 0 0 1 4 4v114" />
      <rect x="152" y="32" width="176" height="16" rx="2" />
      <path d="M210 40h60" />
      <path d="M144 74l8-16h176l8 16a12 8 0 0 1-24 0 12 8 0 0 1-24 0 12 8 0 0 1-24 0 12 8 0 0 1-24 0 12 8 0 0 1-24 0 12 8 0 0 1-24 0 12 8 0 0 1-24 0 12 8 0 0 1-24 0" />
      <path d="M174 58l-6 16M196 58l-4 16M218 58l-2 16M240 58v16M262 58l2 16M284 58l4 16M306 58l6 16" />
      <rect x="152" y="88" width="108" height="36" rx="2" />
      <path d="M146 124h120" />
      <path
        d="M162 120h96M167 120v-9h4v-5h8v5h4v9M195 120v-6h22v6M199 114v-6h14v6M235 120l7-12.1M246 120v-7h4v-5h4v5h4v7"
        className="stroke-brand-foreground"
      />
      <path d="M282 140V90a2 2 0 0 1 2-2h44a2 2 0 0 1 2 2v50M292 130v.1" />
      <rect x="292" y="98" width="28" height="22" rx="2" />
      {/* Somebody is still inside. */}
      <circle cx="378" cy="127" r="13" />
      <circle cx="420" cy="127" r="13" />
      <path d="M378 127l13-20h20l9 20M391 107l7 20h-20M398 127l13-20M386 101h9M391 107l-1.6-6M411 107l-2.5-9h7" />
      <path d="M410 60a16 16 0 1 1-4-28 15 15 0 0 0 4 28zM366 36v.1M436 34v.1M432 72v.1" />
      <path d="M24 140h432" />
    </Scene>
  )
}
