import '@mantine/core/styles.css'
import '@mantine/notifications/styles.css'
import {
  ActionIcon,
  Badge,
  Button,
  Checkbox,
  Container,
  createTheme,
  Group,
  MantineProvider,
  Menu,
  Modal,
  Radio,
  Select,
  Stack,
  Switch,
  Table,
  Tabs,
  TextInput,
  Title,
  Tooltip,
} from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { Notifications, notifications } from '@mantine/notifications'
import { type FormEvent, type ReactNode, useState } from 'react'
import { orders, pickup, sizes, states } from '../data'
import { Hidden } from '../hidden'
import { More, Print } from '../icon'

const theme = createTheme({})
const tone = { New: 'blue', Baking: 'yellow', Ready: 'green', Late: 'red' }
export const Wrap = ({ children }: { children: ReactNode }) => (
  <MantineProvider theme={theme}>
    <Notifications />
    {children}
  </MantineProvider>
)

function NewOrder() {
  const [open, { open: show, close }] = useDisclosure(false)
  const [error, setError] = useState<string>()
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!new FormData(e.currentTarget).get('customer')) return setError('Write who it is for.')
    setError(undefined)
    close()
    notifications.show({ message: 'Order saved', color: 'green' })
  }
  return (
    <>
      <Button onClick={show}>New order</Button>
      <Modal opened={open} onClose={close} title="New order">
        <form onSubmit={save} noValidate>
          <Stack>
            <TextInput label="Customer" name="customer" required error={error} />
            <Select label="Size" name="size" data={sizes} defaultValue="Medium" allowDeselect={false} />
            <Checkbox label="Gift wrap" name="gift" />
            <Group justify="flex-end">
              <Button variant="default" onClick={close}>
                Cancel
              </Button>
              <Button type="submit">Save order</Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </>
  )
}

export function Screen() {
  return (
    <Container component="main" size="lg" py="xl">
      <Stack gap="lg">
        <Group>
          <Title order={1} mr="auto">
            Orders
          </Title>
          <Tooltip label="Print the list">
            <ActionIcon variant="default" size="lg" aria-label="Print list">
              <Print />
            </ActionIcon>
          </Tooltip>
          <NewOrder />
        </Group>
        <Group align="flex-end" gap="lg">
          <TextInput label="Search" type="search" />
          <Select label="Status" data={['All', ...states]} defaultValue="All" allowDeselect={false} />
          <Checkbox label="Only late" />
          <Switch label="Compact rows" />
          <Radio.Group aria-label="Pickup" defaultValue="Noon">
            <Group>
              {pickup.map((p) => (
                <Radio key={p} value={p} label={p} />
              ))}
            </Group>
          </Radio.Group>
        </Group>
        <Tabs defaultValue="open">
          <Tabs.List>
            <Tabs.Tab value="open">Open</Tabs.Tab>
            <Tabs.Tab value="done">Done</Tabs.Tab>
            <Tabs.Tab value="archive">Archive</Tabs.Tab>
          </Tabs.List>
          <Tabs.Panel value="open">
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>No.</Table.Th>
                  <Table.Th>Customer</Table.Th>
                  <Table.Th>Order</Table.Th>
                  <Table.Th>State</Table.Th>
                  <Table.Th ta="right">Total</Table.Th>
                  <Table.Th>
                    <Hidden>Actions</Hidden>
                  </Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {orders.map((o) => (
                  <Table.Tr key={o.id}>
                    <Table.Td>{o.id}</Table.Td>
                    <Table.Td>{o.who}</Table.Td>
                    <Table.Td>{o.what}</Table.Td>
                    <Table.Td>
                      <Badge color={tone[o.state]} variant="light">
                        {o.state}
                      </Badge>
                    </Table.Td>
                    <Table.Td ta="right">{o.total}</Table.Td>
                    <Table.Td>
                      <Menu>
                        <Menu.Target>
                          <ActionIcon variant="subtle" color="gray" aria-label={`Actions for ${o.id}`}>
                            <More />
                          </ActionIcon>
                        </Menu.Target>
                        <Menu.Dropdown>
                          <Menu.Item>Edit</Menu.Item>
                          <Menu.Item>Duplicate</Menu.Item>
                          <Menu.Item>Delete</Menu.Item>
                        </Menu.Dropdown>
                      </Menu>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </Tabs.Panel>
          <Tabs.Panel value="done">Nothing was picked up yet.</Tabs.Panel>
          <Tabs.Panel value="archive">The archive is empty.</Tabs.Panel>
        </Tabs>
      </Stack>
    </Container>
  )
}
