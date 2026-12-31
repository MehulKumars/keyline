# Restyle an existing project

For a project that works and looks wrong. The goal is a new look with the same behaviour, in steps that can each be undone.

## Settle first

- **Who uses it, and which screen do they use most?** That one comes first, and it decides the theme.
- **The one job:** people can still do everything they did yesterday, in the same places.
- **What may not change?** Addresses, words people know, shortcuts, what tests look for, the company's colour.
- **What is there?** React and Tailwind 4 get the parts. Anything else gets the theme and the [classes](../without-react.md). A project with its own design system keeps it, unless its owner wants to replace it.

## Theme

Choose from where the product is used, not from what it looks like now. A brand colour can stay: put it in the theme's `--brand` variables, see [theming](../theming.md). One theme for the whole project.

## Steps

One branch, one commit for each step. After each step the project runs and can be shipped.

1. **See it as it is.** Pictures of every screen, light and dark, phone and desktop. Run the tests. List the three things that bother people most, and copy the text of each page, section by section. That text is your content.
2. **Dry run.** `node kulfi-ui/packages/setup/dist/setup.mjs --theme <id> --dir . --dry-run`, and read what would change. With Tailwind 3, upgrade first, as its own step.
3. **Theme with a bridge.** Setup switches Tailwind's own palette off, so `bg-blue-600` draws nothing. Before you look at the result, give the old names new values, after the Kulfi UI lines in your stylesheet:

   ```css
   @theme inline {
     --color-blue-600: var(--primary);
     --color-gray-500: var(--muted-foreground);
     --color-gray-200: var(--border);
   }
   ```

   Every screen now has the new colours, and no component was touched.
4. **Small parts everywhere.** Swap one kind at a time through the whole project: `button`, then `field` with `input`, `select`, `checkbox`, `switch`, then `badge`, `dialog`, `dropdown-menu`, `toast`. Keep the handlers, names and labels.
5. **The frame.** `app-shell` or `site-header` and `site-footer`, with the same links in the same order.
6. **One screen at a time,** the most used first. Now the order on the page may change. Use the recipe for that kind of screen, and add the states it never had: `empty`, `skeleton`, `error-page`.
7. **Take the bridge down.** `npm run check-design` names every old colour. White boxes become `panel`, a white page `bg-background`, pale grey `bg-sunken`, dark text `text-foreground`, grey text `text-muted-foreground`, coloured links `text-brand-text`, pale tints `bg-brand-soft`. Red, green and amber become `destructive`, `success` and `warning`. When the list is empty, delete the bridge, the old components and the old styles.

## Leave out

- New features, new claims and new addresses in the same change
- A section, unless you say so at the end
- Restyling two screens at once
- Old and new versions of one part on the same screen for longer than step 4

## Write first

1. The list of what may not change, at the top of the pull request.
2. The three things that bother people, each with the step that fixes it.

## States people forget

- Mails, printed pages, the share picture, charts and embedded widgets still have the old look
- Popups from other libraries appear under or over the new ones
- Dark mode, when the project never had it: set light until every screen is done
- People who had saved a colour or a density

## Check, after each step

- **Code:** `npm run check-design` on what you touched. The whole project will have many findings at first. The number must go down with each step.
- **Pictures:** the same pictures as in step 1, side by side. Explain every difference, or undo it.
- **Keyboard and behaviour:** the tests pass unchanged. If a test must change, behaviour changed, so ask first.

## Prompt

```text
Restyle this project with Kulfi UI (github.com/MehulKumars/kulfi-ui), step by step.
Follow docs/recipes/restyle.md there. Theme: [id, or "suggest one and say why"].

What bothers me most: [...]
What must not change: [...]
Most used screen: [...]

Work on a new branch. Do steps 1 and 2 first, show me the pictures and the list of what
would change, and wait for my yes. Then one commit for each step, with the project running
and the tests passing after every one. No new features. Behaviour, addresses and labels stay.
After each step tell me what looks different and how many findings the checker still has.
```
