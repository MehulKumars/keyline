# Kulfi UI in Figma

Code is the source. Figma is a mirror for drawing and for talking about a screen before it is built.

## Bring a theme into Figma

The build writes every theme as files Figma can import itself, with no plugin: `packages/tokens/dist/figma/<theme>.<light or dark>.tokens.json`. The [theme editor](https://mehulkumars.github.io/kulfi-ui/editor) gives the same file for a theme of your own.

1. Open **Local variables** in your Figma file.
2. Right-click the name of a mode and choose **Import mode**.
3. Pick the file.

The names are the same as in the code. `primary` in Figma is `var(--primary)` and `bg-primary`.

## What Figma's plans allow

On the free plan a collection has one mode, so light and dark need two collections. Its MCP server also allows few reads a month. That is why agents look parts up in the code index and the Kulfi UI MCP server, which have no limit, and not in Figma.

## When both change

Change the theme in `packages/tokens/src/themes.ts`, run `pnpm generate`, and import the file again. Do not carry colours back by hand.
