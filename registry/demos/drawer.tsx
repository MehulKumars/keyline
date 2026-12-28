import { Button } from '@/components/ui/button'
import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'

export function ShareRide() {
  return (
    <Drawer>
      <DrawerTrigger render={<Button variant="outline" />}>Share ride</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Share this ride</DrawerTitle>
          <DrawerDescription>Anyone with the link can follow you until you arrive.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <Button size="lg">Copy link</Button>
          <DrawerClose render={<Button variant="ghost" size="lg" />}>Not now</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}

const stops = Array.from({ length: 16 }, (_, i) => `Stop ${i + 1}`)

/** Rests at about half height. Drag up for the whole list, down to close. */
export function SnapPoints() {
  return (
    <Drawer snapPoints={[0.55, 1]}>
      <DrawerTrigger render={<Button variant="outline" />}>See all stops</DrawerTrigger>
      <DrawerContent full>
        <DrawerHeader>
          <DrawerTitle>Line 4 to the harbour</DrawerTitle>
          <DrawerDescription>16 stops, next tram in 3 minutes</DrawerDescription>
        </DrawerHeader>
        <DrawerBody>
          <ul className="divide-y text-sm">
            {stops.map((stop) => (
              <li key={stop} className="py-3">
                {stop}
              </li>
            ))}
          </ul>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  )
}
