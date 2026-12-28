import { GamePage } from '@/components/pages/game-page'

/** An invented horror game. Move the pointer over the house, and turn the sound on. Always in Nightshift, dark. */
export function LampOil() {
  return (
    <div data-theme="nightshift" className="dark bg-background font-sans text-base text-foreground">
      <GamePage />
    </div>
  )
}
