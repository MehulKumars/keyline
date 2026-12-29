import { ClosingAction } from '@/components/blocks/closing-action'
import { FeatureIndex } from '@/components/blocks/feature-index'
import { Button } from '@/components/ui/button'
import { Keyboard } from './keyboard'
import { LiveApp } from './live-app'
import { PassIt } from './pass-it'
import { FourQuestions } from './questions'
import { Relay } from './relay'
import { OpenApp } from './site-frame'

const wrap = 'mx-auto w-full max-w-7xl px-4 sm:px-6'

export function Home() {
  return (
    <>
      <section className={`${wrap} pt-10 sm:pt-16`}>
        <div className="grid items-end gap-x-16 gap-y-7 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <h1 className="type-display wide text-4xl leading-none sm:text-6xl xl:text-7xl">
            Every issue is in somebody’s hands
          </h1>
          <div className="grid gap-5">
            <p className="max-w-prose text-lg text-muted-foreground">
              Baton is an issue tracker for software teams. It shows who has the work, how long they have had
              it, and who gets it next.
            </p>
            <div className="flex flex-wrap gap-2">
              <OpenApp />
              <Button variant="outline" nativeButton={false} render={<a href="#passing">How it works</a>} />
            </div>
          </div>
        </div>
        <Relay
          draw
          open
          className="pt-10 pb-10 sm:pt-14"
          legs={[
            { who: null, days: 1, did: 'Three people rang about it on Saturday.' },
            { who: 'ed', days: 2, did: 'Says how big it is.' },
            { who: 'nb', days: 4, did: 'Asks the questions in a better order.' },
            { who: 'kr', days: 3, did: 'Writes the code. Has it now.' },
          ]}
        />
        <LiveApp />
      </section>

      <section id="passing" className={`${wrap} scroll-mt-20 pt-24 sm:pt-36`}>
        <h2 className="type-display wide max-w-4xl text-3xl sm:text-5xl">
          Work does not get stuck. It gets put down.
        </h2>
        <p className="max-w-prose pt-5 pb-10 text-lg text-muted-foreground">
          Most trackers tell you the status. Baton also remembers every pair of hands an issue went through,
          and for how long. Pass this one around and watch the line.
        </p>
        <PassIt />
      </section>

      <section aria-labelledby="questions" className={`${wrap} pt-24 sm:pt-36`}>
        <h2 id="questions" className="type-display wide max-w-4xl pb-10 text-3xl sm:text-5xl">
          Four questions you no longer need a meeting for
        </h2>
        <FourQuestions />
      </section>

      <section id="keyboard" className={`${wrap} scroll-mt-20 pt-24 sm:pt-36`}>
        <Keyboard />
      </section>

      <section className={`${wrap} pt-24 sm:pt-36`}>
        <FeatureIndex
          title="What is in it"
          intro="All of this works in the app now. Nothing on this list is a plan."
          groups={[
            {
              title: 'Issues',
              items: [
                {
                  name: 'List and board',
                  detail: 'Grouped by status, person, priority, project, label, cycle or team.',
                },
                {
                  name: 'Parts and links',
                  detail: 'An issue can be part of another, wait for one, or be a copy of one.',
                },
                {
                  name: 'Filters and views',
                  detail: 'Eleven fields, each with “is” and “is not”, kept under a name.',
                },
                { name: 'Many at once', detail: 'Select with X and Shift, then change them all.' },
              ],
            },
            {
              title: 'Passing on',
              items: [
                {
                  name: 'The trail',
                  detail: 'Everyone who had it and for how long, in every row and on every card.',
                },
                { name: 'A word with it', detail: 'Say what is left when you pass something on.' },
                {
                  name: 'Held too long',
                  detail: 'You say how many days are long. The list shows what is older.',
                },
              ],
            },
            {
              title: 'New work',
              items: [
                {
                  name: 'Its own door',
                  detail: 'Support, alarms and email wait there until someone says yes.',
                },
                { name: 'Three keys', detail: 'Take it in, say no, or “we have that already”.' },
              ],
            },
            {
              title: 'Planning',
              items: [
                {
                  name: 'Cycles',
                  detail: 'Two weeks, a burn-up chart, and one sentence that says how it will end.',
                },
                {
                  name: 'Projects',
                  detail: 'Milestones, updates with a health, and the hands it went through.',
                },
                {
                  name: 'Roadmap',
                  detail: 'Months, quarters or the year. Bars move by hand or by arrow key.',
                },
                { name: 'Insights', detail: 'Four questions, answered in words first and drawn below.' },
              ],
            },
            {
              title: 'Reading',
              items: [
                {
                  name: 'Inbox',
                  detail: 'One row for each issue, however much happened to it. Later is a key.',
                },
                { name: 'Beside the list', detail: 'Press I and read issues while you go down the rows.' },
                { name: 'Comments', detail: 'With @ for people, # for issues, and quick answers.' },
              ],
            },
            {
              title: 'Yours',
              items: [
                { name: 'Undo', detail: 'Ctrl Z takes back the last forty changes, whatever they were.' },
                { name: 'In and out', detail: 'Issues come in from a CSV file and go out as one.' },
                { name: 'Light and dark', detail: 'Or whatever your computer does.' },
              ],
            },
          ]}
        />
      </section>

      <ClosingAction
        className="mt-24 sm:mt-36"
        title="See who has it"
        action={<OpenApp size="lg" />}
        after="It opens with the work of a sample team. What you change stays in your browser."
      />
    </>
  )
}
