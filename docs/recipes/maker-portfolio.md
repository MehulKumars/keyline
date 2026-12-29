# Portfolio for someone who makes games and apps

For one person with two kinds of work: games that have to be seen, and apps that have to be explained.

## Settle first

- **Who should write to you?** A studio that hires, a client, or players. Pick one. The others can still read it.
- **The one job:** they see the best thing you made, and find your address without searching.
- **Which three to six projects?** For each: what it is, what you did in it, and where it can be played or opened.
- **What is real?** Clips, screenshots, store pages, repositories. A project without a picture goes in the list, not in the grid.

## Theme

Nightshift, leading in dark, when a game carries the page. Take Primer when the work you want next is mostly apps and web, and Plumb when still pictures should speak. Both use the other form of the same page.

## Parts, in page order

Nothing there yet? The starter [`portfolio`](../starters.md) with `--theme nightshift` has the work, a page for each project, a résumé and contact. Otherwise `portfolio-page` exports two pages: `GamePortfolioPage` for Nightshift, `PortfolioPage` for Primer and Plumb.

1. The newest game fills the first screen: your name, what you make, one button to play or watch it. Use `loop-video` for a silent clip
2. `project-grid`: the other games, strongest first, because the first gets the most room
3. `project-index`: the apps as a list of names, each with one line on what it does for someone
4. `experience-list`: jobs and studies, only if you want to be hired
5. `contact-panel`: one address, what to write, when you answer
6. `case-study-page`: a page of its own for one game and one app, built from `project-hero` and `case-section`
7. `resume-page`: one page that prints, for people who ask for it

## Leave out

- Skill bars, percentages and a wall of technology logos
- Unfinished projects without a word on what is missing
- A blog with one post from last year

## Write first

1. One sentence with what you make and for whom. Not a job title.
2. For each project: what it is, your part in it, what came of it. Three short lines.
3. One thing that did not work, in each case study. It is the part people believe.

## States people forget

- The clip does not load, or the person asked for less movement: a still picture stands there
- A phone in the hand: the button under the first game is in reach
- A store page is gone or not open yet: change the button, do not link to an error
- Team work: name the others and say which part was yours

## Check

- **Code:** `check_code` on every file. Usual findings here: `image-alt`, `image-size`, `sales-words`.
- **Pictures:** text over a clip must be readable on its brightest frame.
- **Keyboard:** Tab from the first game to the address, and see where you are all the way.

## Prompt

```text
Build my portfolio with Keyline (github.com/MehulKumars/keyline).
Follow docs/recipes/maker-portfolio.md there. Theme: Nightshift, leading in dark.

I make games and apps. I want to hear from: [studios, clients or players]
Best project, for the first screen: [name, clip or picture, link]
Other games: [...]
Apps: [name, what it does, link, for each]
My address: [...]

Read my repositories for facts, and ask me for my part in team projects if it is not there.
In an empty folder begin with the portfolio starter, otherwise with GamePortfolioPage in the
portfolio-page part. The apps are a project-index.
Do not invent results, clients or dates. Mark missing pictures clearly and list them for me.
Run the checker and the page tool, open its pictures, and fix what you see.
```
