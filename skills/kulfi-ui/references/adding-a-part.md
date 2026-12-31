# Adding a part

Do this when nothing in Kulfi UI fits and the thing will be used again. For something used once, build it in the project from tokens and move on.

## In a project

Put it in the project's own `components` folder, not in `components/ui`, so an update never overwrites it. Follow the shape of an installed part:

- A function component with a named export, `className` joined last with `cn`, and `data-slot="name"`
- Behaviour from `@base-ui/react` when it has the part, styled by its attributes (`data-open:`, `data-checked:`), composed with `render={<Button />}`
- Only token colours and sizes. Control heights are `h-control-sm`, `h-control-md`, `h-control-lg`
- Hover, press, focus, disabled, loading, empty and very long text all work
- Motion only on `opacity` and `transform`, short, and with a version for reduced motion

Then add a line about it to the project's `AGENTS.md`, outside the Kulfi UI markers, so the next agent finds it.

## In Kulfi UI itself

Three files, described in `docs/building-parts.md` in the repository:

1. `registry/components/<kind>/<name>.tsx`: the part
2. `registry/demos/<name>.tsx`: one to four real situations, the best one first
3. `registry/meta/<name>.json`: `useWhen`, `avoidWhen` and `keywords`

The third file decides whether anyone finds the part. Write `avoidWhen` as "situation: use Other part", because the search follows that pointer. Put the words people really type in `keywords`: "modal" for a dialog, "burger" for a menu.

Run `pnpm generate`, `pnpm check`, then look at it: `pnpm shot <name> --themes all`.
