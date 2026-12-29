# Layout

Layout is deciding what a person sees first, second and never. Do it before you pick a single part.

## Start with three lines

Write these down before you open the editor.

1. Who is looking.
2. What they came to do.
3. What they must see first.

The `overview` block is the answer to one set of three lines. Who: someone who runs a service, in the morning. What: find out if they have to act today. First: what is broken. So the order on screen is what needs a person, then one figure with its history, then the other figures as plain lines.

Most dashboards start with four equal boxes of numbers. Four equal boxes say that nothing is more important than anything else. The person then has to do the sorting that you skipped.

Before

```tsx
<div className="grid grid-cols-4 gap-4">
  <Card>
    <CardContent>
      <Stat label="Orders" value="184" />
    </CardContent>
  </Card>
  {/* Three more of the same size. The failed payout is in none. */}
</div>
```

After

```tsx
<Overview
  attention={[
    {
      id: 'payout',
      tone: 'destructive',
      title: 'Payout to the bank failed',
      detail: 'Since 06:10, 48,200 rupees waiting',
      action: <Button size="sm">Check bank details</Button>,
    },
  ]}
  lead={{
    label: 'Orders today',
    value: '184',
    note: '12 more than last Monday',
  }}
  figures={[
    { label: 'Returns', value: '3' },
    { label: 'Average order', value: '₹1,240' },
  ]}
/>
```

## One loud thing

Each screen gets one thing that is clearly the biggest or the strongest. Everything else stays quiet, because loud only works next to quiet. In `overview` it is the leading figure at `text-4xl`. All other text there is `text-base` or smaller.

The same goes for buttons. One `primary` button per view, the rest `outline`, `secondary` or `ghost`. The checker reports a second one as `two-primaries`.

## Space says what belongs together

People read distance as meaning. Things that are close belong to each other. Things that are far apart do not. So you need far fewer boxes and lines than you think.

The rule is small inside a group, and at least twice that between groups. Keyline's form parts do this for you:

| Between | Space in Primer |
|---|---|
| A label and its input (`Field`) | 6px |
| One field and the next (`FieldGroup`) | 16px |
| One set of fields and the next | 32px, which you set with `gap-8` |

If every gap is 16px, a label sits as close to the field above as to its own. The person has to work out which is which, on every row.

Before

```tsx
<div className="grid gap-4">
  <Label htmlFor="city">City</Label>
  <Input id="city" />
  <Label htmlFor="pin">PIN code</Label>
  <Input id="pin" />
</div>
```

After

```tsx
<FieldGroup>
  <Field name="city">
    <FieldLabel>City</FieldLabel>
    <Input autoComplete="address-level2" />
  </Field>
  <Field name="pin">
    <FieldLabel>PIN code</FieldLabel>
    <Input autoComplete="postal-code" inputMode="numeric" />
  </Field>
</FieldGroup>
```

Take spacing from the scale, such as `gap-4` or `p-6`. A value like `mt-[13px]` fits no other value on the page, and it does not follow the theme. Chalkline has a unit of 3.75px and Folio one of 4.25px, so the same `gap-4` is tighter in one and looser in the other.

## Card, list or table

Ask what the person does with the things.

| They want to | Use | Why |
|---|---|---|
| Compare the same facts across records | `Table`, or `DataTable` to sort and filter | Columns line up, so the eye can run down one fact |
| Find one and open it | `ItemGroup` with `Item` | Rows are quick to scan. Names start at the same edge |
| Read the facts of one record | `DescriptionList` | Name on the left, value on the right |
| Know one number | `Stat` | A number needs no box |
| Act on one thing that stands alone | `Card` | The edge says that this is one object |
| Pick by looking | A grid of pictures, such as `ProjectGrid` | The picture is the information |

A card costs a lot of room: padding on four sides, an edge, and a gap to the next one. On a phone, twelve files as cards take about twice the height of twelve rows. On a desktop the eye has to go zigzag through a grid, and straight down a list.

Before

```tsx
<div className="grid grid-cols-3 gap-4">
  {files.map((f) => (
    <Card key={f.id}>
      <CardHeader>
        <CardTitle>{f.name}</CardTitle>
        <CardDescription>{f.changed}</CardDescription>
      </CardHeader>
    </Card>
  ))}
</div>
```

After

```tsx
<ItemGroup>
  {files.map((f) => (
    <Item key={f.id} render={<a href={f.href} />}>
      <ItemContent>
        <ItemTitle>{f.name}</ItemTitle>
      </ItemContent>
      <ItemMeta>{f.changed}</ItemMeta>
    </Item>
  ))}
</ItemGroup>
```

Never put a card in a card. The second edge says "another object" about something that is only a part of the first. Use space or a `Separator` inside.

## Widths

| What | Width | Why |
|---|---|---|
| Reading text | `max-w-[65ch]` | On longer lines the eye loses its place on the way back |
| A form | `max-w-sm` to `max-w-md` | A wide box suggests that a long answer is wanted |
| A website section | `max-w-[var(--page-width,72rem)]` | Keeps the parts near enough to be seen together. Every section reads the same variable, so `--page-width: 80rem` on the body makes the whole site wider |
| A tool with a sidebar | Full width | Tables and charts gain from every pixel |

Left align by default. Lines that start at the same edge are fast to read. Centre only short and closed things, such as `Empty`, a dialog or a sign-in.

## Phone and desktop

Do both together. A phone layout made afterwards is the desktop one in a single long column, with the important thing somewhere in the middle.

Ask at 360px wide:

- **Is the first thing still first?** Put the most important part first in the code. Then it stays on top when columns fold.
- **What moves away?** `PageHeader` keeps the main button and moves the other actions into a menu. `DialogFooter` stacks its buttons with the main one on top.
- **Is it one step or two?** `SplitInbox` shows list and message side by side on a desktop. On a phone they are two steps, because half a phone is too narrow for either.
- **Can a thumb hit it?** 44px at least. Buttons already have a larger touch area than they show, through `hit-area`.
- **Does anything scroll sideways?** Usually it is one long word or a child of a grid. `min-w-0` on that child fixes most cases.

Keyline's app blocks measure their own width with `@container`, not the width of the window. The same block then works in a full page and in a narrow side panel. Use `@3xl:` in blocks you write for a tool, and `md:` in page sections that always span the window.

```tsx
<div className="@container">
  <div className="grid gap-8 @3xl:grid-cols-[minmax(0,1fr)_18rem]">
    <section>The record</section>
    <aside>Facts about it</aside>
  </div>
</div>
```

## Before you call it done

Squint, or shrink the window to a quarter. One thing should still stand out. If it is the wrong thing, or if there are four, go back to the three lines.
