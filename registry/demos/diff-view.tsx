import { useState } from 'react'
import { type DiffHunk, DiffView, parsePatch } from '@/components/ui/diff-view'

const patch = `--- a/jobs/backup.ts
+++ b/jobs/backup.ts
@@ -12,7 +12,8 @@ export async function backup()
   const started = Date.now()
   const files = await list(source)
 
-  for (const file of files) await copy(file, target)
+  const changed = files.filter((file) => file.changedAt > lastRun)
+  await copyAll(changed, target, { atOnce: 4 })
 
   await report({ files: files.length, took: Date.now() - started })
 }
@@ -41,5 +42,5 @@ function report()
   if (run.files === 0) {
-    throw new Error('Nothing to copy')
+    return log('Nothing changed since the last run')
   }
   return log(run)
 }`

/** Decide on each change of an assistant. Undo brings the choice back. */
export function Review() {
  const [hunks, setHunks] = useState(() =>
    parsePatch(patch).map((h, i): DiffHunk => (i ? h : { ...h, decision: 'accepted' })),
  )
  const decide = (id: string, decision?: DiffHunk['decision']) =>
    setHunks((all) => all.map((h) => (h.id === id ? { ...h, decision } : h)))
  return (
    <div className="w-full max-w-2xl">
      <DiffView
        filename="jobs/backup.ts"
        hunks={hunks}
        onAccept={(id) => decide(id, 'accepted')}
        onReject={(id) => decide(id, 'rejected')}
        onUndo={(id) => decide(id)}
      />
    </div>
  )
}

/** Words work as well as code. Without the two functions it is only for reading. */
export function Wording() {
  return (
    <div className="w-full max-w-xl">
      <DiffView
        filename="Cancellation note"
        hunks={[
          {
            id: 'note',
            oldStart: 1,
            newStart: 1,
            lines: [
              { type: 'removed', text: 'Bookings may be cancelled in accordance with our policy.' },
              { type: 'added', text: 'You can cancel up to 24 hours before and get your money back.' },
              { type: 'same', text: 'After that the room is yours, and so is the bill.' },
            ],
          },
        ]}
      />
    </div>
  )
}
