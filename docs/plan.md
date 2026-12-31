# Plan

## Layers

1. **Tokens** (`packages/tokens`). A theme is about 20 decisions. The build turns them into 128 variables per theme, with contrast solved. Output: CSS, Tailwind, design token JSON, Figma JSON, hex JSON.
2. **Parts** (`registry`). React components on Base UI, motion, backgrounds, illustrations, page sections and whole pages. Copied into a project, never installed as a black box.
3. **Brand kit** (`packages/brand`). One mark in, every favicon, app icon and share picture out.
4. **For agents** (`AGENTS.md`, `DESIGN.md`, `skills`, `packages/mcp`, `packages/check`). An index to look things up, rules to follow, a checker to pass.
5. **Docs** (`apps/docs`). Every part live in every theme, plus the theme editor.
6. **Figma**. The same variables and main components, as a mirror. Code is the source.

## Decisions

| Choice | Why |
|---|---|
| Copy-in parts through the shadcn CLI | You own the code, agents already know the format, and it works from a GitHub repository |
| shadcn variable names, plus our own | Any shadcn part from elsewhere picks up the theme |
| Base UI under the components | Keyboard and screen reader behaviour is done and tested |
| Tailwind's palette switched off | A stray `bg-indigo-500` does nothing, so nobody drifts off the system |
| One JSON file of guidance per part | Docs, the index, the MCP server and the registry all read the same words |
| Code is the source, Figma is the mirror | Figma's free plan has no light and dark modes for variables and a small monthly MCP allowance |
| Phosphor icons | One family, six weights, so icons can change character with the theme |

## What is next, in this order

The order follows one question: what stops most people, or most AI agents, from getting something good out of Kulfi UI today?

| | What | Why here | Done when |
|---|---|---|---|
| 1 | **Pages that everybody can open** | Only a browser could read the site. A search engine, a chat and an AI agent got "not found" for every part | Every page is finished HTML with a text version, and a check fails when one cannot be written. *Done, 31 December 2026* |
| 2 | **Proof that an AI builds better with it** | It is the promise of the project and nobody has measured it | The six jobs in `evals` are built with and without Kulfi UI by the same models, the scores are published, and what went wrong with Kulfi UI is fixed |
| 3 | **One command to begin** | Today it takes a clone of 35 MB and a long path. Others take one line | `npx <name> init` does what the setup script does, on Mac, Linux and Windows |
| 4 | **Be found** | Good parts that nobody knows of help nobody | Listed in the shadcn directory under a name of our own, a first release, topics and a website link on GitHub |
| 5 | **Keep copied parts up to date** | Files are copied, so a fix here does not reach a project there | One command shows what changed in the parts a project has, and takes the fix without losing its own changes. Each release says which parts changed |
| 6 | **More than one browser** | Everything was looked at in Chrome | The checks also run in the engines of Safari and Firefox, and the hard parts were used on a real iPhone, an Android phone and with a screen reader |
| 7 | **Right to left** | Arabic, Hebrew and Urdu read the other way. 140 of the 351 files name left or right | Every part is mirrored correctly, and a picture check keeps it so |
| 8 | **A second whole product** | Baton found more missing parts than any list. It is a tool for a desk | A product for a phone or a shop, built only from these parts, and what was missing added |
| 9 | **Pictures that watch over changes** | A small change can spoil a part far away, and no test sees it | Every change shows which parts look different, before it is merged |
