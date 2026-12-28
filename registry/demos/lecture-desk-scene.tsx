import { LectureDeskScene } from '@/components/illustrations/lecture-desk-scene'
import { Button } from '@/components/ui/button'

/** The head of a page of lecture notes. */
export function CourseNotes() {
  return (
    <header className="w-full max-w-3xl">
      <LectureDeskScene />
      <h1 className="type-display mt-8 max-w-[20ch] text-balance text-4xl">
        Signals and systems, all 24 lectures
      </h1>
      <p className="mt-3 max-w-[52ch] text-muted-foreground">
        Every board as a clean page, with the steps that were only said out loud written next to it. Marked
        parts came up in the exam.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button>Start with lecture 1</Button>
        <Button variant="outline">Download as PDF</Button>
      </div>
    </header>
  )
}
