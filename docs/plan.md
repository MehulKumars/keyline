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

## Where we stand

On 1 January 2027 we built [the same screen in eight libraries](../compare/README.md) and measured it: Kulfi UI, shadcn/ui, MUI, Ant Design, Mantine, Chakra UI, HeroUI and Radix Themes.

| | Kulfi UI | Best of the others | Place |
|---|---|---|---|
| Usable by everybody, of 32 checks | 32 | 29, MUI | 1 |
| Change 500 rows | 339 ms | 346 ms, Radix Themes | 1, shared |
| Show 500 rows | 570 ms | 551 ms, Radix Themes | 1, shared |
| Open a dialog | 104 ms | 112 ms, Ant Design and Mantine | 1, shared |
| One button, with styles and React | 86 kB | 91 kB, shadcn/ui | 1 |
| The whole screen, with styles and React | 170 kB | 161 kB, MUI | 2 |
| Kinds of controls and data parts | 15 are missing that at least one of them has | Mantine and Ant Design have most of them | behind |
| Reads from right to left | no | Most of them, shadcn/ui included | behind |
| Tried with a screen reader, Safari, Firefox | no | HeroUI, through React Aria | behind |

## Milestones

Each has a number, so that nobody has to guess whether it is reached. What a library does best is named, because that is what we take.

| | Milestone | Taken from | Reached when |
|---|---|---|---|
| 1 | **Everybody can use it, and it is quick** | Radix for speed, React Aria for care | 32 of 32 checks, and no library is clearly faster. *Done, 1 January 2027* |
| 2 | **Lighter** | `cn` of shadcn/ui, which a project can cut to what it uses | Every page is lighter than with shadcn/ui: 170 against 171 kB for the whole screen, 86 against 91 for a button, 104 against 108 for the long table. *Done, 1 January 2027.* Our own class helper replaced two packages and halved their weight. Getting under MUI, 161 kB, would mean giving up Base UI, and its keyboard behaviour is worth more than 10 kB |
| 3 | **Nothing is missing** | Ant Design and Mantine for data and forms | These exist, as good as the rest: date range field, time field, multi select, tree select, cascader, transfer list, list for ten thousand rows, masked and phone input, QR code, overflow list, spoiler, wizard, masonry, floating window, number formatter |
| 4 | **Any language** | MUI, shadcn/ui and React Aria | All parts are mirrored for Arabic, Hebrew and Urdu, a picture check keeps it so, and every built-in word can be translated in one place |
| 5 | **Any browser, and real people** | React Aria, which tests by hand | The checks also run in the engines of Safari and Firefox. The hard parts were used on an iPhone, an Android phone and with two screen readers |
| 6 | **One command, and it stays up to date** | The command line of shadcn/ui | `npx kulfi-ui init` does what the setup script does, and `npx kulfi-ui update` takes a fix into copied files without losing your own changes |
| 7 | **Proof that an AI builds better with it** | Nobody measures this | The six jobs in `evals` are built with and without Kulfi UI by the same models, and the scores are published |
| 8 | **Be found** | | An address of our own, an entry in the shadcn directory, a first release |
| 9 | **A second whole product** | | A product for a phone or a shop, built only from these parts, and what was missing added |
| 10 | **Pictures that watch over changes** | Ant Design | Every change shows which parts look different before it is merged |

Done before: every page of the website is finished HTML with a text version, 31 December 2026.
