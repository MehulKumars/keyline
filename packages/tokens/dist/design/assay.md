---
version: alpha
name: Keyline Assay
description: "Deep petrol, wide banknote headlines and figures that cannot be misread."
colors:
  primary: "#005769"
  brand: "#005769"
  light:
    background: "#ffffff"
    foreground: "#171612"
    sunken: "#f8f8f6"
    card: "#ffffff"
    popover: "#ffffff"
    primary: "#005769"
    primary-foreground: "#fdfdfd"
    secondary: "#f3f2f0"
    secondary-foreground: "#171612"
    accent: "#ecebe8"
    muted-foreground: "#666560"
    border: "#e0e0dd"
    border-strong: "#cbcac7"
    input: "#8c8a86"
    ring: "#286c7d"
    brand: "#005769"
    brand-foreground: "#fdfdfd"
    brand-text: "#286c7d"
    brand-soft: "#e4f3f8"
    success-text: "#1d7339"
    success-soft: "#e3f6e6"
    warning-text: "#875a00"
    warning-soft: "#feedd8"
    destructive: "#cc2827"
    destructive-foreground: "#fdfdfd"
    destructive-text: "#bc2827"
    destructive-soft: "#ffebe8"
    chart-1: "#0089a4"
    chart-2: "#707300"
    chart-3: "#936ddb"
    chart-4: "#834c00"
    chart-5: "#5951bb"
  dark:
    background: "#11100e"
    foreground: "#f2f2f0"
    sunken: "#0b0a08"
    card: "#181714"
    popover: "#1e1d1a"
    primary: "#19687b"
    primary-foreground: "#fdfdfd"
    secondary: "#22221e"
    secondary-foreground: "#f2f2f0"
    accent: "#2a2925"
    muted-foreground: "#a1a09b"
    border: "#2f2e2a"
    border-strong: "#45443f"
    input: "#6e6d67"
    ring: "#65a6b9"
    brand: "#19687b"
    brand-foreground: "#fdfdfd"
    brand-text: "#65a6b9"
    brand-soft: "#182b31"
    success-text: "#5eae72"
    success-soft: "#162e1b"
    warning-text: "#d08f14"
    warning-soft: "#362407"
    destructive: "#d83532"
    destructive-foreground: "#fdfdfd"
    destructive-text: "#ff6b5f"
    destructive-soft: "#3d1d1a"
    chart-1: "#00a2c1"
    chart-2: "#999d00"
    chart-3: "#815bc6"
    chart-4: "#b06900"
    chart-5: "#8c89f9"
typography:
  headline-display:
    fontFamily: "Besley"
    fontSize: 53.5px
    fontWeight: 500
    lineHeight: 1.02
    letterSpacing: -0.026em
  headline-lg:
    fontFamily: "Besley"
    fontSize: 37.5px
    fontWeight: 500
    lineHeight: 1.163
    letterSpacing: -0.0185em
  headline-md:
    fontFamily: "Besley"
    fontSize: 31px
    fontWeight: 500
    lineHeight: 1.23
    letterSpacing: -0.015em
  title:
    fontFamily: "Atkinson Hyperlegible Next"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.445
    letterSpacing: -0.0045em
  body-md:
    fontFamily: "Atkinson Hyperlegible Next"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0em
  body-sm:
    fontFamily: "Atkinson Hyperlegible Next"
    fontSize: 14.5px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0.004em
  label-md:
    fontFamily: "Atkinson Hyperlegible Next"
    fontSize: 14.5px
    fontWeight: 500
    lineHeight: 1.55
    letterSpacing: 0.004em
  label-sm:
    fontFamily: "Atkinson Hyperlegible Next"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0.008em
  code:
    fontFamily: "Atkinson Hyperlegible Mono"
    fontSize: 14.5px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0.004em
rounded:
  xs: 3px
  sm: 4.5px
  md: 6px
  lg: 7.5px
  xl: 9.75px
  2xl: 13.5px
  full: 9999px
spacing:
  unit: 4.25px
  control: 40px
  touch: 44px
motion:
  press:
    duration: 114ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  hover:
    duration: 143ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  state-change:
    duration: 190ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  surface-enter:
    duration: 247ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  surface-exit:
    duration: 114ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  drawer:
    duration: 380ms
    timingFunction: cubic-bezier(0.32, 0.72, 0, 1)
components:
  button-primary:
    backgroundColor: "{colors.light.primary}"
    textColor: "{colors.light.primary-foreground}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 40px
  button-secondary:
    backgroundColor: "{colors.light.secondary}"
    textColor: "{colors.light.secondary-foreground}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    height: 40px
  field:
    backgroundColor: "{colors.light.background}"
    textColor: "{colors.light.foreground}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    height: 40px
  panel:
    backgroundColor: "{colors.light.card}"
    textColor: "{colors.light.foreground}"
    rounded: "{rounded.xl}"
---

# Keyline Assay

Deep petrol, wide banknote headlines and figures that cannot be misread. Panels are held by a hairline. No shadow on them. The main button has the brand colour, and there is one of them on a screen.

Good for: serious products about money, health or law: banking, invoices, test results, insurance, anything where a wrong digit hurts. Not for: playful brands and pages that sell with big pictures.

The values above are worked out, so that every text can be read on what it stands on. In code use their names (`bg-card`, `text-muted-foreground`) and never the numbers. Both modes always exist, and it was drawn in light first.

These rules are for people and for AI agents. They are written to be checked, not admired. `pnpm check-design` finds the ones a machine can find.

## Overview

A good screen lets one particular person do one particular thing easily. So before any layout, write down three lines: who is looking, what they came to do, and what they must see first. If you cannot fill them in from the request, say what you assumed.

Then: **one loud thing per screen, everything else quiet.** The loud thing comes from the subject (a real picture, a real number, the product working), not from decoration.

Pick the theme from where the product is used, not from taste. `catalog.json` lists what each theme is good for and not for. Do not mix themes in one product.

## Colors

- Use the named colours only: `bg-background`, `bg-sunken`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-brand-text`, `bg-brand-soft`, and so on. No hex, no `oklch()`, no `bg-white`, no Tailwind palette. Tailwind's own colours are switched off.
- `brand` marks what is active, selected or clickable. If it covers more than about a tenth of the screen, take some away, or people no longer see what they can click. A full brand-coloured band is allowed once per site, when it is the loud thing.
- Coloured text uses the `-text` version (`text-brand-text`, `text-destructive-text`). The plain version is for fills.
- On a coloured fill, use its partner (`bg-primary text-primary-foreground`). Never grey text on colour.
- Status colours mean status and nothing else, and always come with a word or an icon.
- Charts use `chart-1` to `chart-5` in that order. A sixth series becomes "Other".
- Dark is its own design. Higher surfaces get lighter. Do not rely on shadows there.

## Typography

- Body is `text-base` or `text-sm`. Headlines are `type-display` with `text-3xl` and up. Titles inside panels are `font-semibold` at body size or one step up.
- Use at most four sizes on one screen. With more, nothing looks more important than the rest. Get hierarchy from weight, colour and space before adding a size.
- Sentence case everywhere. No all-caps labels: they are slower to read, and a sure sign of a generated page.
- Line length: `max-w-[65ch]` for reading, less for headlines.
- Numbers that change or are compared get `tabular-nums`.
- `font-mono` is for code, keys and ids, where every character counts. In captions and dates it only looks technical.
- Do not add tracking or leading by hand. Each size carries its own.

## Layout

- Left align by default, because the eye finds the start of the next line in the same place. Centre only short, closed things: an empty state, a sign-in, the place of a dialog on the screen. The text inside a dialog stays left.
- Let the content choose the shape. A comparison is a table. Steps are a list with numbers. One key figure is one big figure. Equal cards are for things that really are equal, such as search results.
- Space says what belongs together: small inside a group, at least twice that between groups. Sections on a marketing page get `py-20` to `py-32`, and not all the same.
- Spacing comes from the scale. No `mt-[13px]`.
- Do phone (360px) and desktop together. Nothing may scroll sideways. Touch targets are at least 44px (`hit-area` helps).
- Max content width: 72rem for sites, full width with a sidebar for tools. Set `--page-width` to change it for all sections at once.

## Elevation & Depth

- Panels use the `panel` class, so each theme draws them its own way (line, lift or fill). Do not add your own border and shadow on top.
- `shadow-md` is for menus and popovers, `shadow-lg` for dialogs. Things that lie on the page have no shadow.
- Do not put a panel inside a panel. Two borders around one thing hide which one groups it. Use space or a divider.
- Pictures get `image-edge`. Without it a pale picture has no border on a pale page.

## Shapes

- Controls `rounded-md`, small controls `rounded-sm`, panels `rounded-xl`, dialogs `rounded-2xl`. `rounded-full` is for avatars, switches and dots.
- Inner corners follow outer ones: inside a `rounded-xl p-2` box use `rounded-inner-2`.
- Icons come from Phosphor, one weight per screen. `regular` beside normal text, `bold` beside medium and semibold at small sizes. An icon must add meaning. Do not put icons in tinted squares: the square becomes louder than the words beside it.

## Motion & Micro-interaction

- Ask how often it is seen. A hundred times a day: no animation. Now and then: a short one. Once: you may enjoy yourself.
- Only animate `opacity` and `transform` (`translate`, `scale`, `rotate`). Anything else makes the browser lay out the page again, and it stutters. Never `transition-all`: it also moves what nobody meant to move.
- Press: `pressable`. Hover colours: `duration-quick`. Menus: `duration-base`. Dialogs: `duration-panel`. Drawers: `duration-drawer` with `ease-drawer`.
- Arrive with `ease-out` from 0.96 to 0.98 scale or 8px away, never from zero. Leave in about half the time, the same way.
- Popups grow from what opened them: `origin-(--transform-origin)`.
- Page sections do not fade in as you scroll: people who scroll fast see an empty page. One authored moment per page is allowed, and it must not hide or delay the content.
- Every movement has a reduced-motion version: keep the fade, drop the travel.

## Voice & Content Strategy

- Say what it is and what it does, in words the person uses. "Send invoice", not "Submit".
- An action keeps its name all the way: the button says Archive, the message says Archived.
- Errors say what happened and what to do next. No "Oops".
- An empty screen says what will be here and gives the first step.
- No invented numbers, customers, reviews or logos. If the real thing is missing, leave the section out or write a clear placeholder and say so.
- Out: seamless, unlock, elevate, effortless, powerful, "not just X but Y", a lone "Get started" or "Learn more", emoji as icons, arrows stuck on the end of links, dots between bits of small text.

## Components

Look a part up before building anything: `AGENTS.md` has the index. If a part exists, use it. If it nearly fits, pass `className` or compose it. If nothing fits, build it from tokens in the same style and say that you did.

## Do's and Don'ts

These are what make a page look machine-made. One can be a choice. Three together is slop.

| Instead of | Do |
|---|---|
| Purple or blue gradients, gradient text, glows, floating blobs | One flat colour with a job |
| A small capital label above every heading | Nothing. The heading is enough |
| A pill badge above the headline | Put news in a banner or in the changelog |
| Centred headline, one sentence, two buttons, fake app window | Show the product doing the thing |
| Three equal cards with an icon, a title and a sentence | A list, a table, or one big and two small |
| A row of big round numbers | One real figure where it matters, or none |
| One word in the headline in another colour or in italics | The whole headline in one voice |
| 01, 02, 03 on things that are not steps | No numbers |
| A grey box, a stock photo or a drawn fake screen where a picture is missing | A small working piece made of real parts, a drawing from the illustrations, or a layout without a picture. Say at the end which picture is missing |
| Everything rounded, bordered and shadowed the same | Different radii and edges for different jobs |
| Hover lift on every card | Hover only where a click does something |
| Cream paper, serif headline, terracotta | The theme that suits the use |
| Four columns of footer links to pages that do not exist | The links there really are |
