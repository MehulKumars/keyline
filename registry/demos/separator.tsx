import { Separator } from '@/components/ui/separator'

export function Sections() {
  return (
    <div className="grid max-w-xs gap-3 text-sm">
      <p className="font-medium">kiln-scheduler</p>
      <Separator />
      <div className="flex h-5 items-center gap-3 text-muted-foreground">
        <span>TypeScript</span>
        <Separator orientation="vertical" />
        <span>MIT</span>
        <Separator orientation="vertical" />
        <span>Updated today</span>
      </div>
    </div>
  )
}
