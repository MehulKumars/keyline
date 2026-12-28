import { useState } from 'react'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'

export function DeleteInvoice() {
  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="outline" />}>Delete invoice</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete invoice 2041?</AlertDialogTitle>
          <AlertDialogDescription>
            The client’s payment link stops working. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogClose render={<Button variant="ghost" />}>Keep invoice</AlertDialogClose>
          <AlertDialogClose render={<Button variant="destructive" />}>Delete invoice</AlertDialogClose>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** For losses that are large and rare: the person types the name first. */
export function TypeTheName() {
  const [typed, setTyped] = useState('')
  const name = 'harbour-map'
  return (
    <AlertDialog onOpenChange={() => setTyped('')}>
      <AlertDialogTrigger render={<Button variant="outline" />}>Delete project</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {name}?</AlertDialogTitle>
          <AlertDialogDescription>
            Its 14 pages and every upload are removed for everyone. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <label className="grid gap-1.5 text-sm">
          <span>
            Type <span className="font-mono font-semibold">{name}</span> to confirm
          </span>
          <input
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            className="h-control-md rounded-md border border-input bg-background px-3 text-sm"
          />
        </label>
        <AlertDialogFooter>
          <AlertDialogClose render={<Button variant="ghost" />}>Keep project</AlertDialogClose>
          <AlertDialogClose render={<Button variant="destructive" />} disabled={typed !== name}>
            Delete project
          </AlertDialogClose>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
