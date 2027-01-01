import './style.css'
import {
  Button,
  Checkbox,
  Chip,
  Dropdown,
  FieldError,
  Form,
  Input,
  Label,
  ListBox,
  Modal,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Table,
  Tabs,
  TextField,
  Toast,
  Tooltip,
  toast,
} from '@heroui/react'
import { type ReactNode, useState } from 'react'
import { orders, pickup, sizes, states } from '../data'
import { More, Print } from '../icon'

const tone = { New: 'accent', Baking: 'warning', Ready: 'success', Late: 'danger' } as const
export const Wrap = ({ children }: { children: ReactNode }) => (
  <>
    <Toast.Provider />
    {children}
  </>
)

const Check = ({ children, name }: { children: ReactNode; name?: string }) => (
  <Checkbox name={name}>
    <Checkbox.Content>
      <Checkbox.Control>
        <Checkbox.Indicator />
      </Checkbox.Control>
      {children}
    </Checkbox.Content>
  </Checkbox>
)
const Pick = ({
  label,
  of,
  first,
  name,
}: {
  label: string
  of: readonly string[]
  first: string
  name?: string
}) => (
  <Select defaultValue={first} name={name} className="w-40">
    <Label>{label}</Label>
    <Select.Trigger>
      <Select.Value />
      <Select.Indicator />
    </Select.Trigger>
    <Select.Popover>
      <ListBox>
        {of.map((s) => (
          <ListBox.Item key={s} id={s} textValue={s}>
            {s}
            <ListBox.ItemIndicator />
          </ListBox.Item>
        ))}
      </ListBox>
    </Select.Popover>
  </Select>
)

function NewOrder() {
  const [open, setOpen] = useState(false)
  return (
    <Modal isOpen={open} onOpenChange={setOpen}>
      <Button>New order</Button>
      <Modal.Backdrop>
        <Modal.Container>
          <Modal.Dialog>
            <Form
              onSubmit={(e) => {
                e.preventDefault()
                setOpen(false)
                toast.success('Order saved')
              }}
            >
              <Modal.Header>
                <Modal.Heading>New order</Modal.Heading>
              </Modal.Header>
              <Modal.Body className="grid gap-4">
                <TextField name="customer" isRequired>
                  <Label>Customer</Label>
                  <Input />
                  <FieldError>Write who it is for.</FieldError>
                </TextField>
                <Pick label="Size" name="size" of={sizes} first="Medium" />
                <Check name="gift">Gift wrap</Check>
              </Modal.Body>
              <Modal.Footer>
                <Button slot="close" variant="tertiary">
                  Cancel
                </Button>
                <Button type="submit">Save order</Button>
              </Modal.Footer>
            </Form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  )
}

export function Screen() {
  return (
    <main className="mx-auto grid max-w-5xl gap-6 p-8">
      <header className="flex items-center gap-2">
        <h1 className="mr-auto text-3xl">Orders</h1>
        <Tooltip>
          <Button isIconOnly variant="outline" aria-label="Print list">
            <Print />
          </Button>
          <Tooltip.Content>Print the list</Tooltip.Content>
        </Tooltip>
        <NewOrder />
      </header>
      <section className="flex flex-wrap items-end gap-6">
        <TextField type="search">
          <Label>Search</Label>
          <Input />
        </TextField>
        <Pick label="Status" of={['All', ...states]} first="All" />
        <Check>Only late</Check>
        <Switch>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
          <Switch.Content>
            <Label>Compact rows</Label>
          </Switch.Content>
        </Switch>
        <RadioGroup aria-label="Pickup" defaultValue="Noon" orientation="horizontal">
          {pickup.map((p) => (
            <Radio key={p} value={p}>
              <Radio.Content>
                <Radio.Control>
                  <Radio.Indicator />
                </Radio.Control>
                {p}
              </Radio.Content>
            </Radio>
          ))}
        </RadioGroup>
      </section>
      <Tabs defaultSelectedKey="open">
        <Tabs.ListContainer>
          <Tabs.List aria-label="Orders">
            <Tabs.Tab id="open">
              Open
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="done">
              Done
              <Tabs.Indicator />
            </Tabs.Tab>
            <Tabs.Tab id="archive">
              Archive
              <Tabs.Indicator />
            </Tabs.Tab>
          </Tabs.List>
        </Tabs.ListContainer>
        <Tabs.Panel id="open">
          <Table>
            <Table.ScrollContainer>
              <Table.Content aria-label="Open orders">
                <Table.Header>
                  <Table.Column>No.</Table.Column>
                  <Table.Column isRowHeader>Customer</Table.Column>
                  <Table.Column>Order</Table.Column>
                  <Table.Column>State</Table.Column>
                  <Table.Column className="text-right">Total</Table.Column>
                  <Table.Column>
                    <span className="sr-only">Actions</span>
                  </Table.Column>
                </Table.Header>
                <Table.Body>
                  {orders.map((o) => (
                    <Table.Row key={o.id} id={o.id}>
                      <Table.Cell>{o.id}</Table.Cell>
                      <Table.Cell>{o.who}</Table.Cell>
                      <Table.Cell>{o.what}</Table.Cell>
                      <Table.Cell>
                        <Chip color={tone[o.state]}>{o.state}</Chip>
                      </Table.Cell>
                      <Table.Cell className="text-right">{o.total}</Table.Cell>
                      <Table.Cell>
                        <Dropdown>
                          <Button isIconOnly variant="ghost" size="sm" aria-label={`Actions for ${o.id}`}>
                            <More />
                          </Button>
                          <Dropdown.Popover>
                            <Dropdown.Menu>
                              {['Edit', 'Duplicate', 'Delete'].map((a) => (
                                <Dropdown.Item key={a} id={a} textValue={a}>
                                  <Label>{a}</Label>
                                </Dropdown.Item>
                              ))}
                            </Dropdown.Menu>
                          </Dropdown.Popover>
                        </Dropdown>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        </Tabs.Panel>
        <Tabs.Panel id="done">Nothing was picked up yet.</Tabs.Panel>
        <Tabs.Panel id="archive">The archive is empty.</Tabs.Panel>
      </Tabs>
    </main>
  )
}
