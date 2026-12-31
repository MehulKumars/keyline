---
name: keyline
description: Build, restyle or review interface with the Keyline design system - websites, landing pages, dashboards, settings, sign-in, docs, portfolios, game sites, app screens, forms and single components. Use whenever a project has Keyline (components.json with @keyline, an AGENTS.md section between keyline markers, or theme variables such as --brand-soft), when someone asks for Keyline by name, or when a new project needs a look and has none yet.
license: MIT
---

# Building with Keyline

Keyline gives you themes, finished parts and rules, so that your effort goes into the one thing they cannot give: what this page is for.

The tools below come from the `keyline` MCP server. Without it, search the index next to this file instead of reading all of it: `grep -i -A 3 "filter" references/parts.md`. Get a part with `npx shadcn@latest add MehulKumars/keyline/<name>`.

`${CLAUDE_PLUGIN_ROOT}` below is the folder of this plugin. In a plain clone of the repository it is the clone. Keep that clone outside the project you are working on.

## 1. Settle who it is for

Before any layout, write these five lines and keep them:

- **Who** is looking, and where: at a desk, on a phone at the door, on a screen on the wall.
- **Job:** what they came to do, in one sentence.
- **First:** the one thing they must see before anything else.
- **Controls:** the names of what they need for the job, as they will stand on the page: Add order, Filter by day, Print.
- **Loud:** the one thing that may be loud, and it comes from the subject. A real picture, a real number, the product working.

Take them from the request and the project (README, existing pages, real data). `plan_page` gives the questions for each kind of page. The same recipes are in `references/pages.md`.

These lines are a promise. At the end each of them is held against the finished page, so write only what you will build.

If the answer is not there, choose the likely one, go on, and say at the end that you assumed it. Ask only when two answers would lead to two different pages.

## 2. Get the project ready

Look for `components.json`, theme variables and a Keyline section in `AGENTS.md`.

- **Already set up**: keep its theme. Never bring in a second one.
- **Not set up**: choose a theme from where the product is used (`list_themes` with one sentence about the product), then run the setup. It works for Vite, Next, Astro and plain HTML, and is safe to run twice:
  `node ${CLAUDE_PLUGIN_ROOT}/packages/setup/dist/setup.mjs --theme <id> --dir <project>`
- **Has its own look, and the request is a new look for everything**: `plan_page` with "restyle", then the setup. Say that every page will change.
- **Has its own look, and the request is one part**: do not run the setup and do not add a theme. Both change every page, because Tailwind's own colours stop working. Do this instead:
  1. Look for the part in the project first. If it has a dialog, use that one.
  2. Otherwise `get_part` with show "code", and write the file yourself next to the project's own parts. Do not run `shadcn add`: it also brings Keyline's Button and may write over the project's.
  3. Change the imports to the project's own button, icons and class helper, which is often `@/lib/utils`. Install `@base-ui/react`, which holds the behaviour.
  4. Change the names only Keyline has: `bg-overlay` to `bg-black/50`, `duration-panel` to `duration-250`, `duration-quick` to `duration-150`, `panel` to the card classes of the project, `h-control-md` to the height of its buttons. Take out `pressable`, `hit-area` and `type-display`. Colours, corners and shadow come from a part the project already has. With Tailwind 3, `data-ending-style:` is written `data-[ending-style]:`.
  5. Open it beside an existing screen. It must look as if it had always been there.

More in `references/theming.md`.

## 3. Find before you build

For each thing on the page: if you know its name, from `plan_page` or the list in `AGENTS.md`, go straight to `get_part` for the rules and an example. If not, `find_parts` with what it should do. Do this for small things too: a badge, an empty state, a copy button.

- Nearly fits: pass `className` or compose it. Leave the files in `components/ui` as they came, so that a later update does not undo your work.
- A whole page (`components/pages`) is a starting point, filled with an invented product. Open the file, replace its text, data, drawings and links, and take out sections you have nothing true for. None of the sample may be left.
- Nothing fits: build it from tokens in the same style, and say so at the end. If it is worth keeping, see `references/adding-a-part.md`.

## 4. Compose with real content

The first screen of a website shows the thing itself. Software people can try: `hero-demo` with a small working piece. A game, film, place or food: `hero-media` or `game-hero` with real pictures. Only when there is nothing to show yet: `hero-statement`.

Write the real words first, then arrange them. Order by what matters to the reader, not by what the last page had. One loud thing, everything else quiet.

- Use the project's own names, pictures and data. If something is missing, leave the section out or write an obvious placeholder. Never invent customers, numbers or reviews.
- Build phone and desktop together, light and dark together.
- Give every list its empty, loading and error state.

Read the rules once before the first page: `get_rules`, or `DESIGN.md`.

## 5. Check the code

Run the project's `check-design` script, or `check_code` on each file you wrote, or `node ${CLAUDE_PLUGIN_ROOT}/packages/check/dist/check.mjs <paths>`.

Fix every error, and everything that reads as machine-made. Change the page, not the wording of the check. `// design-ok: reason` is for real exceptions, such as a bank's own logo colour.

## 6. Look at the page

Code that reads well can still look wrong. Start the project and open the page with the page tool. Give it the controls from your five lines:

`node ${CLAUDE_PLUGIN_ROOT}/packages/look/dist/look.mjs <address> --expect "Add order, Filter by day, Print"`

In a project that was set up it is `node .keyline/look.mjs`, and on the MCP server `look_at_page`. It opens the page on a phone, a tablet and a desk, in light and dark, and says what is cut off, covered, out of line, too pale, nameless, dead or missing, whether the totals add up, and what is seen first. `--press "New order"` presses something before it looks, for dialogs, menus and tabs.

1. **Fix everything under "Wrong".** Then run it again.
2. **Open every picture** and decide about each thing under "Look at these". The marked pictures show where it is.
3. **Hold your five lines against the pictures**, not against the code. Is what is seen first what you wrote down? Can the job be done, from the first press to the last? Is the loud thing really there?
4. Ask what no tool can: does the space say what belongs together, or is it the same everywhere? Is dark mode designed, or only turned over? If the logo were covered, would you know what this is?

Do the job yourself once: `--press` the main button and look at what comes. Then the empty state, the wrong input and the slow answer.

Two or three rounds are normal. When the same finding comes back a third time, the layout is wrong and not the class.

## 7. Report

In a few lines: what you built, your five lines and whether each of them is kept, what you assumed about who it is for, which parts you used, what you built yourself because nothing fitted, and what is still a placeholder.
