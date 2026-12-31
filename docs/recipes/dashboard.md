# Dashboard

For a screen people open to find out if they have to do something.

## Settle first

- **Who opens it, and when?** Every morning at a desk, or on a wall all day.
- **The question it answers:** write it as a real question, such as "Did last night's backups run?"
- **Which figure makes someone act, and what do they do then?** That figure leads. The action sits beside it.
- **What is real?** The source of each number, how old it may be, and what it is compared with.

## Theme

Blueberry. It is compact, has visible lines and is made for screens that stay open. Dark Blueberry for a wall. Take Paan for money or health, where a wrong digit hurts.

## Parts, in page order

Start from `dashboard-page`. For readings seen from across a room, start from `monitor-page`.

1. `app-shell`, only if there are other pages to go to
2. `page-header`: the name, when the data was updated, one action
3. `alert`, only when the data itself is late or broken
4. `overview`: what needs a person, then one leading figure with its history, then the rest as lines
5. `chart-card` with one chart that explains the leading figure, and what it shows as its title: `line-chart` for change, `range-chart` for "is this normal?", `bar-list` for ranks, `funnel` for steps people drop out of, `cohort-table` for who comes back, `timeline-chart` for jobs that overlap
6. `filter-bar` over a plain `table`, with trouble sorted to the top. `data-table` has its own search, so it stands alone
7. `sheet` with a `description-list` for one row, so the list stays in view

## Leave out

- Four equal figures in a row. One leads, the others are lines
- A second chart that says the same as the first
- A date picker, when everyone looks at the last seven days

## Write first

1. The question, and the sentence that answers it on a good day: "All 14 backups ran."
2. The name of each figure as people say it, with its unit.
3. What to do for each kind of trouble, as a button label.

## States people forget

- Nothing is wrong: say what was checked, do not leave a gap
- First day: no history to compare with, so no change is shown
- Data is late: keep the old values and say how old they are
- One source fails: only its part shows the error
- Zero, missing and not yet counted are three different things

## Check

- **Code:** `check_code` on every file. Usual findings here: `raw-color` in charts, `nested-panel`, `equal-cards`.
- **Pictures:** look for three seconds. Can you say if you have to act? Check the charts in dark mode too.
- **Keyboard:** filter, open a row, close it with Escape, and land on the same row.

## Prompt

```text
Build a dashboard with Kulfi UI (github.com/MehulKumars/kulfi-ui).
Follow docs/recipes/dashboard.md there. Theme: Blueberry.

Who opens it and when: [...]
The question it must answer: [...]
The figure that makes them act, and what they do then: [...]
The data: [API, file or table, and how often it changes]

Start from the dashboard-page part. One figure leads, trouble comes first in the table.
Build ready, empty, loading, late data and error. Show when the data was updated.
If you need example data, make it believable, keep it in one file and mark it as example.
Run the checker and the page tool, open its pictures, and fix what you see.
```
