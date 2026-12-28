import { Badge } from '@/components/ui/badge'
import { type LoanState, states } from '../content'

export function State({ is }: { is: LoanState }) {
  return <Badge variant={states[is].tone}>{states[is].word}</Badge>
}

const format = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
export const day = (date: string) => format.format(new Date(date))
