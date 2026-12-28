import { HowItWorks } from '@/components/blocks/how-it-works'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'
import { cn } from '@/lib/cn'

const NIGHTS = [38, 41, 36, 44, 40, 39, 52, 43, 41, 45, 47, 42, 44, 61, 46, 48, 45, 49, 47, 0]

function Runs() {
  return (
    <div className="panel p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6">
        <p className="font-semibold">nightly-backup</p>
        <p className="text-muted-foreground text-sm">Last 20 nights</p>
      </div>
      <div className="mt-5 flex h-24 items-end gap-1 sm:gap-1.5" aria-hidden="true">
        {NIGHTS.map((n, i) => (
          <span
            key={i}
            style={{ height: n ? `${n * 1.5}%` : '100%' }}
            className={cn('flex-1 rounded-xs', n ? 'bg-brand' : 'border border-destructive border-dashed')}
          />
        ))}
      </div>
      <p className="mt-4 text-sm">
        Usually runs for about four and a half minutes.{' '}
        <span className="font-medium text-destructive-text">Did not start last night.</span>
      </p>
    </div>
  )
}

function Message() {
  return (
    <div className="panel grid gap-4 p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-6">
        <p className="font-semibold">nightly-backup did not run</p>
        <p className="shrink-0 text-muted-foreground text-sm">03:15</p>
      </div>
      <p className="max-w-[52ch] text-muted-foreground">
        It was due at 03:00 on db-2, and we waited 15 minutes. The last good run was on Monday at 03:00 and
        took 4 min 41 s. Nothing else on db-2 is late.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm">
          Ask again in an hour
        </Button>
        <Button variant="ghost" size="sm">
          Pause this job
        </Button>
      </div>
    </div>
  )
}

export function CronWatcher() {
  return (
    <HowItWorks
      title="It listens for silence"
      steps={[
        {
          title: 'Add one line to the job',
          body: 'The job calls its own address when it ends well. Nothing is installed, and the job does not wait for an answer.',
          picture: (
            <CodeBlock
              filename="crontab -e"
              defaultWrap
              code={
                '0 3 * * * /usr/local/bin/backup.sh \\\n  && curl -m 5 https://lastrun.example/nightly-backup'
              }
            />
          ),
        },
        {
          title: 'Lastrun learns the rhythm',
          body: 'After three runs it knows when the job is due and how long it takes. You can also paste the schedule and skip the wait.',
          picture: <Runs />,
        },
        {
          title: 'You hear about the night it stays quiet',
          body: 'One message, to email, Slack or a phone, with what it knows. It does not write again until something changes.',
          picture: <Message />,
        },
      ]}
    />
  )
}
