# Baton

An issue tracker, and the website that goes with it. It is made only from Kulfi UI parts, to show that they carry a whole product. The company in it is made up.

**[Open the app](https://mehulkumars.github.io/kulfi-ui/baton/app/)** or [see the website](https://mehulkumars.github.io/kulfi-ui/baton/).

## The idea

Most trackers show the status of an issue. Baton also shows whose hands it went through and for how long. That line of colours is in every row, on every card and at the top of every issue, and it is the only colour there is: the rest is ink and grey, so a colour always means a person.

## Where things are

| Path | What it is |
|---|---|
| `theme.ts` | The look. Two themes from the same decisions: compact for the app, roomy for the website |
| `src/data` | The sample work, the store with undo, and everything that filters, groups and counts. No React in the rules |
| `src/app` | The app |
| `src/site` | The website. Its pictures are the real parts with the same sample work |

Work is kept in the browser. There is no server, so nothing is shared and nothing is sent.

## Run it

```sh
pnpm install
pnpm dev:baton
```

The website is at `/` and the app at `/app/`.
