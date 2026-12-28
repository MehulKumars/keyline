# Getting started

You need a React project with Tailwind 4. Keyline puts files into it: a theme, and the parts you ask for. Nothing is hidden in a package, so you can change every line.

## Set up

Get Keyline once, then run its setup on your project. It works for Vite, Next, Astro and plain HTML.

```bash
git clone https://github.com/MehulKumars/keyline
node keyline/packages/setup/dist/setup.mjs --theme primer --dir my-project
```

It adds the theme, tells the part installer about your project, gives AI agents an index of the parts, and adds a `check-design` script that finds what breaks the design rules. It prints every file it touched and what is left for you to do, which is mostly `npm install` for the fonts. Look first with `--dry-run`. Run it again any time: it keeps files you changed. For Next there is [more to know](nextjs.md).

## Set up by hand

Use this instead when you only want the theme and the parts. If the project has no `components.json` yet, make one. It tells the installer where your files live.

```bash
npx shadcn@latest init
```

Then add a theme. This one is Primer, the safe start. The [themes page](https://mehulkumars.github.io/keyline/themes) shows all six at work.

```bash
npx shadcn@latest add MehulKumars/keyline/theme-primer
```

It writes the colours, sizes, radii, shadows and fonts into your stylesheet as CSS variables, for light and dark.

## Add parts

Every part page has its own command. A part brings the other parts it needs.

```bash
npx shadcn@latest add MehulKumars/keyline/dialog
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

## Dark mode

Put the class `dark` on the `html` element. Every colour changes with it, and nothing else in your code has to.

```tsx
document.documentElement.classList.toggle('dark')
```

## Build with Claude

In Claude Code, add the plugin once. It brings a skill with the way of working, and a server that finds parts, gives themes and checks the result.

```bash
claude plugin marketplace add MehulKumars/keyline
claude plugin install keyline@keyline
```

Any other agent that speaks MCP can start the same server with `node keyline/packages/mcp/dist/server.mjs`.

Then say what you want, name Keyline, and name a theme:

> Make a booking page for my pottery studio with Keyline (github.com/MehulKumars/keyline). Use the Folio theme.

Without the plugin, three files are there for it to read. [llms.txt](../llms.txt) lists every part in one line each. [catalog.json](../catalog.json) says when to use a part and when to use another one. [DESIGN.md](../DESIGN.md) holds the rules that keep a page from looking machine-made.

## When something looks wrong

| You see | Look at |
|---|---|
| No colours at all | The theme command has not run, or your stylesheet is not imported |
| A Tailwind colour does nothing | Tailwind's own palette is switched off. Use names such as `bg-card` and `text-muted-foreground` |
| The right colours, the wrong font | The fonts are packages. Install them with your package manager if the installer could not |
| A popup under other content | Give the root element of your app `isolation: isolate` |
