# Without React

Keyline also works on a page that has no React, no Tailwind and no build step. Three stylesheets do it: the theme, a small base, and `classes.css` with the common parts as ready classes. [This page](https://mehulkumars.github.io/keyline/plain.html) is made with nothing else.

## Plain HTML

Get Keyline once, then run its setup on your folder.

```bash
git clone https://github.com/MehulKumars/keyline
node keyline/packages/setup/dist/setup.mjs --theme lino --dir my-site
```

It puts the files in `my-site/keyline` and links them in every HTML page, before your own styles:

```html
<link rel="stylesheet" href="./keyline/fonts.css">
<link rel="stylesheet" href="./keyline/theme.css">
<link rel="stylesheet" href="./keyline/base.css">
<link rel="stylesheet" href="./keyline/classes.css">
```

The font files of the theme lie in the same folder with their licences, so the page asks no other server for anything.

Then write the page.

```html
<header class="k-header" data-sticky>
  <div class="k-container">
    <a href="/">Mend Night</a>
    <nav aria-label="Main">
      <a href="/" aria-current="page">Next evening</a>
      <a href="/questions">Questions</a>
    </nav>
    <a class="k-button" data-size="sm" href="/book">Book a bench</a>
  </div>
</header>

<main class="k-container k-stack" data-gap="lg">
  <h1 class="k-display-2">Bring it broken. We fix it together.</h1>
  <p class="k-lead">Every first Thursday, six benches and the people who know them.</p>
</main>
```

## Astro

Run the same setup on the project. Without Tailwind it adds the same files and imports them in every layout that has an `<html>` tag. The classes work in `.astro` files as they do in HTML.

```astro
---
import '../keyline/fonts.css'
import '../keyline/theme.css'
import '../keyline/base.css'
import '../keyline/classes.css'
const { title } = Astro.props
---
<html lang="en">
  <head><title>{title}</title></head>
  <body>
    <main class="k-container"><slot /></main>
  </body>
</html>
```

Markdown pages get their look from one class around the content:

```astro
<article class="k-prose" data-size="lg"><Content /></article>
```

## The classes

| Class | What it is | Settings |
|---|---|---|
| `k-button` | On a `button` or an `a` | `data-variant`: `secondary` `outline` `ghost` `soft` `destructive` `link`. `data-size`: `sm` `lg` `icon` `icon-sm` |
| `k-input` | On `input`, `textarea` and `select` | `aria-invalid="true"`, `disabled` |
| `k-check` | On a checkbox or a radio | |
| `k-switch` | On a checkbox that takes effect at once | |
| `k-field` | Around a label, a control, `k-help` and `k-error` | |
| `k-panel` | A box for one thing that stands on its own | |
| `k-badge` | A short label for a state | `data-variant`: `brand` `success` `warning` `destructive` `info`. `data-dot` |
| `k-table` | On a box around a `table` | `data-numeric` on cells with amounts |
| `k-list` | Rows with a line between them | |
| `k-details` | On `details` | |
| `k-dialog` | On `dialog` | `data-close` on the button in the corner |
| `k-prose` | Around text from Markdown | `data-size="lg"` for articles |
| `k-code` | On `pre` or `code` | |
| `k-display-1` to `k-display-3` | Large headlines | |
| `k-lead`, `k-muted` | The sentence under a headline, and quiet text | |
| `k-container` | Page width with side margins | `data-size="sm"` for reading |
| `k-stack`, `k-row` | Things below or beside each other | `data-gap`: `sm` `lg` `xl`. On a row also `data-align`: `between` `end` |
| `k-header`, `k-footer` | The top and the end of a site, with a `k-container` inside | `data-sticky` on the header |

## Examples

A field. The error shows when the control has `aria-invalid="true"`, or when the browser finds it wrong after typing. It takes the place of the help text.

```html
<div class="k-field">
  <label for="mail">Email</label>
  <input class="k-input" id="mail" type="email" required aria-describedby="mail-help mail-error">
  <p class="k-help" id="mail-help">Only for this booking.</p>
  <p class="k-error" id="mail-error">This needs a name, an @ and a domain.</p>
</div>

<label><input class="k-switch" type="checkbox"> Remind me the day before</label>
```

A dialog. The browser traps the focus and closes it with Escape. A `form` with `method="dialog"` closes it without a script.

```html
<button class="k-button" data-variant="outline" onclick="leave.showModal()">Archive project</button>

<dialog class="k-dialog" id="leave" aria-labelledby="leave-title">
  <header>
    <h2 id="leave-title">Archive “Harbour map”?</h2>
    <p>You can bring it back from Settings at any time.</p>
  </header>
  <form method="dialog" class="k-row" data-align="end">
    <button class="k-button" data-variant="ghost">Keep it</button>
    <button class="k-button">Archive project</button>
  </form>
</dialog>
```

A table that scrolls in its own box on a phone:

```html
<div class="k-table">
  <table>
    <thead><tr><th>Bench</th><th data-numeric>Free</th></tr></thead>
    <tbody><tr><td>Soldering</td><td data-numeric>2</td></tr></tbody>
  </table>
</div>
```

A button that is waiting. It keeps its width.

```html
<button class="k-button" disabled aria-busy="true">Save</button>
```

## Change something

Every rule sits in a layer, so yours always win, even a single class:

```css
.k-panel { padding: calc(var(--spacing) * 8); }
.signature { color: var(--brand-text); }
```

Take colours, sizes and shadows from the variables in `theme.css`. Then a new theme changes your own parts too.

## Light and dark

Put the class `dark` on the `html` element and every colour follows. Setup adds a small script that does it before the page is drawn, from the saved choice or the system. A button to change it:

```html
<button class="k-button" data-variant="ghost" onclick="
  const dark = document.documentElement.classList.toggle('dark')
  localStorage.setItem('keyline-theme', JSON.stringify({ mode: dark ? 'dark' : 'light' }))
">Light or dark</button>
```
