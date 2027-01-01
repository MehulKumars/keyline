import './style.css'
import { Button, Checkbox, Chip, Table } from '@heroui/react'
import { make } from '../data'

const tone = { New: 'accent', Baking: 'warning', Ready: 'success', Late: 'danger' } as const
const many = make(500)
export const Many = ({ turn }: { turn: number }) => (
  <Table>
    <Table.ScrollContainer>
      <Table.Content aria-label="Orders">
        <Table.Header>
          <Table.Column>Seen</Table.Column>
          <Table.Column isRowHeader>Customer</Table.Column>
          <Table.Column>State</Table.Column>
          <Table.Column>Open</Table.Column>
        </Table.Header>
        <Table.Body dependencies={[turn]}>
          {many.map((o) => (
            <Table.Row key={o.id} id={o.id}>
              <Table.Cell>
                <Checkbox aria-label={o.id} isSelected={turn % 2 === 1}>
                  <Checkbox.Content>
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                  </Checkbox.Content>
                </Checkbox>
              </Table.Cell>
              <Table.Cell>{o.who}</Table.Cell>
              <Table.Cell>
                <Chip color={tone[o.state]}>{turn % 2 ? 'Seen' : o.state}</Chip>
              </Table.Cell>
              <Table.Cell>
                <Button variant="outline" size="sm">
                  Open
                </Button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Content>
    </Table.ScrollContainer>
  </Table>
)
