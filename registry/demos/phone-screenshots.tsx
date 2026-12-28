import { PhoneStage } from '@/components/blocks/phone-stage'
import { PhoneScreenshots, PhoneScreenshotsScreens } from '@/components/pages/phone-screenshots'

/** Type “food” or “internet” in the box at the bottom, or hold a picture to choose several. */
export function FindingAPicture() {
  return <PhoneScreenshotsScreens />
}

export function QuietMoments() {
  return (
    <PhoneStage
      screens={[
        { label: 'Nothing found', render: (f) => <PhoneScreenshots frame={f} search="passport" /> },
        { label: 'Still reading', render: (f) => <PhoneScreenshots frame={f} state="loading" /> },
        { label: 'The first day', render: (f) => <PhoneScreenshots frame={f} state="empty" /> },
      ]}
    />
  )
}
