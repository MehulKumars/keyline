import { Scene, type SceneProps } from '@/lib/scene'

export function LectureDeskScene(props: SceneProps) {
  return (
    <Scene
      plate={
        <>
          <path d="M90 24h12l11 22H79z" />
          {/* What was marked in the lecture. */}
          <path d="M186 58h40v10h-40zM186 74h26v10h-26z" />
          <path d="M336 74h26v23a3 3 0 0 1-3 3h-20a3 3 0 0 1-3-3z" />
        </>
      }
      {...props}
    >
      <path d="M56 100h28M70 100V36a12 12 0 0 1 12-12h8M90 24h12l11 22H79zM90 46a6 6 0 0 0 12 0" />
      <rect x="100" y="87" width="56" height="13" rx="2" />
      <rect x="106" y="74" width="46" height="13" rx="2" />
      <path d="M110 87v13M142 74v13" />
      {/* The notebook, open on a stand. */}
      <path d="M240 46c-14-8-40-10-66-8v52c26-2 52 0 66 8 14-8 40-10 66-8V38c-26-2-52 0-66 8zM240 46v52" />
      <path d="M190 50h30M190 63h32M190 79h18" />
      <path d="M256 52v28h36M262 74c12 0 12-20 26-20" />
      <path d="M166 100v-4M314 100v-4" />
      <path d="M336 74h26v23a3 3 0 0 1-3 3h-20a3 3 0 0 1-3-3zM362 80h4a6 6 0 0 1 0 12h-4" />
      <path d="M344 74V48l4-6 4 6v26M352 58l4.3-16 6.7 1.8L355 74" />
      {/* One sheet has made it to the wall. */}
      <rect x="388" y="24" width="40" height="48" rx="2" />
      <path d="M408 30v.1M398 44h20M398 54h20M398 64h10" />
      <path d="M388 100v-6h50v6M384 94v-6h50v6M388 88v-6h50v6" />
      <rect x="24" y="100" width="432" height="10" rx="2" />
      <path d="M52 110v30M66 110v30M414 110v30M428 110v30M176 110v16a2 2 0 0 0 2 2h124a2 2 0 0 0 2-2v-16M232 119h16" />
    </Scene>
  )
}
