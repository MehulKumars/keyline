import '@radix-ui/themes/styles.css'
import { Badge, Button, Checkbox, Table } from '@radix-ui/themes'
import { make } from '../data'

const tone = { New: 'blue', Baking: 'orange', Ready: 'green', Late: 'red' } as const
const many = make(500)
export const Many = ({ turn }: { turn: number }) => (
  <Table.Root>
    <Table.Body>
      {many.map((o) => (
        <Table.Row key={o.id}>
          <Table.Cell>
            <Checkbox aria-label={o.id} checked={turn % 2 === 1} />
          </Table.Cell>
          <Table.Cell>{o.who}</Table.Cell>
          <Table.Cell>
            <Badge color={tone[o.state]}>{turn % 2 ? 'Seen' : o.state}</Badge>
          </Table.Cell>
          <Table.Cell>
            <Button variant="outline" size="1">
              Open
            </Button>
          </Table.Cell>
        </Table.Row>
      ))}
    </Table.Body>
  </Table.Root>
)
