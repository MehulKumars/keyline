import { PhoneStage } from '@/components/blocks/phone-stage'
import { PhoneCamera } from '@/components/pages/phone-camera'

/** The same screen on two days. */
export function TwoMoments() {
  return (
    <PhoneStage
      screens={[
        { label: 'The first time', render: () => <PhoneCamera title="Water meter" /> },
        {
          label: 'After somebody said no',
          render: () => <PhoneCamera title="Water meter" state="blocked" />,
        },
      ]}
    />
  )
}
