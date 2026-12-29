import { TableOfContents } from '@/components/blocks/table-of-contents'
import { Link } from '@/components/ui/link'

/** Replace with the text your lawyer wrote. The short versions are yours to write. */
const content = {
  name: 'Kiln Queue',
  title: 'Terms of use',
  intro: 'Each clause has a short version in plain words. The full text is what counts.',
  valid: { date: '2026-12-01', text: '1 December 2026' },
  changes: [
    {
      date: '1 December 2026',
      clause: 'paying',
      what: 'You can ask for your money back for 30 days. It was 14.',
    },
    { date: '4 May 2026', clause: 'your-data', what: 'We say where the servers are, and who runs them.' },
    { date: '10 January 2026', what: 'First version.' },
  ],
  clauses: [
    {
      id: 'who',
      title: 'Who this is between',
      short: 'You and us. If you sign up for a studio, you also speak for the studio.',
      text: [
        'These terms are an agreement between you and Kiln Queue (“we”, “us”), the maker of the service of the same name. By opening an account you accept them.',
        'If you open an account on behalf of a studio, school or other organisation, you confirm that you are allowed to accept these terms for it. In that case “you” means that organisation as well.',
      ],
    },
    {
      id: 'service',
      title: 'What the service does, and does not do',
      short: 'It books and watches. It never controls a kiln, so never leave one alone because of us.',
      text: [
        'The service lets members of a studio book space in a kiln, records firings, and can send a message when readings from a connected sensor meet a condition you set.',
        'The service does not control, switch or limit any kiln. Messages can be late or fail to arrive for reasons outside our control, such as a lost connection. You must not rely on them for the safety of people or property, and you remain responsible for supervising each firing.',
      ],
    },
    {
      id: 'account',
      title: 'Your account',
      short: 'Keep your password to yourself, and tell us quickly if someone else has it.',
      text: [
        'You are responsible for what happens under your account. Choose a password you do not use elsewhere, and do not share it.',
        'If you think someone else has used your account, tell us without delay so that we can close the way in. You are not responsible for use that takes place after you have told us.',
      ],
    },
    {
      id: 'paying',
      title: 'Paying',
      short: 'You pay ahead, by month or by year. Changed your mind? 30 days, all of it back.',
      text: [
        'Paid plans are charged in advance for each month or year, at the price shown when you chose the plan. Taxes are added where the law requires it.',
        'You may ask for a full refund of the most recent payment within 30 days of making it. We return the money by the way it was paid, within 14 days of your request.',
        'If a payment fails, we tell you and try again for 14 days. After that the studio continues on the free plan. Nothing is deleted for this reason.',
      ],
    },
    {
      id: 'your-data',
      title: 'Your data',
      short: 'It stays yours. We keep it in the EU, and you can take it with you at any time.',
      text: [
        'You keep all rights to what you and your members put into the service. You allow us to store, copy and show it only as far as needed to run the service for you.',
        'Data is stored on servers in the European Union. You can export firing logs, bookings and bills at any time, on every plan.',
      ],
    },
    {
      id: 'ending',
      title: 'Ending it',
      short: 'You can leave any day. We need a real reason, and give you 60 days.',
      text: [
        'You may close your account at any time in its settings. We delete your data 30 days later, except records the law tells us to keep.',
        'We may end this agreement with 60 days’ notice, or at once if you use the service to harm others or break the law. If we end it without such a cause, we return what you paid for the time that is left.',
      ],
    },
    {
      id: 'changes',
      title: 'Changing these terms',
      short: 'We write to you 30 days before, and list every change at the top of this page.',
      text: [
        'We may change these terms. We send the change to the address of your account at least 30 days before it takes effect, and record it on this page with its date.',
        'If you do not agree, you may close your account before that day and we return what you paid for the time that is left.',
      ],
    },
  ],
  contact: 'terms@example.com',
}

export function LegalPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="mx-auto w-full max-w-[var(--page-width,72rem)] px-4 py-6 sm:px-6">
        <a href="/" className="rounded-sm font-semibold text-lg">
          {content.name}
        </a>
      </header>

      <main>
        <div className="mx-auto grid w-full max-w-[var(--page-width,72rem)] gap-x-16 gap-y-8 px-4 pt-8 pb-12 sm:px-6 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <h1 className="type-display text-5xl">{content.title}</h1>
            <p className="mt-3">
              Valid from <time dateTime={content.valid.date}>{content.valid.text}</time>
            </p>
            <p className="mt-5 max-w-[46ch] text-muted-foreground">{content.intro}</p>
          </div>
          <section>
            <h2 className="font-semibold">What changed, and when</h2>
            <ol className="mt-3 border-t text-sm">
              {content.changes.map((c) => (
                <li key={c.date} className="grid gap-x-6 border-b py-3 sm:grid-cols-[9rem_minmax(0,1fr)]">
                  <span className="text-muted-foreground tabular-nums">{c.date}</span>
                  <span>{c.clause ? <Link href={`#${c.clause}`}>{c.what}</Link> : c.what}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="mx-auto grid w-full max-w-[var(--page-width,72rem)] gap-x-12 px-4 pb-24 sm:px-6 lg:grid-cols-[12rem_minmax(0,1fr)]">
          <TableOfContents
            items={content.clauses.map((c) => ({ id: c.id, label: c.title }))}
            className="lg:sticky lg:top-10 lg:self-start lg:pt-10"
          />
          <div>
            {content.clauses.map((c) => (
              <section
                key={c.id}
                aria-labelledby={c.id}
                className="grid gap-x-12 gap-y-4 border-t py-10 first:border-t-0 md:grid-cols-[minmax(0,1fr)_16rem]"
              >
                <h2 id={c.id} className="scroll-mt-16 font-semibold text-xl md:col-span-2 lg:scroll-mt-10">
                  {c.title}
                </h2>
                {/* First on a phone, beside the text on a wide screen. */}
                <p className="font-medium md:order-last">
                  <span className="block font-normal text-muted-foreground text-sm">In short</span>
                  {c.short}
                </p>
                <div className="grid max-w-[65ch] content-start gap-4">
                  {c.text.map((t) => (
                    <p key={t}>{t}</p>
                  ))}
                </div>
              </section>
            ))}
            <p className="border-t pt-8 text-muted-foreground">
              A question about any of this? Write to{' '}
              <Link href={`mailto:${content.contact}`}>{content.contact}</Link>.
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
