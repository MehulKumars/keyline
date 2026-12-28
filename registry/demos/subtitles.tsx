import { useState } from 'react'
import { type SubtitleCue, Subtitles, type SubtitlesProps } from '@/components/blocks/subtitles'
import { BoatScene, HallScene } from '@/components/pages/game-scenes'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

const HALL: SubtitleCue[] = [
  { id: 'a', text: 'Floorboards creak', sound: true, from: 'left' },
  { id: 'b', who: 'Ines', text: 'That was not the house. The house does it on the even hours.' },
]

/** The player's own settings, over the scene they are for. */
export function AsThePlayerLikes() {
  const [size, setSize] = useState<SubtitlesProps['size']>('medium')
  const [background, setBackground] = useState<SubtitlesProps['background']>('soft')
  const [names, setNames] = useState(true)
  const [sounds, setSounds] = useState(true)
  return (
    <div className="grid gap-5 p-4 sm:p-6">
      <div className="dark relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-background text-foreground sm:aspect-video">
        <HallScene label="A corridor with one open door" />
        <div className="absolute inset-x-4 bottom-6 sm:bottom-10">
          <Subtitles cues={HALL} size={size} background={background} names={names} sounds={sounds} />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <ToggleGroup
          aria-label="Size"
          value={[size as string]}
          onValueChange={(v) => v[0] && setSize(v[0] as SubtitlesProps['size'])}
        >
          <ToggleGroupItem value="small">Small</ToggleGroupItem>
          <ToggleGroupItem value="medium">Medium</ToggleGroupItem>
          <ToggleGroupItem value="large">Large</ToggleGroupItem>
          <ToggleGroupItem value="huge">Huge</ToggleGroupItem>
        </ToggleGroup>
        <ToggleGroup
          aria-label="Background"
          value={[background as string]}
          onValueChange={(v) => v[0] && setBackground(v[0] as SubtitlesProps['background'])}
        >
          <ToggleGroupItem value="none">None</ToggleGroupItem>
          <ToggleGroupItem value="soft">Soft</ToggleGroupItem>
          <ToggleGroupItem value="solid">Solid</ToggleGroupItem>
        </ToggleGroup>
        <Label className="flex items-center gap-2.5">
          <Switch checked={names} onCheckedChange={setNames} /> Names
        </Label>
        <Label className="flex items-center gap-2.5">
          <Switch checked={sounds} onCheckedChange={setSounds} /> Sounds
        </Label>
      </div>
    </div>
  )
}

/** Two people and a noise at once, the most it shows. */
export function ThreeAtOnce() {
  return (
    <div className="dark relative isolate flex min-h-96 items-end overflow-hidden bg-background p-4 pb-8 text-foreground">
      <div className="absolute inset-0 -z-10">
        <BoatScene />
      </div>
      <Subtitles
        background="solid"
        cues={[
          { id: '1', who: 'Harbour master', text: 'Bring her round! The other way!' },
          { id: '2', who: 'Tomas', text: 'There is no other way, there is a rock on the other way.' },
          { id: '3', text: 'Rope snaps', sound: true, from: 'right' },
        ]}
      />
    </div>
  )
}
