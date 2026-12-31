# Landing page for a developer tool

For a product that developers use at work: a service, an editor add-on, a paid command line tool.

## Settle first

- **Who arrives, and how worried are they?** Name the moment: about to deploy, woken by an alert, comparing three tools before Friday.
- **The one job:** they try it on the page, then install it or start an account. Choose one of the two.
- **What can be shown for real?** A small piece of the product that runs real logic.
- **Why would they say no?** Price, data leaving the house, one more thing to run. The page answers it.

## Theme

Pista. It stays quiet, so the tool is the loud thing. Take Blueberry when the product itself is a dense screen that people keep open all day.

## Parts, in page order

Start from `landing-tool` and replace its `content` object, then the demo.

1. `site-header`: name, two or three links, one action
2. `hero-demo`: one line, and the tool working, half done so there is something to change. `diff-view`, `log-viewer` or `json-view` may already be what your tool shows
3. `logo-row`: what it works with, such as databases or editors. Not customers you do not have
4. `how-it-works`: the real setup, with `install-command` first, then a `code-block` or a `terminal` session for each step
5. `feature-index`: everything it covers, one line each
6. `comparison`: against how people do it today, with one row where the old way wins
7. `pricing`: with every extra cost under Not included
8. `questions`: the ones you were really asked
9. `closing-action`: the same action again, and what happens after the click
10. `site-footer`: only links that work

## Leave out

- `quote`, unless a real person said it and agreed to be named
- A picture of the product in a fake window, when the product can run
- Any section you have nothing true to put in

## Write first

1. The sentence over the demo: what it tells you, about what.
2. The example in the demo. Use a case that makes a developer nod.
3. The line under the button: price, time, account or no account.

## States people forget

- The demo with bad input, and the way back to the first example
- The monthly and yearly switch when there is no yearly price: leave the switch out
- Dark mode, which many developers will see first

## Check

- **Code:** `check_code` on every file. Usual findings here: `two-primaries`, `equal-cards`, `vague-label`.
- **Pictures:** on the phone the demo and its answer are both seen without a long scroll.
- **Keyboard:** change the demo, read its answer and reach the main action without a mouse.

## Prompt

```text
Build a landing page for my developer tool with Kulfi UI (github.com/MehulKumars/kulfi-ui).
Follow docs/recipes/tool-landing.md there. Theme: Pista.

The tool: [what it does, in your own words]
Who it is for, and the moment they need it: [...]
The one action: [install command, or start an account]
Price: [real price, or "not decided", then leave pricing out]

Start from the landing-tool part. The demo must run real logic on an example a developer
would recognise. Write the words first and show them to me in the report.
No invented customers, numbers or quotes. Run the checker and the page tool, open its pictures, and fix
what you see before you say it is done.
```
