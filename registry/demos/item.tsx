import { DotsThreeIcon, FileTextIcon } from '@phosphor-icons/react'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemMeta,
  ItemTitle,
} from '@/components/ui/item'

export function Members() {
  return (
    <ItemGroup className="max-w-md">
      {[
        ['Priya Raman', 'priya@harbour.example', 'Owner'],
        ['Tomás Ibarra', 'tomas@harbour.example', 'Editor'],
        ['Konstantina Papadopoulou-Whitfield', 'konstantina.papadopoulou@harbour.example', 'Viewer'],
      ].map(([name, mail, role]) => (
        <Item key={mail}>
          <ItemMedia>
            <Avatar name={name as string} />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{name}</ItemTitle>
            <ItemDescription className="truncate">{mail}</ItemDescription>
          </ItemContent>
          <ItemMeta>{role}</ItemMeta>
          <ItemActions>
            <Button variant="ghost" size="icon-sm" aria-label={`More for ${name}`}>
              <DotsThreeIcon weight="bold" />
            </Button>
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  )
}

export function Links() {
  return (
    <ItemGroup className="max-w-md">
      <Item render={<a href="#brief" />}>
        <ItemMedia>
          <FileTextIcon />
        </ItemMedia>
        <ItemContent>
          <ItemTitle>Site brief</ItemTitle>
          <ItemDescription>What the client wants, and the three things they ruled out.</ItemDescription>
        </ItemContent>
        <ItemMeta>2 days ago</ItemMeta>
      </Item>
    </ItemGroup>
  )
}

/** Rows that are read, not scanned: the text runs to a few lines, with who and when under it. */
export function Comments() {
  return (
    <ItemGroup className="max-w-xl">
      {[
        [
          'The north slip is shorter than the drawing says',
          'I measured it twice at low water. There is room for a hull of eight metres, not nine, unless the winch post moves back towards the shed.',
          'Priya Raman, yesterday, 4 replies',
        ],
        [
          'Tide table for April is in',
          'Springs fall on the 2nd and the 17th. I have pencilled both launches onto the 17th.',
          'Tomás Ibarra, 12 March',
        ],
      ].map(([title, body, meta]) => (
        <Item key={title} variant="comfortable">
          <ItemContent>
            <ItemTitle>{title}</ItemTitle>
            <ItemDescription>{body}</ItemDescription>
            <ItemMeta>{meta}</ItemMeta>
          </ItemContent>
          <ItemActions>
            <Button variant="ghost" size="icon-sm" aria-label={`More for ${title}`}>
              <DotsThreeIcon weight="bold" />
            </Button>
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  )
}
