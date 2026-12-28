import { ProjectHero } from '@/components/blocks/project-hero'
import { BoatScene } from '@/components/pages/game-scenes'
import { RotaPicture } from '@/components/pages/project-pictures'
import { Button } from '@/components/ui/button'
import { Link } from '@/components/ui/link'

/** A web app, with where it lives and where the code is. */
export function WebApp() {
  return (
    <div className="px-4 py-10 sm:px-6">
      <ProjectHero
        title="Room Seven"
        summary="Nine bands share one rehearsal room. This is the calendar that ended the paper list on the door."
        media={<RotaPicture />}
        facts={[
          { name: 'What I did', value: 'Design, front end, the first support calls' },
          { name: 'With', value: 'Two volunteers from the house' },
          { name: 'When', value: 'Autumn 2025' },
        ]}
        actions={
          <>
            <Button nativeButton={false} render={<a href="#live" />}>
              Open the calendar
            </Button>
            <Link href="#code" className="px-2">
              Read the code
            </Link>
          </>
        }
      />
    </div>
  )
}

/** A game, with a drawn scene. */
export function SmallGame() {
  return (
    <div className="px-4 py-10 sm:px-6">
      <ProjectHero
        title="Herring Run"
        summary="A quiet game about a boat, a radio, and coming home before the weather does."
        media={<BoatScene label="A small boat on a dark swell, its lamp shining in the water" />}
        facts={[
          { name: 'Made in', value: 'Godot, eleven weeks' },
          { name: 'Runs on', value: 'Windows, Linux' },
        ]}
      />
    </div>
  )
}
