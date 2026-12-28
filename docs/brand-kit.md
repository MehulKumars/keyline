# Brand kit

Give it one mark. It writes every picture a site or app needs, in the colours and type of a theme.

It runs on Node 22.18 or newer and needs no network. Text is turned into outlines from the theme's own fonts, so nothing depends on the fonts of the computer that opens the file.

## Use it in any project

From the project's folder, with this repository cloned next to it and `pnpm install` done there once:

```sh
node ../keyline/packages/brand/bin/brand.ts --mark logo.svg --name "Earshot" --theme chalkline --url https://earshot.app --out public
```

Then paste `public/head.html` into the `<head>` of the page and delete it from `public`. With `--head head.html` it is written somewhere else from the start.

It never writes over an icon or manifest that is already there and looks different, unless you add `--replace`.

To run it again later without typing it all, keep a `brand.json` in the project. It is read by itself, and anything on the command line wins over it.

```json
{
  "name": "Earshot",
  "mark": "logo.svg",
  "theme": "chalkline",
  "out": "public",
  "url": "https://earshot.app",
  "description": "Records calls and turns them into notes you can search.",
  "og": "title",
  "title": "Every call, written down"
}
```

## What comes out

| File | For |
|---|---|
| `favicon.svg`, `favicon.ico` | Browser tab. The SVG changes in dark mode, the ICO (16, 32, 48) uses a colour that shows on both |
| `apple-touch-icon.png` | iPhone and iPad home screen, 180 |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Android and installed web apps. The last one keeps the mark inside the circle Android may cut to |
| `site.webmanifest` | Name, colours and icons for installed web apps |
| `og.png`, `og-square.png` | Share pictures, 1200x630 and 1080x1080 |
| `mark-light`, `mark-dark` (SVG and PNG), `mark-mono.svg` | The mark for light pages, dark pages, and in the colour of the text around it |
| `lockup-light.svg`, `lockup-dark.svg` | Mark and name on one line |
| `head.html` | The tags to paste |

## Share pictures

| Layout | When | Extra |
|---|---|---|
| `--og title` | Any page, posts and docs. Handles one word or three lines | `--title`, `--description` |
| `--og picture` | There is a screenshot or photo worth seeing | `--picture shot.png` (PNG or JPEG) |
| `--og mark` | Home page, launch, repository | `--title` for a line beside the mark |
| `--og quote` | Someone said something good. Real words from real people only | `--title "The words" --by "Name, role"` |

```sh
node ../keyline/packages/brand/bin/brand.ts --og quote --title "The transcript is there when I need it" --by "Asha Verma, history teacher"
```

Text takes the largest size that fits. If it is cut, the tool says so.

## No mark yet

Leave `--mark` out and it draws a monogram from the name. It is a stand-in, not a finished logo. Pick the drawing with `--style`:

| Style | Idea | Watch out |
|---|---|---|
| `counter` | Letter turns from positive to negative halfway | The usual choice |
| `bleed` | Letter cut out of a disc, running off its edge | |
| `stencil` | Two slanted cuts | Less clear at 16px with thin letters |
| `pair` | Two letters, one in front | Best for two-word names |
| `point` | Small letter and a heavy full stop | Friendly, wide |
| `rise` | Letter standing in the ground | |

```sh
node ../keyline/packages/brand/bin/brand.ts --name "Platform Zero" --theme nightshift --style pair --out monogram
```

## Your mark

- An SVG with a `viewBox`. Text inside it must be outlines.
- One colour is best: it can then be recoloured for dark pages and coloured tiles. Which colour the file uses does not matter.
- A mark with several colours keeps them. Give a second drawing with `--mark-dark` if it gets lost on black.
- Empty space around the artwork is ignored, so do not add any.

`--color "#0b6e4f"` uses your brand colour in place of the theme's. `--tile`, `--favicon`, `--base` and `--mode` are described in `--help`.
