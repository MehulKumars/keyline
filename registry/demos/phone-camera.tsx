import { PhoneStage } from '@/components/blocks/phone-stage'
import { PhoneCamera, PhoneCameraScreens } from '@/components/pages/phone-camera'

/** Evidence for a flat handover, in three moments. Nothing is asked here, the window is drawn. */
export function HandoverPicture() {
  return <PhoneCameraScreens />
}

/** The first one uses your real camera, after you press the button. */
export function RealCamera() {
  return (
    <PhoneStage
      screens={[
        {
          label: 'With your own camera',
          render: () => <PhoneCamera title="Water meter" hint="All five digits in the frame" />,
        },
        {
          label: 'After saying no',
          render: () => <PhoneCamera title="Water meter" state="blocked" />,
        },
      ]}
    />
  )
}
