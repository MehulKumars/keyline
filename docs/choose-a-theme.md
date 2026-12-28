# Choose a theme

Pick a theme by where the product is used, not by which one you like. You look at your own product for a week. The people who use it look at it for years, on their screen and in their light.

## Six questions

Go down the list and stop at the first yes.

1. **Do pictures or video do the talking?** A game, a film, a band, a gallery. Take **Nightshift**. It was drawn for the dark first, so pictures glow and the interface steps back.
2. **Will people read for more than five minutes?** A course, docs, a blog, a case study. Take **Folio**. It has a book face for headlines, a body of 16px and few boxes.
3. **Is it open all day, full of rows and numbers?** A dashboard, an admin panel, a monitor. Take **Chalkline**. Controls are 32px high and body text is 14px, so more fits on the screen.
4. **Is it held in one hand, by people who did not have to use it?** A phone app, something for the home. Take **Lino**. Controls are 44px high, which is the size of a thumb.
5. **Does it have one chance to be noticed?** A launch, an event, an open source project. Take **Enamel**. The headlines are heavy and the yellow is loud.
6. **None of these, or you do not know yet.** Take **Primer**. It is quiet enough to fit almost anywhere, and you can change it later.

The order matters. A game shop is also held in one hand, but its pictures decide whether anyone stays. What people came for goes before how they hold it.

## What the numbers say

| Theme | Body | Control | Radius | Panels are held by | Pace |
|---|---|---|---|---|---|
| Primer | 15px | 36px | 8px | A line | 1 |
| Chalkline | 14px | 32px | 5px | A line | 0.85 |
| Folio | 16px | 38px | 4px | A change of tone | 1.05 |
| Enamel | 16px | 40px | 12px | A change of tone | 1 |
| Lino | 16px | 44px | 16px | A shadow | 1.1 |
| Nightshift | 16px | 38px | 3px | A change of tone | 1.15 |

None of these is only style. A small control saves room for people with a mouse, and is hard to hit for a thumb. A line keeps thirty small panels apart. A shadow would turn thirty panels into fog. A fast pace is right for work, and a slower one feels friendly when you are not in a hurry.

## When two fit

- **A tool with a website.** Use the theme of the tool for both. The website should look like the thing people will get. `landing-tool` is drawn for Primer and `landing-app` for Lino.
- **Docs of a tool.** The same theme again. Inside the docs, `Prose` takes care of the reading.
- **Two themes on one page.** Only when the page shows two things, such as a dark game scene on a light studio site. Put `data-theme` on that section. [Theming](theming.md) shows how.
- **You still cannot decide.** Take the most crowded screen you have, not the prettiest, and put it in both. The one that still works there wins.

```bash
pnpm shot dashboard-page --themes primer,chalkline --modes light,dark
```

Judge pictures of a real screen. A page of buttons looks good in every theme.

## What each is not for

| Theme | Do not use it for | Because |
|---|---|---|
| Primer | Things that must be loud in the first second | Its whole job is to be quiet |
| Chalkline | Marketing pages | Tight spacing makes a sales page look cramped |
| Folio | Data tables and settings | Book type and few lines do not hold many small parts |
| Enamel | Health, money, anything calm | Loud yellow next to a bank balance worries people |
| Lino | Developer tools, dense data | Round 44px controls eat the room that rows need |
| Nightshift | Long text in daylight | Light text on a dark ground tires the eyes in a bright room |

## Dark mode is a separate question

Every theme has both modes. Do not pick Nightshift because you want a dark mode. Pick it because pictures lead.

Follow the system by default and let people change it. `useTheme` and `ThemeToggle` do that.

## Then make it yours

A theme is a start. When a product has its own colour, change the theme and not the parts. Before you do, know what each decision does to people:

- **Brand colour** changes what "active" and "selected" look like. A very pale one hands that job to ink. [Colour](colour.md) tells you why.
- **Radius** changes the mood most, for the least work. Small is exact, large is friendly.
- **Unit and control height** change how much fits, and how easy it is to hit.
- **Headline face** changes the voice. It is the thing people remember.

Change one at a time and look at three real screens after each. The [theme editor](https://mehulkumars.github.io/keyline/editor) shows every change on real screens, in light and dark.

## For agents

Read the `goodFor` and `notFor` lines in `catalog.json`, or in `packages/tokens/src/themes.ts`. They are the source, and may list themes that are newer than this page. Say which theme you took and give the reason in one sentence. If the project already has one, keep it.
