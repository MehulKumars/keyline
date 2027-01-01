import {
  Badge,
  Button,
  ChakraProvider,
  Checkbox,
  CloseButton,
  Container,
  createListCollection,
  createToaster,
  Dialog,
  defaultSystem,
  Field,
  Flex,
  Heading,
  HStack,
  IconButton,
  Input,
  Menu,
  Portal,
  RadioGroup,
  Select,
  Stack,
  Switch,
  Table,
  Tabs,
  Toast,
  Toaster,
  Tooltip,
} from '@chakra-ui/react'
import { type FormEvent, type ReactNode, useState } from 'react'
import { orders, pickup, sizes, states } from '../data'
import { Hidden } from '../hidden'
import { More, Print } from '../icon'

const tone = { New: 'blue', Baking: 'orange', Ready: 'green', Late: 'red' }
const toaster = createToaster({ placement: 'bottom-end' })
export const Wrap = ({ children }: { children: ReactNode }) => (
  <ChakraProvider value={defaultSystem}>
    {children}
    <Portal>
      <Toaster toaster={toaster}>
        {(t) => (
          <Toast.Root>
            <Toast.Indicator />
            <Toast.Title>{t.title}</Toast.Title>
          </Toast.Root>
        )}
      </Toaster>
    </Portal>
  </ChakraProvider>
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
}) => {
  const [items] = useState(() => createListCollection({ items: of.map((s) => ({ value: s, label: s })) }))
  return (
    <Select.Root collection={items} defaultValue={[first]} name={name} width="160px">
      <Select.HiddenSelect />
      <Select.Label>{label}</Select.Label>
      <Select.Control>
        <Select.Trigger>
          <Select.ValueText />
        </Select.Trigger>
        <Select.IndicatorGroup>
          <Select.Indicator />
        </Select.IndicatorGroup>
      </Select.Control>
      <Portal>
        <Select.Positioner>
          <Select.Content>
            {items.items.map((i) => (
              <Select.Item item={i} key={i.value}>
                {i.label}
                <Select.ItemIndicator />
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Positioner>
      </Portal>
    </Select.Root>
  )
}
const Check = ({ children, name }: { children: ReactNode; name?: string }) => (
  <Checkbox.Root name={name}>
    <Checkbox.HiddenInput />
    <Checkbox.Control />
    <Checkbox.Label>{children}</Checkbox.Label>
  </Checkbox.Root>
)

function NewOrder() {
  const [open, setOpen] = useState(false)
  const [error, setError] = useState(false)
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const empty = !new FormData(e.currentTarget).get('customer')
    setError(empty)
    if (empty) return
    setOpen(false)
    toaster.create({ title: 'Order saved', type: 'success' })
  }
  return (
    <Dialog.Root open={open} onOpenChange={(e) => setOpen(e.open)}>
      <Dialog.Trigger asChild>
        <Button>New order</Button>
      </Dialog.Trigger>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content>
            <form onSubmit={save} noValidate>
              <Dialog.Header>
                <Dialog.Title>New order</Dialog.Title>
              </Dialog.Header>
              <Dialog.Body>
                <Stack gap="4">
                  <Field.Root required invalid={error}>
                    <Field.Label>
                      Customer <Field.RequiredIndicator />
                    </Field.Label>
                    <Input name="customer" />
                    <Field.ErrorText>Write who it is for.</Field.ErrorText>
                  </Field.Root>
                  <Pick label="Size" name="size" of={sizes} first="Medium" />
                  <Check name="gift">Gift wrap</Check>
                </Stack>
              </Dialog.Body>
              <Dialog.Footer>
                <Dialog.ActionTrigger asChild>
                  <Button variant="outline">Cancel</Button>
                </Dialog.ActionTrigger>
                <Button type="submit">Save order</Button>
              </Dialog.Footer>
            </form>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}

export function Screen() {
  return (
    <Container as="main" maxW="5xl" py="8">
      <Stack gap="6">
        <Flex gap="2" align="center">
          <Heading as="h1" size="3xl" mr="auto">
            Orders
          </Heading>
          <Tooltip.Root>
            <Tooltip.Trigger asChild>
              <IconButton variant="outline" aria-label="Print list">
                <Print />
              </IconButton>
            </Tooltip.Trigger>
            <Portal>
              <Tooltip.Positioner>
                <Tooltip.Content>Print the list</Tooltip.Content>
              </Tooltip.Positioner>
            </Portal>
          </Tooltip.Root>
          <NewOrder />
        </Flex>
        <Flex gap="6" align="flex-end" wrap="wrap">
          <Field.Root width="56">
            <Field.Label>Search</Field.Label>
            <Input type="search" />
          </Field.Root>
          <Pick label="Status" of={['All', ...states]} first="All" />
          <Check>Only late</Check>
          <Switch.Root>
            <Switch.HiddenInput />
            <Switch.Control />
            <Switch.Label>Compact rows</Switch.Label>
          </Switch.Root>
          <RadioGroup.Root defaultValue="Noon" aria-label="Pickup">
            <HStack gap="4">
              {pickup.map((p) => (
                <RadioGroup.Item key={p} value={p}>
                  <RadioGroup.ItemHiddenInput />
                  <RadioGroup.ItemIndicator />
                  <RadioGroup.ItemText>{p}</RadioGroup.ItemText>
                </RadioGroup.Item>
              ))}
            </HStack>
          </RadioGroup.Root>
        </Flex>
        <Tabs.Root defaultValue="open">
          <Tabs.List>
            <Tabs.Trigger value="open">Open</Tabs.Trigger>
            <Tabs.Trigger value="done">Done</Tabs.Trigger>
            <Tabs.Trigger value="archive">Archive</Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="open">
            <Table.Root>
              <Table.Header>
                <Table.Row>
                  <Table.ColumnHeader>No.</Table.ColumnHeader>
                  <Table.ColumnHeader>Customer</Table.ColumnHeader>
                  <Table.ColumnHeader>Order</Table.ColumnHeader>
                  <Table.ColumnHeader>State</Table.ColumnHeader>
                  <Table.ColumnHeader textAlign="end">Total</Table.ColumnHeader>
                  <Table.ColumnHeader>
                    <Hidden>Actions</Hidden>
                  </Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {orders.map((o) => (
                  <Table.Row key={o.id}>
                    <Table.Cell>{o.id}</Table.Cell>
                    <Table.Cell>{o.who}</Table.Cell>
                    <Table.Cell>{o.what}</Table.Cell>
                    <Table.Cell>
                      <Badge colorPalette={tone[o.state]}>{o.state}</Badge>
                    </Table.Cell>
                    <Table.Cell textAlign="end">{o.total}</Table.Cell>
                    <Table.Cell>
                      <Menu.Root>
                        <Menu.Trigger asChild>
                          <IconButton variant="ghost" size="sm" aria-label={`Actions for ${o.id}`}>
                            <More />
                          </IconButton>
                        </Menu.Trigger>
                        <Portal>
                          <Menu.Positioner>
                            <Menu.Content>
                              <Menu.Item value="edit">Edit</Menu.Item>
                              <Menu.Item value="duplicate">Duplicate</Menu.Item>
                              <Menu.Item value="delete">Delete</Menu.Item>
                            </Menu.Content>
                          </Menu.Positioner>
                        </Portal>
                      </Menu.Root>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
          </Tabs.Content>
          <Tabs.Content value="done">Nothing was picked up yet.</Tabs.Content>
          <Tabs.Content value="archive">The archive is empty.</Tabs.Content>
        </Tabs.Root>
      </Stack>
    </Container>
  )
}
