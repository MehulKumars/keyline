# Recipes

From a request to a finished page, one short file for each kind of project. For a person with an idea, and for the agent that builds it.

| Recipe | Also asked for as | Theme | Start from |
|---|---|---|---|
| [Open source project site](recipes/open-source-site.md) | repository page, library site, command line tool, GitHub project | Enamel | `open-source-page` |
| [Landing page for a developer tool](recipes/tool-landing.md) | developer product, SDK, API service, editor add-on | Primer | `landing-tool` |
| [Web app, from sign-in to settings](recipes/web-app.md) | product screens, internal tool, app with accounts, client portal | Primer | `app-shell` |
| [Dashboard](recipes/dashboard.md) | monitor, metrics, reports, admin, status wall | Chalkline | `dashboard-page` |
| [Portfolio for someone who makes games and apps](recipes/maker-portfolio.md) | game portfolio, developer portfolio, indie developer site | Nightshift | `portfolio-page` |
| [Game launch site with press kit](recipes/game-site.md) | game, Steam page, trailer, wishlist, demo | Nightshift | `game-page` |
| [Course platform](recipes/course-platform.md) | course, lessons, exercises, learning site, tutorials | Folio | `lesson-page` |
| [Docs site](recipes/docs-site.md) | docs, documentation, guide, reference, knowledge base | Primer | `docs-page` |
| [Phone web app](recipes/phone-app.md) | phone app, mobile app, home screen app, companion app | Lino | `phone-app` |
| [Small shop](recipes/small-shop.md) | shop, online store, products, selling, basket | Awning | `shop-page` |
| [Booking site](recipes/booking-site.md) | booking, reservations, appointments, renting by the hour | Awning | `booking-page` |
| [Restyle an existing project](recipes/restyle.md) | restyle, redesign, refresh, modernise, new look | from the use | your own project |

Nothing fits? Take the nearest one for its questions, and let the content decide the parts.

## If you own the project

Copy the prompt at the end of a recipe, fill in what is in square brackets, and paste it into Claude or Codex. What you put in the brackets decides how good the result is. A real screenshot and three honest sentences are worth more than any wish about style.

With the [plugin](getting-started.md#build-with-claude) the agent can look parts up and check its own work. Without it, the link in the prompt is enough: the recipe, `catalog.json` and `DESIGN.md` are all in the repository.

## If you are the agent

1. **Settle.** Answer the questions from the project: its README, its data, its pages. Ask only when two answers would lead to two different pages. Write down what you assumed.
2. **Set up.** Look for a theme that is already there, and keep it. If the folder is empty, take a [starter](starters.md) when the recipe names one. Otherwise run the setup from [getting started](getting-started.md).
3. **Write.** The words under "Write first" come before any layout.
4. **Build.** Start from the page part, replace its content object, then take out what you have nothing true for. The order in a recipe is a start, not a rule. Skip a step before you fill it with something invented.
5. **Give each list and form its states,** before you begin the next screen.
6. **Check** as below, fix, and check again. Two rounds is normal.
7. **Report** in a few lines: what you built, what you assumed, what is still a placeholder.

Part names are written as in `catalog.json`. Add one with `npx shadcn@latest add MehulKumars/keyline/<name>`. A page brings its blocks along.

## Check, the same for every recipe

**Code.** Use `check_code` on each file you wrote, or `npm run check-design` in a project that was set up. Fix every error, and everything that reads as machine-made. Change the page, not the wording of the check.

**The page.** Start the project, then open it with the page tool. Name the controls people need, and it says when one is missing. It also finds text that is cut off or covered, links to nowhere, pale colours, totals that do not add up, and takes pictures on a phone, a tablet and a desk, in light and dark.

```bash
node keyline/packages/look/dist/look.mjs http://localhost:5173 --expect "Add order, Print"
```

In a project that was set up it is `node .keyline/look.mjs`. Open each picture and look at it. Is the first thing you see the thing people came for? Does anything touch an edge, wrap badly or scroll sideways? Is dark mode designed, or only turned over?

**Keyboard.** Put the mouse away and do the one job of the page. You can always see where you are, Escape closes what opened, and afterwards you are back where you started.

**Slow and broken.** Load it on a slow connection, then with the server off. Turn on "reduce motion" and look once more.
