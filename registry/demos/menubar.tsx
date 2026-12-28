import { useState } from 'react'
import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from '@/components/ui/menubar'

/** A map editor for tabletop games. */
export function MapEditor() {
  const [grid, setGrid] = useState(true)
  const [fog, setFog] = useState(false)
  return (
    <div className="flex w-full max-w-2xl items-center border-b pb-1.5">
      <Menubar aria-label="Map editor">
        <MenubarMenu>
          <MenubarTrigger>Map</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              New map <MenubarShortcut>Ctrl N</MenubarShortcut>
            </MenubarItem>
            <MenubarItem>
              Open <MenubarShortcut>Ctrl O</MenubarShortcut>
            </MenubarItem>
            <MenubarSub>
              <MenubarSubTrigger>Export as</MenubarSubTrigger>
              <MenubarSubContent>
                <MenubarItem>Picture for the table</MenubarItem>
                <MenubarItem>PDF to print, A4 tiles</MenubarItem>
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            <MenubarItem variant="destructive">Delete map</MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            <MenubarItem>
              Undo <MenubarShortcut>Ctrl Z</MenubarShortcut>
            </MenubarItem>
            <MenubarItem disabled>
              Redo <MenubarShortcut>Ctrl Shift Z</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem checked={grid} onCheckedChange={setGrid}>
              Grid <MenubarShortcut>G</MenubarShortcut>
            </MenubarCheckboxItem>
            <MenubarCheckboxItem checked={fog} onCheckedChange={setFog}>
              Fog for players
            </MenubarCheckboxItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
    </div>
  )
}
