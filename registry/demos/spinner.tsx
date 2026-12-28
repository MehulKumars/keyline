import { Spinner } from '@/components/ui/spinner'

export function Sizes() {
  return (
    <div className="flex items-center gap-6 text-muted-foreground">
      <Spinner className="size-3.5" />
      <Spinner />
      <Spinner className="size-6" />
    </div>
  )
}
