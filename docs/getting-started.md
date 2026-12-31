# Getting started

Kulfi UI puts files into your project: a theme, and the parts you ask for. Nothing is hidden in a package, so you can change every line. What you get depends on the project.

| Your project | What to use |
|---|---|
| Vite or Next with React and Tailwind 4 | All parts. Stay on this page |
| Astro with React and Tailwind 4 | All parts. Stay on this page, and read [Astro](#astro) below |
| Astro without them, or plain HTML | Ready classes: [Without React](without-react.md) |

## Set up

Get Kulfi UI once, next to your project, then run its setup on it.

```bash
git clone https://github.com/MehulKumars/kulfi-ui
node kulfi-ui/packages/setup/dist/setup.mjs --theme pista --dir my-project
```

It adds the theme, tells the part installer about your project, gives AI agents an index of the parts, and adds two scripts: `check-design` finds what breaks the design rules in the code, and `look` opens a running page, measures it and takes pictures. The values and rules of the theme go into `.kulfi/DESIGN.md`, in the [format](https://github.com/google-labs-code/design.md) that design tools and other agents read too. It prints every file it touched and what is left for you to do, which is mostly `npm install` for the fonts. Look first with `--dry-run`. Run it again any time, also after you added Tailwind: it keeps files you changed and takes away what is no longer needed. For Next there is [more to know](nextjs.md).

## Set up by hand

Use this instead when you only want the theme and the parts. If the project has no `components.json` yet, make one. It tells the installer where your files live.

```bash
npx shadcn@latest init
```

Then add a theme. This one is Pista, the safe start. The [themes page](https://mehulkumars.github.io/kulfi-ui/themes) shows all ten at work.

```bash
npx shadcn@latest add MehulKumars/kulfi-ui/theme-pista
```

It writes the colours, sizes, radii, shadows and fonts into your stylesheet as CSS variables, for light and dark.

## Add parts

Every part page has its own command. A part brings the other parts it needs.

```bash
npx shadcn@latest add MehulKumars/kulfi-ui/dialog
```

The file lands in your components folder. Import it like anything else you wrote.

```tsx
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

export function Invite() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>Invite someone</DialogTrigger>
      <DialogContent>
        <DialogTitle>Invite someone</DialogTitle>
      </DialogContent>
    </Dialog>
  )
}
```

## Links that look like buttons

A link goes somewhere and a button does something, so keep the `a` and give it the look. This works in `.astro` files too, without any script in the browser.

```tsx
import { buttonVariants } from '@/components/ui/button'

<a href="/pricing" className={buttonVariants({ variant: 'secondary', size: 'lg' })}>See the price</a>
```

## Astro

Parts that only show something, such as `card` or `badge`, are plain HTML after the build. A part that reacts to people needs a `client:` directive, or it is drawn and does nothing when pressed.

```astro
---
import '../styles/global.css'
import { CopyButton } from '@/components/ui/copy-button'
import { buttonVariants } from '@/components/ui/button'
---
<a href="/work" class={buttonVariants()}>See the work</a>
<CopyButton client:load value="npm create astro" />
```

Use `client:load` for what is on the first screen and `client:visible` for what is further down. Parts made of several pieces, such as a dialog, share state between the pieces. Put the whole dialog in one `.tsx` file and load that file, not each piece.

## Light and dark

Put the class `dark` on the `html` element. Every colour changes with it, and nothing else in your code has to.

In Vite, Astro and plain HTML, setup puts a small script in the `head`. It picks the saved choice, or what the system prefers, before the page is drawn. For a switch, add `theme-toggle`, which also saves the choice:

```bash
npx shadcn@latest add MehulKumars/kulfi-ui/theme-toggle
```

Without React, use the button in [Without React](without-react.md#light-and-dark).

## Build with Claude

In Claude Code, add the plugin once. It brings a skill with the way of working, and a server that finds parts, gives themes and checks the result.

```bash
claude plugin marketplace add MehulKumars/kulfi-ui
claude plugin install kulfi@kulfi
```

Any other agent that speaks MCP can start the same server with `node kulfi-ui/packages/mcp/dist/server.mjs`.

Then say what you want, name Kulfi UI, and name a theme:

> Make a booking page for my pottery studio with Kulfi UI (github.com/MehulKumars/kulfi-ui). Use the Fig theme.

For a whole project, take a [recipe](recipes.md): what to settle first, which parts in which order, and a prompt to paste. There are twelve, from a small shop to restyling a project you already have.

Without the plugin, let it read little, in this order. [DESIGN.md](../DESIGN.md) once: the rules, about 2,000 tokens. [llms.txt](../llms.txt) to find the name of a part. Then two small files for each part: `registry/meta/<name>.json` says when to use it and when not, and `registry/demos/<name>.tsx` shows it working. [catalog.json](../catalog.json) holds the same for all parts at once. It is for programs, and far too long to read.

## When something looks wrong

| You see | Look at |
|---|---|
| No colours at all | The theme command has not run, or your stylesheet is not imported |
| A Tailwind colour does nothing | Tailwind's own palette is switched off. Use names such as `bg-card` and `text-muted-foreground` |
| The right colours, the wrong font | The fonts are packages. Install them with your package manager if the installer could not |
| A popup under other content | Give the root element of your app `isolation: isolate` |
