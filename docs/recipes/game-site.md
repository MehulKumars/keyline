# Game launch site with press kit

For one game, before and around its release. Two pages: one for players, one for people who write or stream about it.

## Settle first

- **What should someone feel in three seconds,** and which picture or clip does that?
- **The one job:** wishlist, demo or buy. One of them, and it changes on release day.
- **What is out, and what is not?** Do not write a date nobody has set.
- **What is real?** Key art, clips from play, store links, system needs, what may be too much for some people.

## Theme

Nightshift in dark mode, so the pictures give the light. Take Decal for a bright game that children play too, or Enamel for a loud party game.

## Parts, in page order

Nothing there yet? The starter [`game`](../starters.md) has the front page, press kit and devlog, always dark. Otherwise start from `game-page`.

1. `game-hero`: the game fills the window, with its name, `platform-links` and a sound switch that starts off
2. Two sentences on what you do in it, beside real footage in `loop-video`
3. `dialogue-box` or `hud-bars`: one small piece they can play, if it is true to the game
4. `video-player`: the trailer, with captions
5. `media-strip`: screenshots that open large, each with a line on what is happening
6. `release-timeline`: done, now, later
7. `description-list`: what it needs to run, and what may be too much
8. `platform-links` again, as a list

The press kit: `press-kit-page`, with facts, texts in three lengths, pictures to download, what is allowed, and who answers.

For news between releases: `article-list` and `newsletter`. A game that runs in the browser finds its own screens here too: `game-menu`, `level-select`, `save-slots`, `game-settings`, `key-bindings`.

## Leave out

- Decoration around the footage
- A countdown to a date that may move
- Awards and quotes that are not there yet

## Write first

1. What you do in the game, with a verb: "Carry the lamp up the stairs." Not its genre.
2. The content warning, in plain words.
3. The press texts in 25, 75 and 200 words, ready to paste.
4. One line on streaming: yes, no, or up to which chapter.

## States people forget

- Sound is off, and stays off on the next visit until someone turns it on
- Slow connection: key art first, then the clip
- Less movement asked for: a still picture and a play button
- Release day: the button, the timeline and the share picture all change together

## Check

- **Code:** `check_code` on every file. Usual findings here: `image-alt`, `glow`, `two-primaries`.
- **Pictures:** the title can be read on the brightest frame, on a phone too.
- **Keyboard:** play the piece, open and close a screenshot with Escape, reach the store link.

## Prompt

```text
Build the launch site for my game with Keyline (github.com/MehulKumars/keyline).
Follow docs/recipes/game-site.md there. Theme: Nightshift, dark.

The game: [name, and what you do in it]
Where it stands: [demo, wishlist, out]. Release: [date, or "when it is ready"]
Links: [store pages that exist]
Pictures and clips: [folder]
What may be too much for some people: [...]

In an empty folder begin with the game starter, otherwise with game-page and press-kit-page.
Use my own pictures. Where one is missing, leave a
clear placeholder and list it. No awards, quotes or dates that I did not give you.
Sound never starts by itself. Run the checker and the page tool, open its pictures, and fix what you see.
```
