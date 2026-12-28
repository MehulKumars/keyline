import { ArrowLeftIcon, CarrotIcon, MapPinIcon, PlusIcon } from '@phosphor-icons/react'
import type { Tokens } from '@tokens/build-theme'
import { cssName } from '@tokens/export'
import { type CSSProperties, memo } from 'react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemMeta,
  ItemTitle,
} from '@/components/ui/item'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Stat } from '@/components/ui/stat'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/cn'

/** Four corners of real products, all from the kit, so a theme is judged on work and not on swatches. */

const DAYS = [
  ['Mon', 38, 12],
  ['Tue', 44, 18],
  ['Wed', 41, 15],
  ['Thu', 63, 22],
  ['Fri', 88, 41],
  ['Sat', 97, 52],
  ['Sun', 30, 9],
] as const

function Dashboard() {
  return (
    <div className="grid content-start gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="type-display text-2xl">Saturday boxes</h3>
        <div className="flex gap-2">
          <Button variant="secondary">Print labels</Button>
          <Button>
            <PlusIcon weight="bold" /> Add order
          </Button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-[1fr_1.35fr]">
        <Card>
          <CardContent>
            <Stat
              label="Boxes to pack"
              value="149"
              change={{ text: '14 more than last week', direction: 'up', tone: 'good' }}
            />
          </CardContent>
          <CardContent>
            <Progress label="Packed" value={92} max={149} showValue />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Orders by day</CardTitle>
            <CardAction className="flex gap-4 text-muted-foreground text-xs">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-chart-1" /> Regulars
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-chart-2" /> New
              </span>
            </CardAction>
          </CardHeader>
          <CardContent className="flex h-32 items-end gap-2">
            {DAYS.map(([day, regular, fresh]) => (
              <div key={day} className="grid h-full flex-1 grid-rows-[1fr_auto] gap-1.5">
                <div className="flex flex-col justify-end gap-px">
                  <span className="rounded-t-xs bg-chart-2" style={{ height: `${fresh * 0.62}%` }} />
                  <span className="bg-chart-1" style={{ height: `${regular * 0.62}%` }} />
                </div>
                <span className="text-center text-muted-foreground text-xs">{day}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      <Card className="py-1">
        <CardContent>
          <ItemGroup>
            {(
              [
                ['Lakshmi Varma', 'Large, no coriander', 'Packed', 'success'],
                ['Daniel Osei', 'Small, two loaves', 'Bread is late', 'warning'],
                ['Hana Sato', 'Family, extra eggs', 'To pack', 'neutral'],
              ] as const
            ).map(([name, box, state, tone]) => (
              <Item key={name}>
                <ItemMedia>
                  <Avatar name={name} size="sm" />
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{name}</ItemTitle>
                  <ItemDescription>{box}</ItemDescription>
                </ItemContent>
                <Badge variant={tone}>{state}</Badge>
              </Item>
            ))}
          </ItemGroup>
        </CardContent>
      </Card>
    </div>
  )
}

function SignIn() {
  return (
    <Card className="self-start">
      <CardHeader>
        <CardTitle className="text-xl">Welcome back</CardTitle>
        <CardDescription>Sign in to change your box for Saturday.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={(e) => e.preventDefault()}>
          <FieldGroup>
            <Field>
              <FieldLabel>Email</FieldLabel>
              <Input type="email" autoComplete="off" defaultValue="hana@satobakery.jp" />
            </Field>
            <Field>
              <FieldLabel>Password</FieldLabel>
              <Input type="password" autoComplete="off" placeholder="At least 12 characters" />
            </Field>
            <Label className="font-normal">
              <Checkbox defaultChecked /> Stay signed in
            </Label>
            <Button type="submit" className="w-full">
              Sign in
            </Button>
            <Button variant="link" className="justify-self-start">
              Send me a link instead
            </Button>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}

function Article() {
  return (
    <article className="max-w-[58ch]">
      <h3 className="type-display text-4xl">What to do with nine kilos of beetroot</h3>
      <p className="mt-3 text-muted-foreground">
        Written by the field crew, for people whose box was heavy this week.
      </p>
      <p className="mt-6">
        Roast them whole, in their skins, with nothing on them. An hour later the skins slip off in your hands
        and you have the start of four different dinners.
      </p>
      <p className="mt-4">
        Keep the leaves. They cook in two minutes, like spinach with more to say, and{' '}
        <span className="text-brand-text underline decoration-brand-line underline-offset-4">
          the stems pickle well
        </span>
        .
      </p>
      <p className="mt-6 rounded-lg bg-brand-soft p-4 text-brand-text">
        Beetroot stains wood. Cut it on a plate.
      </p>
    </article>
  )
}

function Phone() {
  return (
    <div className="flex min-h-136 flex-col rounded-2xl bg-background p-5 shadow-lg">
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="icon" aria-label="Back" className="-ml-2">
          <ArrowLeftIcon />
        </Button>
        <h3 className="font-semibold">Your box</h3>
      </div>
      <p className="type-display mt-4 text-3xl">Comes Saturday, before ten</p>
      <Progress aria-label="Delivery" value={2} max={3} className="mt-5" />
      <ItemGroup className="mt-3">
        <Item>
          <ItemMedia>
            <CarrotIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>Medium box</ItemTitle>
          </ItemContent>
          <ItemMeta>₹740</ItemMeta>
        </Item>
        <Item>
          <ItemMedia>
            <MapPinIcon />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>14 Harbour Lane</ItemTitle>
            <ItemDescription>Leave it by the blue door</ItemDescription>
          </ItemContent>
        </Item>
        <Item>
          <ItemContent>
            <ItemTitle>Skip next week</ItemTitle>
          </ItemContent>
          <Switch aria-label="Skip next week" />
        </Item>
        <Item>
          <ItemContent>
            <ItemTitle>Text me when it is close</ItemTitle>
          </ItemContent>
          <Switch defaultChecked aria-label="Text me when it is close" />
        </Item>
      </ItemGroup>
      <div className="mt-auto grid gap-2 pt-6">
        <Button size="lg">Change what is in it</Button>
        <Button size="lg" variant="ghost">
          Ask a question
        </Button>
      </div>
    </div>
  )
}

/** Never draws again while a slider moves. Only the variables around it change. */
const Screens = memo(function Screens() {
  return (
    <div className="@container">
      <div className="grid gap-x-8 gap-y-10 @3xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="grid content-start gap-10">
          <Dashboard />
          <Article />
        </div>
        <div className="grid content-start gap-8 @xl:max-@3xl:grid-cols-2">
          <Phone />
          <SignIn />
        </div>
      </div>
    </div>
  )
})

const toStyle = (tokens: Tokens, mode: 'light' | 'dark') =>
  ({
    ...Object.fromEntries(Object.entries(tokens).map(([k, v]) => [`--${cssName(k)}`, v])),
    colorScheme: mode,
  }) as CSSProperties

interface Dressed {
  mode: 'light' | 'dark'
  shape: Tokens
  colors: Tokens
}

/** A few parts in one row, to keep an eye on while the settings fill a phone screen. */
export function Strip({ mode, shape, colors }: Dressed) {
  return (
    <div
      aria-hidden="true"
      inert
      className={cn(
        mode,
        'flex h-16 items-center gap-3 overflow-hidden bg-background px-4 font-sans text-foreground',
      )}
      style={toStyle({ ...shape, ...colors }, mode)}
    >
      <span className="type-display text-2xl">Aa</span>
      <Button>Save</Button>
      <Button variant="soft">Following</Button>
      <Badge variant="brand">New</Badge>
      <Switch defaultChecked />
    </div>
  )
}

export function Board({ mode, shape, colors }: Dressed) {
  return (
    <section
      aria-label={`Preview, ${mode}`}
      className={cn(mode, 'bg-background px-5 py-8 font-sans text-base text-foreground sm:px-8 sm:py-10')}
      style={toStyle({ ...shape, ...colors }, mode)}
    >
      <Screens />
    </section>
  )
}
