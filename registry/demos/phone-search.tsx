import { PhoneStage } from '@/components/blocks/phone-stage'
import { PhoneSearch, PhoneSearchScreens } from '@/components/pages/phone-search'

export function FilmsTonight() {
  return <PhoneSearchScreens />
}

export function QuietMoments() {
  return (
    <PhoneStage
      screens={[
        { label: 'Nothing found', render: (f) => <PhoneSearch frame={f} search="Zeppelin" /> },
        { label: 'Still loading', render: (f) => <PhoneSearch frame={f} loading /> },
      ]}
    />
  )
}
