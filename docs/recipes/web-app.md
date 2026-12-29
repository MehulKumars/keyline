# Web app, from sign-in to settings

For a product with accounts, a list of things and one page for each thing.

## Settle first

- **Who uses it, how often, and beside what?** A tool open all day and one opened on Sundays need different first screens.
- **What is the thing?** Invoices, patients, builds. Name it once and use that word on every screen.
- **The one job of the first screen:** say what needs the person today.
- **What is real?** The data model, the roles, the ways to sign in. Do not draw screens for data you do not have.

## Theme

Primer for most products. Chalkline when people compare rows all day. Assay when it is about money, health or law. Lino when it is for a household and not for work.

## Parts, screen by screen

Nothing there yet? The starter [`web-app`](../starters.md) has sign-in, overview, list, one record and settings with their routes.

| Screen | Parts |
|---|---|
| Come in | `sign-in-page` with `sign-in`, then `sign-up`, `verify-code`, `reset-password`, `invite-accept` |
| First minutes | `onboarding-steps` for what must be answered, `setup-checklist` for what can wait, `import-wizard` when people bring a list |
| The frame | `app-shell` with `notifications`. One frame for all screens below |
| Home | `page-header`, `overview`, `agenda` when the day has hours |
| The list | `filter-bar` over `table` with `action-bar`. Or `data-table` alone, which has its own search. `edit-grid` when people type in it all day |
| One thing | `record-detail`, with `activity-feed` and `share-dialog` when several people work on it |
| Settings | `settings-page` with `members` and `danger-zone`, then `two-factor-setup` and `delete-account`. With plans: `billing`, `usage`, `plan-change` |
| For teams and programs | `integrations`, `api-keys`, `webhooks`, `audit-log`, each only when somebody asks for it |
| Trouble | `error-page`, `missing-page`, `offline-notice`, `toast`, `alert-dialog` |

Build the frame first, then the list, which shows early if the data model is right. After it one thing, home, sign-in, settings. `settings-page` brings its own `app-shell`: put its content into yours, so there is one frame. `search-page` can wait until there is more than one kind of thing to find.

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
Follow docs/recipes/web-app.md there. Theme: [Primer, Chalkline, Assay or Lino].

The app: [what people do with it]
The thing it is about: [invoice, patient, build], with these fields: [...]
Roles: [who may do what]. Ways to sign in: [...]

In an empty folder begin with the web-app starter. Then go in this order: frame, list, one
thing, home, sign-in, settings. Use one app-shell for all of them. Each screen needs its empty,
loading and error state before you start the next one.
Connect to [the real API, or typed example data in one file].
Run the checker and the page tool after each screen, and open its pictures. Report what you assumed.
```
