# The same screen in eight libraries

One screen, a list of orders with a search, filters, tabs, a menu in every row and a dialog with a form, built with Kulfi UI and with seven others. Then three questions: how heavy is it, how fast is it, and can everybody use it.

Measured on 1 January 2027 in Chrome. Lower is better everywhere except in the first column, and the best number of a column is bold.

| | Usable without a mouse or with other needs, of 32 | Show 500 rows | Change 500 rows | Open a dialog | Whole screen | One button |
|---|---|---|---|---|---|---|
| **Kulfi UI** | **32** | 596 ms | **350 ms** | **112 ms** | 175 kB | **91 kB** |
| MUI 9.6 | 29 | 1013 ms | 754 ms | 128 ms | **161 kB** | 101 kB |
| Chakra UI 3.38 | 28 | 1494 ms | 1004 ms | 160 ms | 197 kB | 126 kB |
| HeroUI 3.2 | 28 | 3026 ms | 3759 ms | 208 ms | 244 kB | 137 kB |
| shadcn/ui, Base UI, Nova | 26 | 651 ms | 937 ms | 120 ms | 171 kB | **91 kB** |
| Radix Themes 3.3 | 26 | **572 ms** | 381 ms | 160 ms | 218 kB | 154 kB |
| Ant Design 6.7 | 20 | 1392 ms | 1386 ms | **112 ms** | 307 kB | 117 kB |
| Mantine 9.9 | 20 | 1257 ms | 997 ms | **112 ms** | 191 kB | 120 kB |

Times move by about a tenth from run to run, so Kulfi UI and Radix Themes are equally fast here. Sizes are JavaScript and CSS after gzip, React included.

## How to read it

- **We wrote all eight screens**, each with the parts and the defaults its own documentation shows. Somebody who knows a library better may get more out of it. Show us in a pull request, and the numbers change.
- The 32 checks are in `measure.mjs` and the answers in `results/use.json`. They ask, for example: does the focus come back after a dialog, does typing find an entry in a menu, is a tooltip read out, can a small control be hit, does the strong contrast mode of Windows show what is on, does [axe](https://github.com/dequelabs/axe-core) find anything. Passing them does not prove that a screen is accessible. A person with a screen reader has not tried any of these yet.
- We found the gaps of Kulfi UI with the same checks. It began at 26 of 31 and needed 976 ms to change 500 rows, and was fixed until it passed. That is an advantage the others did not have.
- The processor is slowed down four times, as in a cheap phone. The rows hold a check box, a label and a button each.
- Some libraries do more than this screen needs. The dates, charts and grids of Ant Design or MUI are not in it, and their weight is not either.

## Run it

```bash
cd compare
npm install
git clone --depth 1 https://github.com/shadcn-ui/ui /tmp/shadcn
node prepare-shadcn.mjs /tmp/shadcn && node prepare-shadcn-css.mjs /tmp/shadcn
node prepare-kulfi.mjs
node build.mjs                 # sizes
node measure.mjs               # checks and times, or: node measure.mjs kulfi,mui use
node where.mjs kulfi,radix     # script, styles and layout apart
node weigh.mjs kulfi Screen    # what a page is made of
node profile.mjs kulfi update  # which functions cost the most
```

`CHROME` names the browser when it is not at `/usr/bin/google-chrome`.
