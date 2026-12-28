# Type

Most of an interface is text. Get the type right and a plain page already looks designed.

## The scale

Sizes are not picked one at a time. Each theme has a body size and a ratio, and the rest follows. These are the sizes in Primer, with a body of 15px and a ratio of 1.24.

| Class | Size | Line height | Use it for |
|---|---|---|---|
| `text-xs` | 12px | 1.55 | Times and counts at the end of a row, help under a field |
| `text-sm` | 13.5px | 1.55 | Text in controls, tables and lists |
| `text-base` | 15px | 1.55 | Body text, titles in panels |
| `text-lg` | 17px | 1.46 | The first sentence under a headline |
| `text-xl` | 21px | 1.38 | The title of a page in a tool |
| `text-3xl` | 32px | 1.24 | One leading figure, a small headline |
| `text-4xl` to `text-6xl` | 40 to 61.5px | 1.17 to 1.02 | Headlines on a website |

Three things happen here without any work from you.

- **Lines get tighter as text grows.** Small text needs room between lines so the eye finds the next one. A headline with the same spacing falls apart into separate lines.
- **Letters move closer as text grows.** Gaps that help at 13px look like holes at 60px.
- **The largest three sizes shrink on phones.** `text-4xl` in Primer goes from 32px on a phone to 40px on a desktop. You do not need `text-3xl md:text-4xl`.

So never add `leading-` or `tracking-` by hand. You would undo one of these, and only for one theme.

Before

```tsx
<h1 className="font-bold text-[42px] leading-[1.1] tracking-tight">
  Plan the week in ten minutes
</h1>
```

After

```tsx
<h1 className="type-display text-5xl">Plan the week in ten minutes</h1>
```

`type-display` uses the headline font and weight of the theme. That is Literata at 480 in Folio, and Bricolage Grotesque at 780 in Enamel. The first version stays the same bold sans in both, so changing the theme does not change the headline.

## Make order without more sizes

Use at most four sizes on one screen. When everything has its own size, no size means anything. Before you add one, try these in turn.

1. **Colour.** `text-muted-foreground` for what is read second.
2. **Weight.** `font-medium` for a name in a list, `font-semibold` for a title.
3. **Space.** More room above a title than below it.
4. **Size.** Only then.

The `overview` block has four sizes for a whole screen. The leading figure is `text-4xl`. The other figures are `text-base`. Labels are `text-sm` and notes are `text-xs`. You can tell what matters from two metres away.

Before

```tsx
<div>
  <h3 className="text-2xl">Head torch</h3>
  <p className="text-lg">In stock</p>
  <p className="text-base">Ordered 4 days ago</p>
</div>
```

After

```tsx
<Item>
  <ItemContent>
    <ItemTitle>Head torch</ItemTitle>
    <ItemDescription>In stock</ItemDescription>
  </ItemContent>
  <ItemMeta>4 days ago</ItemMeta>
</Item>
```

`Item` gets three levels out of two sizes. The name is medium weight, the description is grey, and the time is smaller and at the far end.

## Read more easily

- **65 characters to a line.** Use `max-w-[65ch]` for running text. `Prose` has it built in.
- **Sentence case.** Words are known by their shape, and capitals are all the same shape. Small spaced capitals are also the first thing that makes a page look machine-made. The checker calls them `capital-label`.
- **Headlines break evenly.** Keyline sets `text-wrap: balance` on headings, so the last line is not one lonely word. Give a headline a `max-w-[22ch]` or so and the browser does the rest.

## Numbers

In most fonts a 1 is narrower than an 8. A column of prices then has a ragged edge, and a running counter shakes. `tabular-nums` gives every digit the same width.

Before

```tsx
<TableRow>
  <TableCell>Teak floor boards</TableCell>
  <TableCell>₹1,04,160.00</TableCell>
</TableRow>
```

After

```tsx
<TableRow>
  <TableCell>Teak floor boards</TableCell>
  <TableCell numeric>₹1,04,160.00</TableCell>
</TableRow>
```

`numeric` also moves the number to the right, so units stand under units. Put it on the `TableHead` of that column too. Outside a table, add the class: `<span className="tabular-nums">`. `ItemMeta` has it already.

A single large figure that never changes does not need it. Normal digits look better there.

## Mono is for code

`font-mono` says that something is typed by a machine or must be copied exactly: code, keys, ids. A date in mono says nothing except that somebody wanted it to look technical.

## Headings are also a map

People who use a screen reader jump from heading to heading. Go down one level at a time, from `h1` to `h2` to `h3`. Pick the tag for the order and the class for the look. Parts with a title let you set the tag.

```tsx
<CardTitle as="h2">Payout account</CardTitle>
```

The checker reports a skipped level as `heading-jump`.
