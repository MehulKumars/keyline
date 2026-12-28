---
name: keyline
description: Build, restyle or review interface with the Keyline design system - websites, landing pages, dashboards, settings, sign-in, docs, portfolios, game sites, app screens, forms and single components. Use whenever a project has Keyline (components.json with @keyline, an AGENTS.md section between keyline markers, or theme variables such as --brand-soft), when someone asks for Keyline by name, or when a new project needs a look and has none yet.
license: MIT
---

# Building with Keyline

Keyline gives you themes, finished parts and rules, so that your effort goes into the one thing they cannot give: what this page is for.

The tools below come from the `keyline` MCP server. Without it, read `references/parts.md` for the index and get a part with `npx shadcn@latest add MehulKumars/keyline/<name>`.

`${CLAUDE_PLUGIN_ROOT}` below is the folder of this plugin. In a plain clone of the repository it is the clone. Keep that clone outside the project you are working on.

## 1. Settle who it is for

Before any layout, write three lines: who is looking, what they came to do, what they must see first. Take them from the request and the project (README, existing pages, real data). `plan_page` gives the questions for each kind of page. The same recipes are in `references/pages.md`.

If the answer is not there, choose the likely one, go on, and say at the end that you assumed it. Ask only when two answers would lead to two different pages.

## 2. Get the project ready

Look for `components.json`, theme variables and a Keyline section in `AGENTS.md`.

- **Already set up**: keep its theme. Never bring in a second one.
- **Not set up**: choose a theme from where the product is used (`list_themes` with one sentence about the product), then run the setup. It works for Vite, Next, Astro and plain HTML, and is safe to run twice:
  `node ${CLAUDE_PLUGIN_ROOT}/packages/setup/dist/setup.mjs --theme <id> --dir <project>`
- **Has another design system**: respect it. Use Keyline's parts only if asked.

More in `references/theming.md`.

## 3. Find before you build

For each thing on the page, `find_parts` with what it should do, then `get_part` for the rules and an example. Do this for small things too: a badge, an empty state, a copy button.

- Nearly fits: pass `className` or compose it. Do not copy and change it.
- Nothing fits: build it from tokens in the same style, and say so at the end. If it is worth keeping, see `references/adding-a-part.md`.

## 4. Compose with real content

On a landing page the first screen shows the product doing its job: `hero-demo` with a small working or honest example. `hero-statement` is for things that cannot be shown.

Write the real words first, then arrange them. Order by what matters to the reader, not by what the last page had. One loud thing, everything else quiet.

- Use the project's own names, pictures and data. If something is missing, leave the section out or write an obvious placeholder. Never invent customers, numbers or reviews.
- Build phone and desktop together, light and dark together.
- Give every list its empty, loading and error state.

Read the rules once before the first page: `get_rules`, or `DESIGN.md`.

## 5. Check

Run the project's `check-design` script, or `check_code` on each file you wrote, or `node ${CLAUDE_PLUGIN_ROOT}/packages/check/dist/check.mjs <paths>`.

Fix every error, and everything that reads as machine-made. Change the page, not the wording of the check. `// design-ok: reason` is for real exceptions, such as a bank's own logo colour.

## 6. Look

Start the project and take the four pictures:
`node ${CLAUDE_PLUGIN_ROOT}/skills/keyline/scripts/pictures.mjs <address>`

Open each one and look at it. Ask:

- Is the first thing you see the thing they came for?
- Does anything touch an edge, wrap badly, or sit a little out of line?
- Is there a gap that is the same everywhere, so that nothing belongs together?
- Is dark mode designed, or just inverted?
- If the logo were covered, would you know what this product is?

Fix, and take them again. Two rounds is normal.

## 7. Report

In a few lines: what you built, what you assumed about who it is for, which parts you used, what you built yourself because nothing fitted, and what is still a placeholder.
