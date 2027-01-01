import '@radix-ui/themes/styles.css'
import {
  Badge,
  Button,
  Checkbox,
  Container,
  Dialog,
  DropdownMenu,
  Flex,
  Heading,
  IconButton,
  RadioGroup,
  Select,
  Switch,
  Table,
  Tabs,
  Text,
  TextField,
  Theme,
  Tooltip,
} from '@radix-ui/themes'
import { type FormEvent, type ReactNode, useState } from 'react'
import { Toaster, toast } from 'sonner'
import { orders, pickup, sizes, states } from '../data'
import { Hidden } from '../hidden'
import { More, Print } from '../icon'

const tone = { New: 'blue', Baking: 'orange', Ready: 'green', Late: 'red' } as const
/** Radix Themes has no toast. Sonner is what most people put beside it. */
export const Wrap = ({ children }: { children: ReactNode }) => (
  <Theme>
    {children}
    <Toaster />
  </Theme>
)

const Pick = ({
  id,
  label,
  of,
  first,
  name,
}: {
  id: string
  label: string
  of: readonly string[]
  first: string
  name?: string
}) => (
  <Flex direction="column" gap="1">
    <Text as="label" size="2" htmlFor={id}>
      {label}
    </Text>
    <Select.Root defaultValue={first} name={name}>
      <Select.Trigger id={id} />
      <Select.Content>
        {of.map((s) => (
          <Select.Item key={s} value={s}>
            {s}
          </Select.Item>
        ))}
      </Select.Content>
    </Select.Root>
  </Flex>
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
    toast.success('Order saved')
  }
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger>
        <Button>New order</Button>
      </Dialog.Trigger>
      <Dialog.Content maxWidth="420px" aria-describedby={undefined}>
        <form onSubmit={save} noValidate>
          <Dialog.Title>New order</Dialog.Title>
          <Flex direction="column" gap="3">
            {/* biome-ignore lint/a11y/noLabelWithoutControl: the field inside is the control */}
            <label>
              <Text size="2">Customer</Text>
              <TextField.Root
                name="customer"
                required
                aria-invalid={error}
                aria-describedby={error ? 'customer-error' : undefined}
              />
            </label>
            {error && (
              <Text id="customer-error" color="red" size="2" role="alert">
                Write who it is for.
              </Text>
            )}
            <Pick id="size" name="size" label="Size" of={sizes} first="Medium" />
            <Text as="label" size="2">
              <Checkbox name="gift" /> Gift wrap
            </Text>
          </Flex>
          <Flex gap="3" mt="4" justify="end">
            <Dialog.Close>
              <Button type="button" variant="soft" color="gray">
                Cancel
              </Button>
            </Dialog.Close>
            <Button type="submit">Save order</Button>
          </Flex>
        </form>
      </Dialog.Content>
    </Dialog.Root>
  )
}

export function Screen() {
  return (
    <Container asChild p="6">
      <main>
        <Flex direction="column" gap="5">
          <Flex align="center" gap="2">
            <Heading as="h1" size="8" mr="auto">
              Orders
            </Heading>
            <Tooltip content="Print the list">
              <IconButton variant="outline" aria-label="Print list">
                <Print />
              </IconButton>
            </Tooltip>
            <NewOrder />
          </Flex>
          <Flex gap="5" align="end" wrap="wrap">
            {/* biome-ignore lint/a11y/noLabelWithoutControl: the field inside is the control */}
            <label>
              <Text size="2">Search</Text>
              <TextField.Root type="search" />
            </label>
            <Pick id="status" label="Status" of={['All', ...states]} first="All" />
            <Text as="label" size="2">
              <Checkbox /> Only late
            </Text>
            <Text as="label" size="2">
              <Switch /> Compact rows
            </Text>
            <RadioGroup.Root defaultValue="Noon" aria-label="Pickup">
              <Flex gap="4">
                {pickup.map((p) => (
                  <RadioGroup.Item key={p} value={p}>
                    {p}
                  </RadioGroup.Item>
                ))}
              </Flex>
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
                    <Table.ColumnHeaderCell>No.</Table.ColumnHeaderCell>
                    <Table.ColumnHeaderCell>Customer</Table.ColumnHeaderCell>
                    <Table.ColumnHeaderCell>Order</Table.ColumnHeaderCell>
                    <Table.ColumnHeaderCell>State</Table.ColumnHeaderCell>
                    <Table.ColumnHeaderCell justify="end">Total</Table.ColumnHeaderCell>
                    <Table.ColumnHeaderCell>
                      <Hidden>Actions</Hidden>
                    </Table.ColumnHeaderCell>
                  </Table.Row>
                </Table.Header>
                <Table.Body>
                  {orders.map((o) => (
                    <Table.Row key={o.id}>
                      <Table.Cell>{o.id}</Table.Cell>
                      <Table.Cell>{o.who}</Table.Cell>
                      <Table.Cell>{o.what}</Table.Cell>
                      <Table.Cell>
                        <Badge color={tone[o.state]}>{o.state}</Badge>
                      </Table.Cell>
                      <Table.Cell justify="end">{o.total}</Table.Cell>
                      <Table.Cell>
                        <DropdownMenu.Root>
                          <DropdownMenu.Trigger>
                            <IconButton variant="ghost" color="gray" aria-label={`Actions for ${o.id}`}>
                              <More />
                            </IconButton>
                          </DropdownMenu.Trigger>
                          <DropdownMenu.Content>
                            <DropdownMenu.Item>Edit</DropdownMenu.Item>
                            <DropdownMenu.Item>Duplicate</DropdownMenu.Item>
                            <DropdownMenu.Item>Delete</DropdownMenu.Item>
                          </DropdownMenu.Content>
                        </DropdownMenu.Root>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            </Tabs.Content>
            <Tabs.Content value="done">Nothing was picked up yet.</Tabs.Content>
            <Tabs.Content value="archive">The archive is empty.</Tabs.Content>
          </Tabs.Root>
        </Flex>
      </main>
    </Container>
  )
}
