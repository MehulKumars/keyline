import { Pricing } from '@/components/blocks/pricing'
import { Questions } from '@/components/blocks/questions'
import { Button } from '@/components/ui/button'
import { at, OpenApp } from './site-frame'

export function Prices() {
  const go = (label: string, primary = false) => (
    <Button
      variant={primary ? 'primary' : 'outline'}
      nativeButton={false}
      render={<a href={at('app/')}>{label}</a>}
    />
  )
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-24 px-4 pt-14 pb-24 sm:px-6 sm:pt-20">
      <Pricing
        title="Free until you are eleven"
        intro="These prices are a sample, like the rest of Baton. The app itself costs nothing."
        currency="EUR"
        yearlyNote="two months free"
        plans={[
          { name: 'Small', suits: 'Up to ten people', monthly: 0, action: go('Open the app') },
          {
            name: 'Team',
            suits: 'Per person, any number',
            monthly: 7,
            yearly: 70,
            action: go('Open the app', true),
          },
          {
            name: 'Company',
            suits: 'Per person, with your own sign-in',
            monthly: 12,
            yearly: 120,
            action: go('Open the app'),
          },
        ]}
        rows={[
          { label: 'Issues', values: ['No limit', 'No limit', 'No limit'] },
          { label: 'Teams', values: ['3', 'No limit', 'No limit'] },
          { label: 'Trail and insights', values: ['Last 90 days', 'Everything', 'Everything'] },
          { label: 'Roadmap and cycles', values: [true, true, true] },
          { label: 'Views for everyone', values: ['5', 'No limit', 'No limit'] },
          { label: 'Your own sign-in', values: [false, false, true] },
          { label: 'Record of every change', values: [false, '30 days', '7 years'] },
        ]}
        notIncluded={[
          'People who only read and comment are not counted',
          'Leaving is free, and the CSV file has everything in it',
        ]}
      />
      <Questions
        title="Before you ask"
        items={[
          {
            question: 'Can I buy it?',
            answer:
              'No. Baton is a sample product that shows what the Keyline design system can do. The app works and is free to use in your browser.',
          },
          {
            question: 'Where does my work go?',
            answer:
              'Nowhere. It is kept in this browser and never sent. Clearing the data of this site deletes it, so take a CSV file with you if you need it.',
          },
          {
            question: 'Can several people work in it together?',
            answer:
              'Not in this sample, because there is no server behind it. In the settings you can sit in the chair of any of the eight people and see what they have.',
          },
          {
            question: 'Can I use the parts it is made from?',
            answer:
              'Yes. Every list, chart, menu and board comes from Keyline, which is open source under the MIT licence.',
          },
        ]}
      />
      <div className="flex justify-center">
        <OpenApp size="lg" />
      </div>
    </div>
  )
}
