import { FeatureIndex } from '@/components/blocks/feature-index'
import { Kbd } from '@/components/ui/kbd'

export function MapEditor() {
  return (
    <FeatureIndex
      title="Everything Flagstone does"
      intro="A map editor for tabletop games. If something you need is not on this list, it does not do it yet."
      groups={[
        {
          title: 'Drawing',
          items: [
            { name: 'Rooms', detail: 'Drag a box, and walls and corners join up by themselves' },
            { name: 'Caves', detail: 'One brush, with an edge that stays rough at every zoom' },
            {
              name: 'Doors',
              detail: 'Drop one on a wall and the wall opens. Secret doors stay off player maps',
            },
            { name: 'Grid', detail: 'Squares, hexes or none. Changes without redrawing' },
            {
              name: 'Undo',
              detail: (
                <>
                  Every step since you opened the file, with <Kbd>Ctrl Z</Kbd>
                </>
              ),
            },
            { name: 'Stairs', detail: 'Linked to the floor above, so clicking takes you there' },
          ],
        },
        {
          title: 'Playing',
          items: [
            { name: 'Fog', detail: 'Covers the map until you uncover a room' },
            { name: 'Second screen', detail: 'Players see their view, you see yours with the notes' },
            { name: 'Light', detail: 'Torches and lanterns, blocked by walls' },
            { name: 'Pins', detail: 'A name and a note on any square' },
          ],
        },
        {
          title: 'Printing',
          items: [
            {
              name: 'To scale',
              detail: 'One inch per square, cut into A4 or Letter with marks for the tape',
            },
            { name: 'Ink saver', detail: 'Turns filled rock into thin hatching' },
          ],
        },
        {
          title: 'Files',
          items: [
            { name: 'Plain files', detail: 'One map is one JSON file on your disk. No account' },
            { name: 'Export', detail: 'PNG, SVG, PDF and Universal VTT' },
            { name: 'Import', detail: 'Tiled maps, and any picture as a layer to trace' },
          ],
        },
      ]}
    />
  )
}
