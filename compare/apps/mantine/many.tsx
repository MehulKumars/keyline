import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'
import { Badge, Button, Checkbox, Table } from '@mantine/core'
import { make } from '../data'

const tone = { New: 'blue', Baking: 'yellow', Ready: 'green', Late: 'red' }
const many = make(500)
export const Many = ({ turn }: { turn: number }) => (
  <Table>
    <Table.Tbody>
      {many.map((o) => (
        <Table.Tr key={o.id}>
          <Table.Td>
            <Checkbox aria-label={o.id} checked={turn % 2 === 1} readOnly />
          </Table.Td>
          <Table.Td>{o.who}</Table.Td>
          <Table.Td>
            <Badge color={tone[o.state]} variant="light">
              {turn % 2 ? 'Seen' : o.state}
            </Badge>
          </Table.Td>
          <Table.Td>
            <Button variant="default" size="xs">
              Open
            </Button>
          </Table.Td>
        </Table.Tr>
      ))}
    </Table.Tbody>
  </Table>
)
