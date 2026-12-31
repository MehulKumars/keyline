# Emails

`packages/email` writes the four emails most products need, in the look of any theme, as HTML and as plain text. No packages to install.

```sh
node packages/email/bin/email.ts --theme rose --out dist
```

That writes to `dist/`:

| Files | When it is sent |
|---|---|
| `sign-in-code.html`, `.txt` | Someone asks for a code to sign in |
| `welcome.html`, `.txt` | An account is opened. One thing to do first |
| `receipt.html`, `.txt` | A payment went through. Lines, tax and the sum |
| `weekly-summary.html`, `.txt` | Once a week, with a link to stop it |

Other options: `--only receipt,welcome` writes some of them, `--data my.json` fills in your own words and numbers. The file has the parts `sender`, `code`, `welcome`, `receipt` and `week`. Each one you give replaces the whole sample part, and the command names the parts that are still the sample. Files that are already there and differ stay as they are, unless you add `--replace`. `EmailData` in `packages/email/src/templates.ts` lists the fields.

From code:

```ts
import { renderHtml, renderText, sample, templates, themeById } from './packages/email/src/index.ts'

const email = templates.receipt({ ...sample, receipt: mine })
send({ subject: email.subject, html: renderHtml(email, sender, themeById('rose')), text: renderText(email, sender) })
```

## What it takes care of

- 600 pixels wide, built from tables, every style written on the element.
- Colours come from the theme as hex. Dark mode uses the theme's dark colours where the mail program supports it.
- No pictures, web fonts or outside files, so nothing is missing when a mail program blocks them. The theme's font is used if the reader has it, else the one of their computer.
- The text version comes from the same blocks, so the two always say the same.
- What people typed is escaped, and only `https:` and `mailto:` links are accepted.

## What it does not do

It does not send anything. It has been looked at in Chrome, light and dark, at 700 and 390 pixels. It has not been tried in Outlook, Gmail or Apple Mail yet: send yourself one of each before you rely on it.
