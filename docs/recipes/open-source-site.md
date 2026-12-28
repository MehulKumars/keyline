# Open source project site

For a library, a command line tool or any repository that needs a front page.

## Settle first

- **Who lands here?** Mostly someone with the problem in another tab, sent by a search or a link.
- **The one job:** they see it work on their kind of input, then copy the install command.
- **What is real already?** The README, one input with its output, the licence, the last release.
- **Is there something to run in the page?** If the code can run in a browser, run it. If not, show one true input and the output it gave.

## Theme

Enamel, because a free tool has a few seconds to be noticed and `open-source-page` is drawn for it. Take Primer for calm work, and Assay when the project is about money or health.

## Parts, in page order

Nothing there yet? The starter [`open-source`](../starters.md) has the front page, docs with search and a changelog. Otherwise start from `open-source-page` and replace its `content` object.

1. A plain header: the name, the docs, the repository
2. One headline that says what it does
3. `install-command`, with a tab for each way to install it
4. The tool itself at work, with `textarea` or `input` for what people type. When it cannot run in a page, `terminal` with a real session
5. `code-block` for the two ways most people use it, each with its file name
6. `link` list to the docs, the releases and the issues
7. `comparison`, only if people ask why they should leave what they have
8. `changelog-page` as its own page once there are three releases

## Leave out

- Stars, downloads and "used by", unless they are read live or you can show the source
- A feature grid. The working example says more
- A pricing section that says "Free"

## Write first

1. One sentence: what goes in, what comes out, for whom.
2. The install command, tested in an empty folder.
3. What it does not do. This saves people an hour, and they remember it.

## States people forget

- The example gets empty text, very long text, or something it cannot handle
- Copying fails because the browser says no: the command can still be selected by hand
- A phone at 360px: a long command scrolls inside its own box, the page does not

## Check

- **Code:** `check_code` on every file you wrote. Usual findings here: `sales-words`, `invented-proof`, `end-arrow`.
- **Pictures:** cover the name. Can you still tell what the tool does from the first screen?
- **Keyboard:** Tab reaches the example, the copy button and the repository link, in that order.

## Prompt

```text
Build the site for my open source project with Keyline (github.com/MehulKumars/keyline).
Follow docs/recipes/open-source-site.md there. Theme: Enamel.

Project: [link to the repository]
Read the README and the code before you write a word. Take every fact from them.
In an empty folder begin with the open-source starter, otherwise with the open-source-page
part. The example on the first screen must run the real
code in the browser. If that is not possible, show a true input with its true output.

No stars, users or quotes. If something is missing, leave it out and tell me.
Run the checker, take the four pictures, look at them, fix what is off, then show me.
```
