import { LoopVideo } from '@/components/ui/loop-video'
import clip from './media/pendulums.mp4'

/** Thirteen pendulums that fall out of step and find each other again after eight seconds. */
export function Pendulums() {
  return (
    <div className="aspect-[3/2] w-full max-w-2xl overflow-hidden rounded-xl">
      <LoopVideo
        src={clip}
        label="Thirteen pendulums of different lengths swing out of step and back into line."
      />
    </div>
  )
}
