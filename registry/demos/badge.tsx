import { Badge } from '@/components/ui/badge'

export function Statuses() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>Draft</Badge>
      <Badge variant="brand">New</Badge>
      <Badge variant="success" dot>
        Live
      </Badge>
      <Badge variant="warning" dot>
        Degraded
      </Badge>
      <Badge variant="destructive">Payment failed</Badge>
      <Badge variant="info">In review</Badge>
      <Badge>1,284,002</Badge>
    </div>
  )
}
