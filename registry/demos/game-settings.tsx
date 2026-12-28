import { useState } from 'react'
import {
  GameSettings,
  type GameSettingsSection,
  type SettingValue,
  type SettingValues,
} from '@/components/blocks/game-settings'
import { Subtitles, type SubtitlesProps } from '@/components/blocks/subtitles'
import { HallScene } from '@/components/pages/game-scenes'

const SECTIONS: GameSettingsSection[] = [
  {
    id: 'access',
    label: 'Accessibility',
    hint: 'Subtitles, flicker, holding and pressing.',
    settings: [
      {
        id: 'subs',
        label: 'Subtitles',
        kind: 'choice',
        options: ['Off', 'Small', 'Medium', 'Large', 'Huge'],
      },
      { id: 'back', label: 'Behind them', kind: 'choice', options: ['None', 'Soft', 'Solid'] },
      {
        id: 'sounds',
        label: 'Describe sounds',
        kind: 'switch',
        hint: 'Steps and doors as text, with their side.',
      },
      {
        id: 'flicker',
        label: 'Lamp flicker',
        kind: 'switch',
        hint: 'Off keeps the light steady. Nothing gets harder.',
      },
      { id: 'hold', label: 'Run', kind: 'choice', options: ['Hold', 'Press once'] },
    ],
  },
  {
    id: 'picture',
    label: 'Picture',
    hint: 'Brightness, detail, frames.',
    settings: [
      {
        id: 'light',
        label: 'Brightness',
        kind: 'range',
        hint: 'The open door should be easy to see, the far wall only just.',
      },
      {
        id: 'detail',
        label: 'Detail',
        kind: 'choice',
        options: ['Low', 'Medium', 'High'],
        hint: 'Low is for laptops without a graphics card.',
      },
      {
        id: 'frames',
        label: 'Frames',
        kind: 'choice',
        options: ['30', '60', 'No limit'],
        hint: '30 saves the battery.',
      },
    ],
  },
  {
    id: 'sound',
    label: 'Sound',
    hint: 'Steps and doors are part of the game.',
    settings: [
      { id: 'all', label: 'Everything', kind: 'range' },
      { id: 'voices', label: 'Voices', kind: 'range' },
      { id: 'music', label: 'Music', kind: 'range', hint: 'At nothing, the house is still not quiet.' },
    ],
  },
  {
    id: 'controls',
    label: 'Controls',
    hint: 'Looking around and vibration.',
    settings: [
      { id: 'speed', label: 'Look speed', kind: 'range', min: 1, max: 10 },
      { id: 'invert', label: 'Look up is down', kind: 'switch' },
      { id: 'shake', label: 'Vibration', kind: 'switch', hint: 'Heartbeat and slammed doors.' },
    ],
  },
]
const DEFAULTS: SettingValues = {
  subs: 'Medium',
  back: 'Soft',
  sounds: true,
  flicker: true,
  hold: 'Hold',
  light: 5,
  detail: 'Medium',
  frames: '60',
  all: 8,
  voices: 9,
  music: 6,
  speed: 5,
  invert: false,
  shake: true,
}

/** Open Accessibility and change the subtitles: the picture shows them as they will be. */
export function InAHorrorGame() {
  const [values, setValues] = useState(DEFAULTS)
  const set = (id: string, value: SettingValue) => setValues((v) => ({ ...v, [id]: value }))
  return (
    <div className="dark min-h-[46rem] bg-background px-8 py-12 text-foreground sm:px-16">
      <GameSettings
        sections={SECTIONS}
        values={values}
        onChange={set}
        defaults={DEFAULTS}
        preview={() => (
          <div className="relative aspect-video overflow-hidden bg-background">
            <div
              className="absolute inset-0"
              style={{ filter: `brightness(${0.5 + Number(values.light) / 10})` }}
            >
              <HallScene label="Preview: a corridor with one open door" />
            </div>
            {values.subs !== 'Off' && (
              <div className="absolute inset-x-3 bottom-4">
                <Subtitles
                  size={String(values.subs).toLowerCase() as SubtitlesProps['size']}
                  background={String(values.back).toLowerCase() as SubtitlesProps['background']}
                  sounds={Boolean(values.sounds)}
                  cues={[
                    { id: 'a', text: 'A door closes', sound: true, from: 'left' },
                    { id: 'b', who: 'Ines', text: 'Did you do that?' },
                  ]}
                />
              </div>
            )}
          </div>
        )}
      />
    </div>
  )
}
