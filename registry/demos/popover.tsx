import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from '@/components/ui/popover'

export function RenameBoard() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>Rename board</PopoverTrigger>
      <PopoverContent>
        <div className="grid gap-1">
          <PopoverTitle>Rename board</PopoverTitle>
          <PopoverDescription>Everyone on the team sees the new name.</PopoverDescription>
        </div>
        <input
          aria-label="Board name"
          defaultValue="Spring menu"
          className="h-control-md rounded-md border border-input bg-background px-3"
        />
        <div className="flex justify-end gap-2">
          <PopoverClose render={<Button variant="ghost" size="sm" />}>Cancel</PopoverClose>
          <PopoverClose render={<Button size="sm" />}>Rename</PopoverClose>
        </div>
      </PopoverContent>
    </Popover>
  )
}
