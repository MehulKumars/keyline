# Your app

A signed-in tool: an overview, a list, one record, settings, sign-in and a 404 page.

- `npm install`, then `npm run dev`. `npm run build` checks the types and writes `dist`.
- Every word and example row is in `src/content.ts`. Replace what is marked `TODO`.
- `src/server.ts` only pretends: sign-in lets everyone in. Connect your server there before real people use this.
- The mark is `src/mark.svg`, and the icons in `public` are made from it. New ones, from a clone of Kulfi UI:
  `node packages/brand/bin/brand.ts --name "Your app" --theme blueberry --mark <this folder>/src/mark.svg --out <this folder>/public`
- A host must answer every address with `index.html`. On Netlify, Vercel and Cloudflare that is one setting.
- `AGENTS.md` tells an AI agent how to add pages in the same style.
