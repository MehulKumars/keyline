# Your project

The website of an open source project: front page, docs, changelog and a 404 page.

- `npm install`, then `npm run dev`. `npm run build` checks the types and writes `dist`.
- Every word is in `src/content.ts`. It describes an example. Replace what is marked `TODO`.
- The mark is `src/mark.svg`. The icons and the share picture in `public` are made from it.
- New icons, from a clone of Kulfi UI: 
  `node packages/brand/bin/brand.ts --name "Your project" --theme mango --mark <this folder>/src/mark.svg --out <this folder>/public`
- A host must answer every address with `index.html`. On Netlify, Vercel and Cloudflare that is one setting.
- `AGENTS.md` tells an AI agent how to add pages in the same style.
