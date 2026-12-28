# Starters

A starter is a whole small project: its pages, routes, titles, icons, light and dark, and a 404 page. Use one when there is nothing yet. For a project that already exists, use [setup](getting-started.md).

```bash
node packages/setup/bin/start.ts <kind> <folder> [--theme id]
cd <folder> && npm install
npm run dev
```

| Kind | Pages | Theme |
|---|---|---|
| `open-source` | Front page, docs with search, changelog | Enamel, or `--theme primer` |
| `web-app` | Sign-in, overview, list, one record, settings | Chalkline |
| `portfolio` | Work, one page per project, résumé that prints, contact | Primer, or `--theme nightshift` for games |

## What to change first

1. `src/content.ts` holds every word, example row and picture path. The example is invented. Search for `TODO`.
2. `src/mark.svg` is the logo, and the icons are made from it. The portfolio has none and uses the initials.
3. In the web app, `src/server.ts` only pretends. Its sign-in lets everyone in until you connect a server.

## How it works

`starters/` holds only pages and words. The script copies them, follows their imports through `catalog.json`, and copies those parts from `registry/`. Then it does what setup does: theme, fonts, the script against a flash of the wrong mode, and `AGENTS.md`. So the parts are never stored twice, and a new project always gets the current ones.

A new kind is a new folder in `starters/` with a `package.json` that names its theme under `keyline`, and a `src/content.ts` that exports `site` with `name`, `description` and `url`. Imports must start with `@/`.

The router works in the browser, so the host has to answer every address with `index.html`.
