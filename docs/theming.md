# Theming

A theme is about twenty decisions. The rest, 128 variables for light and dark, is worked out from them.

## Change one thing

Themes are plain CSS variables. To change one, set it after the theme in your stylesheet.

```css
:root {
  --radius-md: 0.25rem;
}
```

This is fine for a radius or a font. For colours, change the decision instead, because a brand colour also decides its hover, its soft fill, its text version and the colour of the label on top.

## Name colours by their job

| Name | For |
|---|---|
| `background`, `sunken`, `card`, `popover` | Surfaces, from the page up |
| `foreground`, `muted-foreground` | Main text and quiet text |
| `primary` | The one main button of a screen |
| `brand`, `brand-text`, `brand-soft` | What is active, selected or clickable |
| `border`, `border-strong`, `input` | Hairlines, stronger lines, and the outline of a control |
| `success`, `warning`, `destructive`, `info` | Status, and nothing else |
| `chart-1` to `chart-5` | Series in a chart, in that order |

Each fill has a partner for what sits on it: `bg-primary` with `text-primary-foreground`. Each colour that is also used for words has a `-text` version, and that is the one that can be read on the page.

## Contrast is solved, not checked

You pick the hue and the strength. The lightness of every text colour is then moved until it reaches 4.5 to 1 on each surface it may sit on, in both modes. Control outlines and focus rings reach 3 to 1. If a brand colour cannot carry a readable label, it bends until it can.

## Make your own

The [theme editor](https://mehulkumars.github.io/keyline/editor) shows every change on real screens, in light and dark. Take the CSS from it and paste that into your project in place of the theme you installed. The address of the page holds the whole theme, so a link is enough to share it.

To keep a theme in Keyline itself, copy it from the editor for `packages/tokens/src/themes.ts`, or write it there by hand.

```tsx
{
  id: 'harbour',
  title: 'Harbour',
  look: 'Pale grey with a signal orange.',
  goodFor: 'Tools for people who work outside.',
  notFor: 'Long reading.',
  neutral: { hue: 230, chroma: 0.006 },
  brand: { l: 0.66, c: 0.19, h: 45 },
  primary: 'ink',
  leads: 'light',
  edge: 'line',
  radius: 6,
  control: 40,
  unit: 4,
  // type, pace and bounce as in the theme you copied
}
```

Then run `pnpm generate`. It writes the CSS, the Tailwind names, the design token files, the Figma files and the plain hex values. `pnpm test` measures the contrast of every pair.

## One page, two themes

A theme can sit on any element, not only on the page.

```tsx
<section data-theme="nightshift" className="dark bg-background text-foreground">
  …
</section>
```

The theme command installs one theme for the whole page. For several, copy `packages/tokens/dist/css/themes.css`, which holds all ten.

## Outside React

The same decisions are written for other places, in `packages/tokens/dist`:

| Folder | What it is |
|---|---|
| `css` | Variables for any site, with or without Tailwind |
| `tokens` | Design token files in the community format, with a file per mode |
| `figma` | Colours and sizes that Figma can import as variables |
| `native` | Hex values and pixels, for phone apps, games and desktop bars |
