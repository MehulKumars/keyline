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
