# Motion

Motion has one job in an interface: to explain a change that would otherwise be a jump. If nothing is explained, leave it out.

## Ask how often it is seen

This question decides more than any other. A movement of 300ms is pleasant once. A person who opens the same menu a hundred times a day waits half a minute for it.

| Seen | Do | In Keyline |
|---|---|---|
| A hundred times a day | Nothing, or a very short fade | `Command` only fades, in 120ms. It does not grow or slide |
| Now and then | A short movement | `Dialog` grows from 96 percent in 260ms |
| Once | You may enjoy yourself | `RevealText` on a landing page, `Confetti` after a real success |

## Five timings, named by what moves

You never write a number of milliseconds. Use the name, and the pace of the theme does the rest. These are the values in Primer.

| Class | Time | For |
|---|---|---|
| `duration-press` | 120ms | The press of a button, small things that leave |
| `duration-quick` | 150ms | A colour on hover |
| `duration-base` | 200ms | Menus, popovers, tabs |
| `duration-panel` | 260ms | Dialogs |
| `duration-drawer` | 400ms | Sheets and drawers, with `ease-drawer` |

Bigger things take longer, because they travel further. Chalkline runs at 0.85 of these times, since people work in it all day. Lino runs at 1.1.

## Four rules

**Move only `opacity`, `translate`, `scale` and `rotate`.** The browser can move these without working out the page again. Animating `width` or `margin` moves everything around it, sixty times a second. `transition-all` is worse, because it also animates things you did not think of. The checker reports it.

A few parts do animate a height, such as `Accordion` and `AutoHeight`. There the growing box is the thing to explain, and it is small and rare.

Before

```tsx
<a className="transition-all duration-300 hover:shadow-lg" href="/plans">
  Plans
</a>
```

After

```tsx
<a className="transition-colors duration-quick hover:bg-muted" href="/plans">
  Plans
</a>
```

**Arrive with `ease-out`.** It starts fast and lands softly, so the interface answers at once. Something that starts slowly feels late, even when it takes the same time.

**Leave faster than you came.** Once a person closes something, they are done with it. A `Dialog` arrives in 260ms and leaves in 150ms.

**Start close.** From 0.96 to 0.98 in scale, or 8px away. Nothing in the real world grows out of a point.

This is all four in one popup. It grows from the button that opened it, because `origin-(--transform-origin)` is set by Base UI.

```tsx
<div
  className={cn(
    'origin-(--transform-origin) transition-[opacity,scale] duration-base ease-out',
    'data-starting-style:scale-[0.97] data-starting-style:opacity-0',
    'data-ending-style:opacity-0 data-ending-style:duration-press',
  )}
/>
```

You rarely have to write this. `Popover`, `DropdownMenu`, `Dialog`, `Sheet` and `Drawer` have it inside.

## Which part for which change

Find the change on the left. If it is not here, it probably needs no motion.

| What changes | Use | What it explains |
|---|---|---|
| Something is pressed | `pressable`, already in `Button` | The press was felt |
| An icon or a short word becomes another | `Swap` | It is the same button in a new state |
| A number goes up or down | `NumberRoll` | Which way it went |
| Rows are added or removed | `PresenceList` | Which row went, and where the rest moved |
| A person sorts a list | `ReorderList` | Where the row will land |
| A row opens into its detail | `ExpandCard` | This is the thing you pressed |
| A box gets more or less in it | `AutoHeight` | The content below was pushed, not replaced |
| Something cannot be undone | `HoldButton`, on a phone `SlideConfirm` | How far you are, and that you can still let go |
| A press starts work that takes time | `AsyncButton` | It runs, it worked, or it did not |
| A person decides about something | `Stamp` | Somebody did this, and when |
| A word in a sentence is no longer true | `Correction` | What it said before |
| Something goes from one place to the next | `FlowLines` | Where it goes, and in which order |
| Something loads | `Skeleton` or `Spinner` | It is working |

Before

```tsx
<ul>
  {items.map((item) => (
    <li key={item}>{item}</li>
  ))}
</ul>
```

After

```tsx
<PresenceList>
  {items.map((item) => (
    <PresenceItem key={item}>{item}</PresenceItem>
  ))}
</PresenceList>
```

In the first version a row vanishes and the list jumps up. If the person looked away, they cannot tell what went. In the second one the row fades and the others close the gap. Give each row a key that belongs to the item, never its index, or the wrong row will leave.

## If you write your own

For Motion, take the settings from `@/lib/motion`. `enter` and `exit` are the two timings. `spring.snap` is for small things, `spring.settle` for panels, and `spring.carry` for things people throw. `stagger(index)` puts list items 40ms apart and stops counting after eight, so nobody waits for item thirty.

```tsx
<motion.li variants={rise} initial="hidden" animate="shown" exit="gone">
  Rain jacket
</motion.li>
```

## What we leave out

- **Sections that fade in on scroll.** The person scrolls to read, and the page makes them wait for the text. On a fast scroll they see empty space.
- **Cards that lift on hover.** Lifting says "I can be pressed". On a thing that cannot be pressed it is a false promise. The checker calls it `hover-lift`.
- **Anything that loops beside text.** Movement at the edge of the eye cannot be ignored.

## The one moment a page may have

One planned moment per page is allowed. It plays once, at the top, in about a second, and the content is in the page from the start, so nothing is hidden if the script fails. Pick the one that fits what the page is about.

| The page is about | Use | What it looks like |
|---|---|---|
| Anything | `Reveal` and `RevealText` | The words rise, then the rest |
| Print, craft, music | `InRegister` | Two loose colours find their place, then the black goes on top |
| A picture or a poster | `PrintIn` | Print dots swell until they close |
| A name, an event | `ElasticType` | The letters get heavier under the pointer |
| How something is built | `DrawIn` | One pen draws the lines in order |
| Why you do it | `ScrollInk` | The sentence takes on ink while it is scrolled |
| A leaflet, a menu, a map | `FoldOut` | The sheet opens |

A `Ticker` is the only thing here that runs on. It has a button that stops it, it stops under the pointer, and it stands still when everything fits.

## Less motion

Some people get sick from things that move on a screen. They turn on "reduce motion" in their system. Keep the fade and drop the travel, because a fade still explains and does not move.

```tsx
<div
  className={cn(
    'transition-[opacity,translate] duration-base ease-out',
    'starting:translate-y-2 starting:opacity-0',
    'motion-reduce:starting:translate-y-0',
  )}
/>
```

Dialogs, menus, drawers and all the motion parts do this already. Turn the setting on once and use your own page.
