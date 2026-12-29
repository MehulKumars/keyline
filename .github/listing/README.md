# Being listed

The shadcn directory at https://ui.shadcn.com/docs/directory lists registries people can add from with `npx shadcn add @name/part`. [`shadcn.json`](shadcn.json) is our entry, ready to send. `tests/node/listing.test.ts` keeps it true.

## The name

`@keyline` belongs to an icon set (keylineicons.com) and `@keyline-ui` to another component library (keyline-ui.dev). The entry says `@keyline-design`, which was free on 29 December 2026. Change it in `shadcn.json` when the name is decided.

## What they ask for

From https://ui.shadcn.com/docs/registry/registry-index:

- The registry is open source and can be read by anyone. It is at `/r/registry.json` on the site.
- It is flat: `/r/registry.json` and every `/r/<name>.json` side by side. The site build writes them.
- `npx shadcn registry validate ./registry.json` passes. There is no `content` in the files of the catalogue.
- The logo is one svg with `var(--foreground)`.

## Send it

1. Fork shadcn-ui/ui and add the object from `shadcn.json` to `apps/v4/registry/directory.json`, in the order of the alphabet.
2. Run `pnpm validate:registries` in their repository.
3. Open a pull request with one sentence on what it is and a link to the site.

After it is merged, say on the getting started page that `npx shadcn add @name/button` works.
