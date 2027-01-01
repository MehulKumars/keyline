# Colour

In Kulfi UI you never pick a colour for a thing. You say what the thing is, and the theme knows its colour.

## Colours are named by their job

Before

```tsx
<p className="text-[#8a8f98]">Last saved at 14:20</p>
```

After

```tsx
<p className="text-muted-foreground">Last saved at 14:20</p>
```

The first line is right in one theme and one mode. In the dark it may be unreadable, and nobody will notice until a user does. The second line is right everywhere, because "quiet text" means something in every theme.

Tailwind's own colours are switched off here, so `text-gray-500` draws nothing at all. The checker finds the rest as `raw-color`, `palette-color` and `black-white`.

## How a theme works

A theme holds two decisions about colour that matter most: a tint for the greys and one brand colour. `packages/tokens/src/build-theme.ts` works out the rest.

**The greys** are twelve steps, and each step has one job. Step 1 is the page. Steps 3 to 5 are fills at rest, on hover and when pressed. Step 6 is a hairline. Step 8 is the outline of a control. Step 11 is quiet text and step 12 is main text. You use them through names such as `bg-muted`, `border-border` and `text-muted-foreground`.

**The brand colour** becomes a small family:

| Name | Job |
|---|---|
| `bg-brand` with `text-brand-foreground` | A solid fill, and the label on it |
| `text-brand-text` | Words and icons on the page |
| `bg-brand-soft` | A pale ground for something selected |
| `border-brand-line` | An edge around that ground |

Status colours have the same family: `bg-destructive`, `text-destructive-text`, `bg-destructive-soft`.

## How contrast is solved

Contrast is how far apart two colours are in lightness, written as a ratio. Normal text needs at least 4.5 to 1. The outline of an input needs 3 to 1.

Most systems pick colours first and then check them. Kulfi UI turns it around. You give the hue and the strength, and the lightness moves until the ratio is reached on the hardest surface the text may sit on. It aims a little above the limit, at 4.8 for coloured text.

Take Mango. Its yellow has a contrast of 1.5 to 1 on white, so yellow words would be invisible. The theme therefore has two yellows:

- `bg-brand` stays bright, and gets a dark label.
- `text-brand-text` becomes a dark ochre that reaches 6 to 1 on the page.

That is why the plain version is for fills and the `-text` version is for words.

Before

```tsx
<span className="text-brand">Selected</span>
```

After

```tsx
<span className="text-brand-text">Selected</span>
```

In Pista you would never see the difference. In Mango the first one cannot be read.

The other half of the rule is about labels on a fill. Use the partner of the fill, never grey. Grey text on colour looks dirty and loses contrast.

```tsx
<div className="bg-brand text-brand-foreground">Doors open at 19:00</div>
```

## Brand, active and primary

These three look alike in some themes. They have different jobs.

| Name | It says | Example |
|---|---|---|
| `primary` | Press this. The one main action | The filled `Button` |
| `active` | This is switched on | A ticked `Checkbox`, a `Switch` that is on |
| `brand` | This is ours, or this is selected | The mark, `Badge variant="brand"`, a link |

In Pista `primary` is ink, nearly black. The green is saved for what is active, so a green thing always tells you something. In Rose the main button is berry, because a friendly phone app may be louder.

`active` exists because of pale brands. A ticked box in Mango yellow on white would hardly show. When the brand colour does not reach 3 to 1 on the page, ink steps in. Fig has the same problem the other way round: its deep red is too dark for the dark page, so ticked boxes there are nearly white. If you build something that switches on, use `bg-active text-active-foreground` and you get this for free.

Keep brand to about a tenth of the screen. It marks the important thing, and it cannot do that when it is everywhere.

## Status colours mean status

`success`, `warning`, `destructive` and `info` have the same hue in every theme, so red always means the same thing. Do not use green because a section needs some green.

Never let colour speak alone. About one man in twelve does not see red and green as different. Add a word or an icon.

Before

```tsx
<span className="size-2 rounded-full bg-destructive" />
```

After

```tsx
<Badge variant="destructive" dot>
  Failed
</Badge>
```

## Dark is its own design

Turning colours around does not make a dark mode. These things change on purpose:

- **Higher surfaces get lighter.** In the light, a menu is lifted by its shadow. In the dark a shadow cannot be seen, so page, card and menu get lighter step by step: 17.5, 20.5 and 23 percent lightness in Pista.
- **Shadows get a rim.** `shadow-md` in the dark adds a faint light line at the top edge.
- **The page is not black.** Pure black behind bright text makes the edges of letters seem to swim. It also leaves no room for a surface below the page, which `bg-sunken` needs.
- **Coloured text gets lighter, coloured fills hardly change.** Each is solved again for the dark page.

You get all of it by using the names. It breaks when you write a fixed colour, or when you add your own `dark:` colours. If you need `dark:` for a colour, you have probably picked the wrong name.

Look at both modes for every screen:

```bash
pnpm shot overview --themes pista,mango --modes light,dark
```

Mango is a good second theme to test with. Its pale brand shows every place where a fill was used for words.

## Charts

Use `chart-1` to `chart-5` in that order. The five are spaced so that neighbours stay apart for people who are colour blind. The first is the brand hue. A sixth series becomes "Other", because nobody can match six colours to a legend.

## When Windows takes the colours away

Windows has a mode for people who need strong contrast. It removes every fill and shadow, and with them whatever they said: that a switch is on, that a row is chosen, that a button is a button. `base.css` says it once more in the colours that mode knows. The fills that carry a meaning become its highlight colour. Buttons, menus and dialogs get an edge. Whatever is pressed, chosen or under the keyboard gets a frame.

It works from `aria-pressed`, `aria-selected`, `aria-current` and `data-highlighted`, so your own parts get it too when they set those. To look at it, open the developer tools of Chrome, go to Rendering and choose "forced-colors: active".
