import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export function Confirm() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Archive project</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Archive “Harbour map”?</DialogTitle>
          <DialogDescription>
            It leaves your project list and its links stop working. You can bring it back from Settings at any
            time.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>Keep it</DialogClose>
          <DialogClose render={<Button />}>Archive project</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
