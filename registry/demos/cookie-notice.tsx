import { useState } from 'react'
import { type CookieChoice, CookieNotice } from '@/components/blocks/cookie-notice'

/** Standing in the page, as on a privacy page. In use it sits in the corner until it is answered. */
export function TwoPurposes() {
  const [choice, setChoice] = useState<CookieChoice>()
  return (
    <div className="grid justify-items-start gap-6 p-6 sm:p-10">
      <div className="panel p-5">
        <CookieNotice
          place="page"
          storageKey="keyline-demo-cookies"
          text="It helps us see which guides people finish. The site works the same if you say no."
          purposes={[
            { id: 'count', name: 'Count visits', text: 'Pages and country, on our own server, for 90 days.' },
            { id: 'video', name: 'Remember where a video stopped', text: 'On this device only.' },
          ]}
          onChoice={setChoice}
        />
      </div>
      <p role="status" className="text-muted-foreground text-sm">
        {choice
          ? `Your answer: ${Object.entries(choice)
              .map(([k, v]) => `${k} ${v ? 'yes' : 'no'}`)
              .join(', ')}`
          : ' '}
      </p>
    </div>
  )
}
