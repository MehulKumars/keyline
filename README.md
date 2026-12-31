<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/docs/public/lockup-dark.svg" />
    <img src="apps/docs/public/lockup-light.svg" alt="Kulfi UI" height="56" />
  </picture>
</h1>

A design system, a React parts library, and the instructions that let an AI agent build with both.

**[See every part at work](https://mehulkumars.github.io/kulfi-ui/)**, or [make a theme](https://mehulkumars.github.io/kulfi-ui/editor).

[![Nine of the pages in Kulfi UI, each in its own theme](docs/images/readme.webp)](https://mehulkumars.github.io/kulfi-ui/parts)

Kulfi is the slow ice cream of India: a few good ingredients, frozen in one mould, in many flavours. This works the same way. The parts keep their shape, and you pick the flavour: Pista, Mango, Kesar, Rose and six more.

## Use it

Set up a project once. With React and Tailwind 4, in Vite, Next or Astro, you get all parts. Without them you get the theme and [ready classes](docs/without-react.md).

```bash
git clone https://github.com/MehulKumars/kulfi-ui
node kulfi-ui/packages/setup/dist/setup.mjs --theme pista --dir my-project
```

A whole product made only from these parts: **[Baton](https://mehulkumars.github.io/kulfi-ui/baton/)**, an issue tracker and its website. Its source is in [`apps/baton`](apps/baton).

Starting something new? A [starter](docs/starters.md) gives you a whole project: an open source site, a web app, a portfolio or a game site.

Then add what you need. The files are copied into your project and are yours to change.

```bash
npx shadcn@latest add MehulKumars/kulfi-ui/button
npx shadcn@latest add MehulKumars/kulfi-ui/dashboard-page
```

## Let Claude build with it

```bash
claude plugin marketplace add MehulKumars/kulfi-ui
claude plugin install kulfi@kulfi
```

Now ask for what you want, in your own words:

> Make a landing page for my screenshot app with Kulfi UI. Use the Rose theme.

The agent gets an index of every part, the design rules, a way to look parts up, and two tools. One reads the code and points out raw colours, sizes off the scale, and the habits that make a page look machine-made. The other opens the running page on a phone and a desk and tells what no code shows: what is cut off, covered, out of line, dead or missing, and whether the totals add up.

It works with Cursor, Codex and others too: **[With an AI](docs/with-an-ai.md)**.

## What is inside

| | |
|---|---|
| **Flavours** | Ten themes: Pista, Blueberry, Fig, Mango, Rose, Jamun, Paan, Kesar, Bubblegum and Malai, in light and dark. Each comes from about 20 decisions. The rest is worked out, with readable contrast tested in every pair |
| **Pages** | Landing pages, dashboard, inbox, chat, settings, sign-in, docs, courses, articles, portfolio, résumé, shop, booking, company pages, game site, press kit, and phone screens |
| **Sections** | Heroes, pricing, app shell, board, billing, CSV import, two-factor login, checkout, code exercises, game menus and more |
| **Components** | Built on Base UI, so keyboard and screen reader behaviour comes with them. Charts, markdown editor, terminal, players and AI chat parts included |
| **Motion** | Parts that explain a change, and a few moments from the print shop: colours that slide into register, pictures that arrive as print dots, a leaflet that unfolds. All stand still for people who prefer less movement |
| **Drawings** | Backgrounds and empty-state illustrations that take the colours of the theme |
| **[Brand kit](docs/brand-kit.md)** | One mark in; favicons, app icons, share pictures and lockups out |
| **Tokens** | CSS, Tailwind, design token JSON, [Figma](docs/figma.md) variables, and plain hex for apps without CSS |

## Read more

[Getting started](docs/getting-started.md), [recipes for twelve kinds of project](docs/recipes.md), [without React](docs/without-react.md), [theming](docs/theming.md), [design rules](DESIGN.md), [building parts](docs/building-parts.md), [the plan](docs/plan.md).

## Work on it

```bash
pnpm install
pnpm dev        # the site
pnpm check      # everything CI runs
pnpm shot button --themes all
```

MIT licence. Fonts are under the SIL Open Font License, icons are [Phosphor](https://phosphoricons.com) (MIT).
