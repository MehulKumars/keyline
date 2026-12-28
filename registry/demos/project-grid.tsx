import { ProjectGrid } from '@/components/blocks/project-grid'
import { BoatScene, HallScene, StairScene, TracksScene } from '@/components/pages/game-scenes'
import { LoopVideo } from '@/components/ui/loop-video'
import clip from './media/pendulums.mp4'

/** Four pictures and a clip. The clip plays only while it is on screen. */
export function GamesAndToys() {
  return (
    <div className="px-4 py-14 sm:px-6">
      <ProjectGrid
        title="Things I have made"
        projects={[
          {
            name: 'Lamp Oil',
            href: '#lamp',
            line: 'A house, one lamp, forty minutes of oil',
            media: <HallScene label="A corridor with one open door and light behind it" />,
          },
          {
            name: 'Down',
            href: '#down',
            line: 'One stair, no map',
            media: <StairScene label="A stair going down into the dark" />,
          },
          {
            name: 'Herring Run',
            href: '#herring',
            line: 'Home before the weather',
            media: <BoatScene label="A small boat at night" />,
          },
          {
            name: 'Signal Box',
            href: '#signal',
            line: 'Keep nine trains apart with six levers',
            media: <TracksScene label="Railway tracks with one route lit" />,
          },
          {
            name: 'Thirteen',
            href: '#thirteen',
            line: 'A desk toy for people who should be working',
            media: <LoopVideo src={clip} label="Pendulums swinging out of step and back" />,
          },
        ]}
      />
    </div>
  )
}
