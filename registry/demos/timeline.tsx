import { CheckCircleIcon, WarningCircleIcon } from '@phosphor-icons/react'
import { Timeline, TimelineItem } from '@/components/ui/timeline'

export function Deploys() {
  return (
    <Timeline className="max-w-md">
      <TimelineItem
        title="Deploy finished"
        time="Today, 09:14"
        tone="success"
        icon={<CheckCircleIcon weight="bold" />}
      >
        Version 2.8.1 is serving all traffic.
      </TimelineItem>
      <TimelineItem
        title="Tests failed once"
        time="Today, 09:02"
        tone="destructive"
        icon={<WarningCircleIcon weight="bold" />}
      >
        The checkout test timed out and passed on the second run.
      </TimelineItem>
      <TimelineItem title="Aiko merged the pricing page" time="Yesterday, 18:40" />
      <TimelineItem title="Branch opened" time="Monday, 11:05" />
    </Timeline>
  )
}
