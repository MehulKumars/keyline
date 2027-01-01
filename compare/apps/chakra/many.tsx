import { Badge, Button, Checkbox, Table } from '@chakra-ui/react'
import { make } from '../data'

const tone = { New: 'blue', Baking: 'orange', Ready: 'green', Late: 'red' }
const many = make(500)
export const Many = ({ turn }: { turn: number }) => (
  <Table.Root>
    <Table.Body>
      {many.map((o) => (
        <Table.Row key={o.id}>
          <Table.Cell>
            <Checkbox.Root checked={turn % 2 === 1}>
              <Checkbox.HiddenInput aria-label={o.id} />
              <Checkbox.Control />
            </Checkbox.Root>
          </Table.Cell>
          <Table.Cell>{o.who}</Table.Cell>
          <Table.Cell>
            <Badge colorPalette={tone[o.state]}>{turn % 2 ? 'Seen' : o.state}</Badge>
          </Table.Cell>
          <Table.Cell>
            <Button variant="outline" size="xs">
              Open
            </Button>
          </Table.Cell>
        </Table.Row>
      ))}
    </Table.Body>
  </Table.Root>
)
