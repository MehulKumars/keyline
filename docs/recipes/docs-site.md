# Docs site

For people who look something up while they work, and copy it.

## Settle first

- **Do they learn from the start, or look one thing up?** Most look one thing up and arrive from a search, in the middle.
- **The one job:** find it, copy it, and it works when pasted.
- **What do they know already?** Write it on the first page and do not explain it again.
- **What is real?** The commands and code, run once by you, with the version they were run on.

## Theme

Primer. `docs-page` is drawn for it, and code reads well in it. Take Folio when it is mostly long text. When the product already has a theme, the docs use the same.

## Parts, in page order

Nothing there yet? The starter [`open-source`](../starters.md) has docs with search, a front page and a changelog. Otherwise start from `docs-page`.

1. `docs-layout`: all pages on the left, one page of text, its sections on the right
2. `command` over all pages, opened with Ctrl K and by a visible button
3. `prose` for the text
4. `code-block` with a file name, or `terminal` when the output matters
5. `install-command` for the package managers, which remembers what people chose. `tabs` for several languages
6. `alert`, only where something can go wrong for good
7. `table` for options: name, type, what it is when left out, what it does. `api-reference` for an HTTP API
8. `changelog-page` for releases, `not-found-page` that guesses the page that was meant

The front of the docs is a list of what people come to do. If the project has no other site, use [the open source recipe](open-source-site.md) for its front page.

## Leave out

- A welcome page with nothing to do on it
- A tinted note in every section. After the third, nobody reads them
- Pictures of code

## Write first

1. The shortest thing that works, from nothing to a result.
2. The ten pages people need most, named by what they want to do: "Send a file", not "The file module".
3. The errors people really see, word for word, so that a search finds them.

## States people forget

- Search finds nothing: say so, and offer the nearest pages
- Copying from a block with a prompt sign or with marked lines: only the code is copied
- An old version: a line on top that leads to the same page in the new one
- Wide tables and long lines on a phone: they scroll inside their own box

## Check

- **Code:** `check_code` on the layout and the text pages. Usual findings here: `heading-jump`, `raw-color`, `image-alt`.
- **Pictures:** at 1280 the text is 65 letters wide or less. At 390 the menu and the search are both in reach.
- **Keyboard:** open the search, find a page, open it, copy the first block.

Then paste every command into an empty folder. That is the real test.

## Prompt

```text
Build a docs site for my project with Keyline (github.com/MehulKumars/keyline).
Follow docs/recipes/docs-site.md there. Theme: Primer, or the one my project already has.

Project: [link or folder]
What readers know already: [...]
What they come to do most: [three things]

Read the code before writing. Run every command and example you write, and show its real
result. In an empty folder begin with the open-source starter, otherwise with the docs-page
part. Make the menu and the search from the same list
of files. Write five good pages, not twenty empty ones, and tell me which are missing.
Run the checker and the page tool, open its pictures, and fix what you see.
```
