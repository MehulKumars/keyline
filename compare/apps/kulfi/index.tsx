import './style.css'
import { type ReactNode, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Form } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs'
import { Toaster, toast } from '@/components/ui/toast'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { orders, pickup, type State, sizes, states } from '../data'
import { More, Print } from '../icon'

const tone = { New: 'info', Baking: 'warning', Ready: 'success', Late: 'destructive' } as const
const all = ['All', ...states]
export const Wrap = ({ children }: { children: ReactNode }) => (
  <TooltipProvider>
    {children}
    <Toaster />
  </TooltipProvider>
)

function NewOrder() {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>New order</DialogTrigger>
      <DialogContent>
        <Form
          onSubmit={(e) => {
            e.preventDefault()
            setOpen(false)
            toast.success('Order saved')
          }}
        >
          <DialogHeader>
            <DialogTitle>New order</DialogTitle>
          </DialogHeader>
          <FieldGroup className="py-5">
            <Field name="customer">
              <FieldLabel>Customer</FieldLabel>
              <Input required />
              <FieldError match="valueMissing">Write who it is for.</FieldError>
            </Field>
            <Field name="size">
              <FieldLabel>Size</FieldLabel>
              <Select items={sizes.map((s) => ({ value: s, label: s }))} defaultValue="Medium">
                <SelectTrigger />
                <SelectContent>
                  {sizes.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Label>
              <Checkbox name="gift" /> Gift wrap
            </Label>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
            <Button type="submit">Save order</Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export function Screen() {
  return (
    <main className="mx-auto grid max-w-5xl gap-6 p-8">
      <header className="flex items-center gap-2">
        <h1 className="mr-auto text-3xl">Orders</h1>
        <Tooltip>
          <TooltipTrigger render={<Button variant="outline" size="icon" aria-label="Print list" />}>
            <Print />
          </TooltipTrigger>
          <TooltipContent>Print the list</TooltipContent>
        </Tooltip>
        <NewOrder />
      </header>
      <section className="flex flex-wrap items-end gap-6">
        <Field className="w-56">
          <FieldLabel>Search</FieldLabel>
          <Input type="search" />
        </Field>
        <Field className="w-40">
          <FieldLabel>Status</FieldLabel>
          <Select items={all.map((s) => ({ value: s, label: s }))} defaultValue="All">
            <SelectTrigger />
            <SelectContent>
              {all.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Label>
          <Checkbox /> Only late
        </Label>
        <Label>
          <Switch /> Compact rows
        </Label>
        <RadioGroup aria-label="Pickup" defaultValue="Noon" className="flex gap-4">
          {pickup.map((p) => (
            <Label key={p}>
              <RadioGroupItem value={p} /> {p}
            </Label>
          ))}
        </RadioGroup>
      </section>
      <Tabs defaultValue="open">
        <TabsList>
          <TabsTab value="open">Open</TabsTab>
          <TabsTab value="done">Done</TabsTab>
          <TabsTab value="archive">Archive</TabsTab>
        </TabsList>
        <TabsPanel value="open">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>No.</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>State</TableHead>
                <TableHead numeric>Total</TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((o) => (
                <TableRow key={o.id}>
                  <TableCell>{o.id}</TableCell>
                  <TableCell>{o.who}</TableCell>
                  <TableCell>{o.what}</TableCell>
                  <TableCell>
                    <Badge variant={tone[o.state as State]}>{o.state}</Badge>
                  </TableCell>
                  <TableCell numeric>{o.total}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={<Button variant="ghost" size="icon" aria-label={`Actions for ${o.id}`} />}
                      >
                        <More />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                        <DropdownMenuItem>Edit</DropdownMenuItem>
                        <DropdownMenuItem>Duplicate</DropdownMenuItem>
                        <DropdownMenuItem>Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsPanel>
        <TabsPanel value="done">Nothing was picked up yet.</TabsPanel>
        <TabsPanel value="archive">The archive is empty.</TabsPanel>
      </Tabs>
    </main>
  )
}
