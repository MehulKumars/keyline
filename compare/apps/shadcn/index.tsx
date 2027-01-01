import './style.css'
import { type ReactNode, useState } from 'react'
import { orders, pickup, type State, sizes, states } from '../data'
import { More, Print } from '../icon'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Checkbox } from './ui/checkbox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu'
import { Field, FieldError, FieldGroup, FieldLabel } from './ui/field'
import { Input } from './ui/input'
import { RadioGroup, RadioGroupItem } from './ui/radio-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Switch } from './ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Toaster, toast } from './ui/toast'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip'

const tone = { New: 'secondary', Baking: 'outline', Ready: 'default', Late: 'destructive' } as const
const all = ['All', ...states]
export const Wrap = ({ children }: { children: ReactNode }) => (
  <TooltipProvider>
    {children}
    <Toaster />
  </TooltipProvider>
)

function NewOrder() {
  const [open, setOpen] = useState(false)
  const [missing, setMissing] = useState(false)
  const id = 'size'
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>New order</DialogTrigger>
      <DialogContent>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            const empty = !new FormData(e.currentTarget).get('customer')
            setMissing(empty)
            if (empty) return
            setOpen(false)
            toast.add({ title: 'Order saved', type: 'success' })
          }}
        >
          <DialogHeader>
            <DialogTitle>New order</DialogTitle>
          </DialogHeader>
          <FieldGroup className="py-5">
            <Field data-invalid={missing}>
              <FieldLabel htmlFor="customer">Customer</FieldLabel>
              <Input id="customer" name="customer" required aria-invalid={missing} />
              {missing && <FieldError>Write who it is for.</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor={id}>Size</FieldLabel>
              <Select items={sizes.map((s) => ({ value: s, label: s }))} defaultValue="Medium">
                <SelectTrigger id={id}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sizes.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field orientation="horizontal">
              <Checkbox id="gift" name="gift" />
              <FieldLabel htmlFor="gift">Gift wrap</FieldLabel>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" />}>Cancel</DialogClose>
            <Button type="submit">Save order</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function Screen() {
  const id = 'status'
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
          <FieldLabel htmlFor="search">Search</FieldLabel>
          <Input id="search" type="search" />
        </Field>
        <Field className="w-40">
          <FieldLabel htmlFor={id}>Status</FieldLabel>
          <Select items={all.map((s) => ({ value: s, label: s }))} defaultValue="All">
            <SelectTrigger id={id}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {all.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field orientation="horizontal" className="w-auto">
          <Checkbox id="late" />
          <FieldLabel htmlFor="late">Only late</FieldLabel>
        </Field>
        <Field orientation="horizontal" className="w-auto">
          <Switch id="compact" />
          <FieldLabel htmlFor="compact">Compact rows</FieldLabel>
        </Field>
        <RadioGroup aria-label="Pickup" defaultValue="Noon" className="flex gap-4">
          {pickup.map((p) => (
            <Field key={p} orientation="horizontal" className="w-auto">
              <RadioGroupItem value={p} id={p} />
              <FieldLabel htmlFor={p}>{p}</FieldLabel>
            </Field>
          ))}
        </RadioGroup>
      </section>
      <Tabs defaultValue="open">
        <TabsList>
          <TabsTrigger value="open">Open</TabsTrigger>
          <TabsTrigger value="done">Done</TabsTrigger>
          <TabsTrigger value="archive">Archive</TabsTrigger>
        </TabsList>
        <TabsContent value="open">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>No.</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Order</TableHead>
                <TableHead>State</TableHead>
                <TableHead className="text-right">Total</TableHead>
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
                  <TableCell className="text-right tabular-nums">{o.total}</TableCell>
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
        </TabsContent>
        <TabsContent value="done">Nothing was picked up yet.</TabsContent>
        <TabsContent value="archive">The archive is empty.</TabsContent>
      </Tabs>
    </main>
  )
}
