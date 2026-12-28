import { ClosingAction } from '@/components/blocks/closing-action'
import { buttonVariants } from '@/components/ui/button'

export function CronWatcher() {
  return (
    <ClosingAction
      title="Know when the backup did not run"
      action={
        <a href="#start" className={buttonVariants({ size: 'lg' })}>
          Watch your first job
        </a>
      }
      after="You get one line to paste at the end of your crontab entry. The first check shows up the next time the job runs."
      doubts={[
        {
          worry: 'I do not want another agent on the server',
          answer: 'There is none. The job calls a web address when it finishes, using curl.',
        },
        {
          worry: 'What if Lastrun itself is down?',
          answer: 'Your job still runs. The call gives up after five seconds.',
        },
        { worry: 'I only have three jobs', answer: 'Up to ten are free, for as long as you like.' },
        { worry: 'I might leave', answer: 'Delete the line from your crontab. Nothing else to undo.' },
      ]}
    />
  )
}

export function Short() {
  return (
    <ClosingAction
      title="Bring one boat, we will tell you what it needs"
      action={
        <a href="#visit" className={buttonVariants({ size: 'lg' })}>
          Ask for a visit
        </a>
      }
      after="Pim calls you back within two working days and comes to look. The visit is free inside 40 km."
    />
  )
}
