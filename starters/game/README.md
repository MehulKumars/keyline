# Your game

The website of a game: front page, press kit, devlog and a 404 page. Always dark.

- `npm install`, then `npm run dev`. `npm run build` checks the types and writes `dist`.
- Every word and picture path is in `src/content.ts`. The game there is an example. Replace what is marked `TODO`.
- Pictures go in `public/pictures`. Until one is there, a drawing says what belongs in its place and how large.
- The mark is `src/mark.svg`, and the icons in `public` are made from it. New ones, from a clone of Keyline:
  `node packages/brand/bin/brand.ts --name "Your game" --theme nightshift --mode dark --mark <this folder>/src/mark.svg --out <this folder>/public`
- A host must answer every address with `index.html`. On Netlify, Vercel and Cloudflare that is one setting.
- `AGENTS.md` tells an AI agent how to add pages in the same style.
