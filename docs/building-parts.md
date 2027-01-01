# Building parts

Read `DESIGN.md` first. Then copy the shape of `registry/components/ui/button.tsx` and `dialog.tsx`.

## Three files per part

| File | What it is |
|---|---|
| `registry/components/<ui, motion, backgrounds, illustrations, blocks, pages>/<name>.tsx` | The code people copy |
| `registry/demos/<name>.tsx` | One to four named exports, each a real situation. The first in the file is the best one |
| `registry/meta/<name>.json` | Guidance. See `registry/meta/dialog.json`. `kind` is `ui`, `motion`, `background`, `illustration`, `block`, `page`, `hook` or `lib` |

`pnpm generate` finds them, works out dependencies from the imports and fails if something is missing. Do not edit `registry.json`, `catalog.json`, `llms.txt` or the index in `AGENTS.md`.

## Code

- React 19, function components, named exports, `ref` is a normal prop. No `forwardRef`, no default exports.
- Behaviour comes from `@base-ui/react/<name>` whenever it has the part. Style by its attributes: `data-open:`, `data-checked:`, `data-highlighted:`, `data-starting-style:`, `data-ending-style:`, `data-popup-open:`. Compose with `render={<Button />}`, not `asChild`.
- Every part has `data-slot="name"` and takes `className`, joined last with `cn`.
- Import only with `@/`: `@/lib/cn`, `@/components/ui/button`, `@/hooks/use-x`. No relative imports.
- Icons: `import { XIcon } from '@phosphor-icons/react'`. Every icon name ends in `Icon`.
- Motion: CSS transitions for open, close, hover and press. `motion/react` only for layout changes, gestures and lists, with presets from `@/lib/motion`.
- Colours, sizes, radii, shadows and durations come from tokens. Control heights are `h-control-sm`, `h-control-md`, `h-control-lg`.
- Comment only what surprises. Give a one-line JSDoc to props and variants whose use is not obvious.
- What only the reader's browser knows has to wait for it: the time, the time zone, the size of the window. `useNow` and `useInBrowser` from `@/hooks/use-now` do that. A test draws every demo on a server, opens it in another country forty days later and fails when anything is different.
- A part that a project imports and does not use must weigh nothing there. Write `export function Dialog(props) { return <DialogPrimitive.Root {...props} /> }` and not `export const Dialog = DialogPrimitive.Root`, which makes bundlers keep all of it, and put `/* @__PURE__ */` before a call that runs while the file loads. A test checks it.
- Hundreds of the same part may change at once, in a table. Use `fade-in-use` on small controls, so that only the one somebody is on fades.
- No new packages without a reason written in the pull request.

## It is done when

1. `pnpm check` passes.
2. You looked at pictures: `pnpm shot <name> --themes all` for the look, `--width 390` for the phone. Fix what looks off: uneven padding, text touching edges, low contrast, things out of line.
3. It works with the keyboard, focus is visible, and icon-only controls have a name.
4. Empty, loading, error, disabled and very long text do not break it, where they can happen.
5. Demo text is specific and believable, from different kinds of products. No lorem ipsum, no "John Doe", no invented praise or company logos.

## Git

One branch and one pull request per feature. Small commits with a plain sentence as the message. Author is Mehul Kumar (set in the repo config).
