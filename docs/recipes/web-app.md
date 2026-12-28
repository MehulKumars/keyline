# Web app, from sign-in to settings

For a product with accounts, a list of things and one page for each thing.

## Settle first

- **Who uses it, how often, and beside what?** A tool open all day and one opened on Sundays need different first screens.
- **What is the thing?** Invoices, patients, builds. Name it once and use that word on every screen.
- **The one job of the first screen:** say what needs the person today.
- **What is real?** The data model, the roles, the ways to sign in. Do not draw screens for data you do not have.

## Theme

Primer for most products. Chalkline when people compare rows all day. Lino when it is for a household and not for work.

## Parts, screen by screen

| Screen | Parts |
|---|---|
| Come in | `sign-in-page` with `sign-in`, then `sign-up`, `verify-code`, `reset-password` |
| First minutes | `onboarding-steps` for what must be answered, `setup-checklist` for what can wait |
| The frame | `app-shell` with `notifications`. One frame for all screens below |
| Home | `page-header`, `overview` |
| The list | `page-header`, `filter-bar`, `data-table` to compare or `item` to recognise |
| One thing | `record-detail`, with `activity-feed` when several people work on it |
| Settings | `settings-page`, which holds `settings-section`, `members`, `billing`, `danger-zone` |
| Trouble | `error-page`, `missing-page`, `offline-notice`, `toast`, `alert-dialog` |

Build them in this order: the frame, the list, one thing, home, sign-in, settings. The list shows early if the data model is right. `settings-page` brings its own `app-shell`. Put its content into yours, so there is one frame.

## Leave out

- Charts on the home screen, until someone has said which decision they help with
- `billing` before there are plans, and `members` before two people can share
- A tour. An empty list with a first step teaches more

## Write first

1. The name of the thing, single and plural, and the verb for each action.
2. The empty list: what will be here, and the first step.
3. The question before deleting, with the name of what goes.

## States people forget

- First day with no data, one row, and 10,000 rows
- The session ends while a form is half filled. Keep what was typed
- Someone without the right to do it: say who can
- Saving fails, two people edit the same thing, a name of 80 letters

## Check

- **Code:** `check_code` on every screen. Usual findings here: `raw-element`, `nested-panel`, `nameless-control`.
- **Pictures:** every screen as ready, empty, loading and error, at 390 and 1280 wide.
- **Keyboard:** sign in, open the second row, change it, save, and get back to the same row.

## Prompt

```text
Build the screens of my web app with Keyline (github.com/MehulKumars/keyline).
Follow docs/recipes/web-app.md there. Theme: [Primer, Chalkline or Lino].

The app: [what people do with it]
The thing it is about: [invoice, patient, build], with these fields: [...]
Roles: [who may do what]. Ways to sign in: [...]

Go in the order of the recipe: frame, list, one thing, home, sign-in, settings.
Use one app-shell for all of them. Each screen needs its empty, loading and error state
before you start the next one. Connect to [the real API, or typed example data in one file].
Run the checker and take pictures after each screen. Report what you assumed.
```
