# Kulfi UI

A design system and React parts library, made so that people and AI agents can build good interfaces quickly. This file is for agents that work in this repository. Projects that use Kulfi UI get their own short section, written by `packages/setup`.

## Before you build interface

1. Look for the part in the names at the end of this file. `grep '^- dialog:' llms.txt` says in one line what it does. If a part exists, use it. If it nearly fits, pass `className` or compose it.
2. Read `DESIGN.md` once per session. It is short, and says why where the reason is not plain.
3. Read `registry/meta/<name>.json` for when to use a part and when not to, and `registry/demos/<name>.tsx` for how.
4. When done, run `pnpm check-design <files>`, then `pnpm look <address>` on the running page. It says what is cut off, covered, out of line or dead, and takes pictures. Looking at them is the job.

The first screen of a website shows the thing itself. Software people can try: `hero-demo` with a small working piece. A game, film, place or food: `hero-media` or `game-hero` with real pictures. Only when there is nothing to show yet: `hero-statement`.

## What is where

| Path | What it is |
|---|---|
| `DESIGN.md` | The rules for how things look, move and read |
| `packages/tokens/src/themes.ts` | The themes. About 20 decisions each. Everything else is worked out from them |
| `registry/components`, `registry/lib` | The parts people copy into projects |
| `registry/demos/<name>.tsx` | Each part in real situations. Docs and tests use the same file |
| `registry/meta/<name>.json` | When to use it, when not, rules, search words |
| `packages/check` | The design checker, also as one file: `packages/check/dist/check.mjs` |
| `packages/look` | The page tool: opens a running page, measures it, takes pictures. As one file: `packages/look/dist/look.mjs` |
| `packages/mcp` | The MCP server, also as one file: `packages/mcp/dist/server.mjs` |
| `skills/kulfi-ui`, `.claude-plugin` | The skill and the plugin that carry all this into other projects |
| `apps/docs` | The website. `/bench/<name>` shows one part on an empty page |
| `apps/baton` | A whole product made from the parts: an issue tracker and its website, with a theme of its own. Look here for how parts work together in a real app |

## Commands

| Command | What it does |
|---|---|
| `pnpm check` | Everything GitHub runs, from the same file: generate, lint, design, types, tests and both builds. About three minutes |
| `pnpm generate` | Rebuilds every generated file |
| `pnpm format` | Fixes formatting |
| `pnpm check-design [paths]` | Finds what breaks `DESIGN.md`. `--rules` lists the rules |
| `pnpm look <address>` | Opens a page on a phone, a tablet and a desk, says what is wrong and takes pictures. `--expect "Save, Print"` names what people need |
| `pnpm shot <names>` | Pictures of parts in `shots/`. Add `--themes all`, `--width 390`, `--click "Label"` |
| `pnpm dev` | The website, with live reload |

## Rules that are easy to miss

- Never edit a generated file: `registry.json`, `catalog.json`, `llms.txt`, `registry/items.gen.json`, anything in `packages/*/dist`, or the index below. Change the source and run `pnpm generate`. CI fails when they are out of date.
- Colours, sizes, radii, shadows and durations come from tokens. Tailwind's own colours do not exist here, so `bg-indigo-500` draws nothing.
- Behaviour comes from Base UI (`@base-ui/react`), composed with `render={<Button />}`. There is no Radix and no `asChild`.
- Import with `@/` only: `@/components/ui/button`, `@/lib/cn`.
- Icons come from `@phosphor-icons/react`, and their names end in `Icon`.
- Do not add a package without a reason in the pull request.
- Demo text is specific and believable. No invented customers, numbers or praise.

## Common jobs

**Add a part.** Follow `docs/building-parts.md`: three files (component, demo, meta), then `pnpm generate`. The index, the search, the registry and the docs pick it up by themselves.

**Change how everything looks.** Change the theme in `packages/tokens/src/themes.ts`, not the parts. If a part looks wrong in only one theme, the part has a fixed value that should be a token.

**Add a rule.** If a machine can check it, add it to `packages/check/src/rules.ts` with snippets it must catch and snippets it must leave alone in `tests/check-design.test.ts`. Run it on `registry` before you trust it.

**Fix something the checker says wrongly.** Fix the rule. Use `// design-ok: reason` only when the line is a real exception.

## Git

One branch and one pull request for each feature, then merge. Never commit to `main` directly. Small commits, each with a plain sentence that says what changed. The author is Mehul Kumar, as set in the repository, with no tool names in commits or pull requests.

`main` is locked: it takes only a pull request whose `check` has passed and that is up to date with `main`.

1. Once per copy of the project: `git config core.hooksPath .githooks`. It runs `pnpm check` before every push. Never use `git push --no-verify`.
2. When GitHub fails, reproduce it here first, then push the fix. Do not push to find out whether something works.
3. After two failed rounds on the same pull request, stop and tell Mehul what fails and why.
4. No test may depend on a live website, or fail because a machine is slow or a list grew by one. Do not raise a limit, skip a test or add a retry to get a pass, unless you say so in the pull request.

## Parts

<!-- parts:start -->
### Components

- Actions: `action-bar`, `button`, `button-group`
- Assistant: `diff-view`, `prompt-input`, `reasoning`, `source-list`, `tool-call`
- Brand: `logo`
- Charts: `area-chart`, `bar-chart`, `bar-list`, `burn-up-chart`, `chart`, `chart-card`, `cohort-table`, `donut-chart`, `funnel`, `heatmap`, `line-chart`, `range-chart`, `ring`, `scatter-chart`, `small-multiples`, `sparkline`, `timeline-chart`
- Data: `data-table`, `item`, `row-list`, `stat`, `stepper`, `table`, `timeline`, `tree`
- Developer: `build-steps`, `file-tree-diff`, `install-command`, `json-view`, `key-values`, `log-viewer`, `resizable-panels`, `terminal`
- Display: `avatar`, `badge`, `card`, `code-block`, `copy-button`, `description-list`, `loop-video`, `prose`, `separator`
- Feedback: `alert`, `empty`, `meter`, `progress`, `skeleton`, `spinner`
- Forms: `calendar`, `checkbox`, `color-picker`, `combobox`, `date-picker`, `field`, `file-drop`, `form`, `inline-edit`, `input`, `input-group`, `label`, `number-field`, `otp-field`, `password-field`, `picker`, `radio-group`, `rating`, `select`, `slider`, `switch`, `tag-input`, `textarea`, `toggle`, `toggle-group`
- Media: `audio-player`, `carousel`, `image-crop`, `video-player`
- Navigation: `accordion`, `breadcrumb`, `collapsible`, `command`, `kbd`, `link`, `menubar`, `navigation-menu`, `pagination`, `scroll-area`, `shortcut-sheet`, `sidebar`, `tabs`, `toolbar`
- Overlays: `alert-dialog`, `context-menu`, `dialog`, `drawer`, `dropdown-menu`, `popover`, `preview-card`, `sheet`, `toast`, `tooltip`
- Phone: `action-sheet`, `fab`, `grouped-list`, `pull-refresh`, `safe-area`, `screen-header`, `swipe-row`, `tab-bar`
- Writing: `annotation`, `markdown`, `markdown-editor`, `mention-input`, `reactions`, `save-status`, `version-history`

### Motion

- Lists: `expand-card`, `layout-switch`, `presence-list`, `reorder-list`, `stack-cards`
- Pictures and pages: `compare`, `cursor-preview`, `flow-lines`, `fold-out`, `page-transition`, `print-in`, `scroll-progress`, `scroll-steps`, `ticker`, `tilt-frame`, `zoom-image`
- Rare moments: `confetti`, `draw-in`, `product-tour`, `stamp`
- State changes: `async-button`, `auto-height`, `dock`, `hold-button`, `slide-confirm`, `swap`, `theme-toggle`, `timed-undo`
- Words and numbers: `correction`, `elastic-type`, `flap-text`, `flip-digits`, `in-register`, `number-roll`, `reveal`, `scroll-ink`

### Backgrounds

- Drawn: `contours`, `crop-marks`, `dimensions`, `guilloche`, `halftone`, `hatching`, `keylines`
- Surfaces: `relief`

### Illustrations

- Empty: `empty-folder`, `empty-inbox`, `first-project`, `no-results`, `nothing-yet`
- Good moments: `all-done`, `message-sent`, `payment-received`, `trash-emptied`
- Patterns: `pattern-tiles`
- Scenes: `game-shelf-scene`, `lecture-desk-scene`, `shop-front-scene`, `workbench-scene`
- System: `locked`, `not-found`, `offline`, `reading-file`, `something-broke`, `under-repair`, `waiting-approval`

### Blocks (page sections)

- App: `activity-feed`, `agenda`, `app-shell`, `billing`, `board`, `chat`, `danger-zone`, `edit-grid`, `file-browser`, `filter-bar`, `filter-builder`, `integrations`, `leaderboard`, `members`, `month-view`, `notifications`, `overview`, `page-header`, `phone-stage`, `record-detail`, `roadmap`, `settings-section`, `setup-checklist`, `split-inbox`, `survey`, `usage`
- App flows: `api-keys`, `audit-log`, `delete-account`, `export-dialog`, `import-wizard`, `invite-accept`, `passkey-setup`, `plan-change`, `share-dialog`, `two-factor-setup`, `webhooks`
- Booking: `booking-summary`, `slot-picker`, `week-view`
- Company: `invoice`
- Developer: `api-reference`
- Discussion: `comment-thread`
- Game: `dialogue-box`, `game-hero`, `game-menu`, `game-settings`, `hud-bars`, `inventory-grid`, `key-bindings`, `level-select`, `loading-screen`, `media-strip`, `objective-tracker`, `platform-links`, `release-timeline`, `result-screen`, `save-slots`, `subtitles`
- Learning: `algorithm-view`, `certificate`, `code-exercise`, `course-map`, `flash-cards`, `progress-card`, `quiz-result`, `step-through`
- Reading: `article-header`, `article-list`, `changelog-entry`, `docs-layout`, `exercise`, `lesson-layout`, `table-of-contents`
- Shop: `basket`, `checkout`, `order-status`, `product-detail`, `product-list`
- Showcase: `case-section`, `contact-panel`, `experience-list`, `person-intro`, `project-grid`, `project-hero`, `project-index`
- Sign in: `onboarding-steps`, `reset-password`, `sign-in`, `sign-up`, `verify-code`
- Site: `announcement-bar`, `closing-action`, `comparison`, `feature-index`, `feature-pair`, `feature-story`, `gallery`, `hero-demo`, `hero-media`, `hero-statement`, `how-it-works`, `logo-row`, `newsletter`, `pricing`, `questions`, `quote`, `site-footer`, `site-header`, `specs`, `team`
- System: `cookie-notice`, `error-page`, `maintenance`, `missing-page`, `offline-notice`

### Pages (whole screens)

- App pages: `chat-page`, `dashboard-page`, `inbox-page`, `monitor-page`, `phone-app`, `search-page`, `settings-page`
- Booking: `booking-page`
- Company pages: `about-page`, `contact-page`, `help-page`, `legal-page`, `pricing-page`, `status-page`, `waitlist-page`
- Game: `game-page`, `press-kit-page`
- Landing pages: `landing-app`, `landing-launch`, `landing-tool`
- Learning pages: `course-page`, `practice-page`
- Phone pages: `phone-camera`, `phone-detail`, `phone-onboarding`, `phone-paywall`, `phone-profile`, `phone-screenshots`, `phone-search`
- Reading: `article-page`, `changelog-page`, `docs-page`, `lesson-page`
- Shop: `shop-page`
- Showcase: `case-study-page`, `open-source-page`, `portfolio-page`, `resume-page`
- Sign in: `sign-in-page`
- System: `not-found-page`

### Hooks

- Hooks: `use-box`, `use-gamepad`, `use-hotkeys`, `use-now`, `use-theme`

### Helpers

- App flows: `csv`
- Helpers: `app-link`, `button-variants`, `chart-base`, `cn`, `illustration`, `money`, `motion`, `run-code`, `scene`, `surface`, `theme-script`, `unwired`
- Overlays: `menu-styles`
<!-- parts:end -->
