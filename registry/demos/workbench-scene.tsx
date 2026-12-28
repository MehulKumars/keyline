import { WorkbenchScene } from '@/components/illustrations/workbench-scene'
import { Button } from '@/components/ui/button'

/** The head of a tool library, where people borrow a plane for the weekend. */
export function ToolLibrary() {
  return (
    <header className="w-full max-w-3xl">
      <WorkbenchScene />
      <h1 className="type-display mt-8 max-w-[18ch] text-balance text-4xl">
        Borrow the plane, keep the shelf
      </h1>
      <p className="mt-3 max-w-[52ch] text-muted-foreground">
        212 hand tools for everyone in Holm Street. Take one for a week, bring it back clean, and tell us if
        it needs sharpening.
      </p>
      <Button className="mt-6">See what is in today</Button>
    </header>
  )
}
