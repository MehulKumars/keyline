# Theming

## Choosing

A theme follows from where the product is used and by whom, not from taste. `list_themes` says what each is good for and not for. When two fit, take the calmer one. A product has one theme, in light and dark.

## Getting it into a project

| Project | How |
|---|---|
| Any, in one go | `setup.mjs --theme <id>`, which also does the agent files and the checker |
| Tailwind 4 with a `components.json` | `npx shadcn@latest add MehulKumars/keyline/theme-<id>` |
| No Tailwind | Link the theme's CSS file and use the variables: `background: var(--card)` |
| No CSS at all (games, desktop bars, React Native) | `packages/tokens/dist/native/<id>.json`, or `get_theme` with format `values` |

Import order with Tailwind: `tailwindcss`, the theme, `tailwind.css`, `base.css`.

Dark mode is the class `dark` on `<html>`. To follow the system, put this in `<head>` before anything is drawn:

```html
<script>
  document.documentElement.classList.toggle('dark', matchMedia('(prefers-color-scheme: dark)').matches)
</script>
```

## Making it your own

Change variables in the theme file, not classes in the parts. A part that needs a special case to look right has a fixed value that should be a variable.

- **Brand colour**: change every `--brand*` variable in both modes, plus `--ring`. Text on it (`--brand-foreground`) and coloured text (`--brand-text`) need a contrast of 4.5 to 1.
- **Corners**: the `--radius-*` steps belong together. Change all of them in the same proportion.
- **Density**: `--spacing` and `--control-*`.
- **Fonts**: `--font-sans`, `--font-display`, `--font-mono`. Install the fonts, or the system font shows.

For a real new theme, add one to `packages/tokens/src/themes.ts` in the Keyline repository. It takes about 20 decisions, and the contrast is worked out for you.

## Which colour for what

| For | Use |
|---|---|
| The page, a sunken area, a panel | `bg-background`, `bg-sunken`, `panel` |
| Text, quieter text | `text-foreground`, `text-muted-foreground` |
| The one main action | `Button`, which is primary by default |
| Active, selected, clickable | `text-brand-text`, `bg-brand-soft` |
| Good, careful, bad, neutral news | `success`, `warning`, `destructive`, `info`, each with `-soft` and `-text` |
| Charts | `chart-1` to `chart-5`, in that order |
