import { MediaStrip } from '@/components/blocks/media-strip'
import { BoatScene, HallScene, StairScene, TracksScene } from '@/components/pages/game-scenes'
import { LoopVideo } from '@/components/ui/loop-video'
import clip from './media/pendulums.mp4'

/** Press one to see it large. The clip opens in a player with its own button. */
export function PicturesAndAClip() {
  return (
    <div className="py-12 [--edge:1rem] sm:[--edge:1.5rem]">
      <MediaStrip
        title="From the games"
        items={[
          { label: 'The second floor, with one door open', media: <HallScene /> },
          { label: 'A small boat, two hours from home', media: <BoatScene /> },
          {
            label: 'Thirteen pendulums falling out of step',
            kind: 'clip',
            media: <LoopVideo src={clip} label="Pendulums" showButton={false} />,
            large: <LoopVideo src={clip} label="Thirteen pendulums falling out of step" />,
          },
          { label: 'Six levers, nine trains', media: <TracksScene /> },
          { label: 'The stair that got longer', media: <StairScene /> },
        ]}
      />
    </div>
  )
}

/** A trailer with its poster, and three pictures that are still to be made. */
export function TrailerAndEmptyFrames() {
  return (
    <div className="py-12 [--edge:1rem] sm:[--edge:1.5rem]">
      <MediaStrip
        title="From the game"
        items={[
          {
            label: 'Trailer',
            kind: 'clip',
            length: '0:12',
            media: <BoatScene />,
            large: <video src={clip} controls muted className="size-full" />,
          },
          { label: 'The marsh at low tide' },
          { label: 'The map, before and after' },
          { label: 'A lamp on the far bank', kind: 'clip' },
        ]}
      />
    </div>
  )
}
