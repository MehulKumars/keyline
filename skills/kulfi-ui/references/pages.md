# Pages

What to settle, what comes first and what goes wrong, for each kind of page. These are not layouts. The order says what matters most to the reader. The content decides the shape. `Look for` is what to search the parts index for.

These are single pages. Whole projects have longer recipes, with parts in order and the states people forget: an open source site, a landing page for a developer tool, a web app, a dashboard, a portfolio, a game site, a course, docs, a phone app, a shop, a booking site, and restyling what exists. They are listed in https://raw.githubusercontent.com/MehulKumars/keyline/main/docs/recipes.md

## Portfolio
Words: portfolio, personal site, personal website, resume, cv, about me, case study, freelancer
Look for: portfolio page, case study page, resume page, person intro, project index, project grid, case section, experience list, contact panel, compare

Settle first:
- Is the work judged by words or by eye? For games, films and pictures use `GamePortfolioPage` with the theme Nightshift. For tools and web work use `PortfolioPage` with Primer.
- Who should write to this person: someone hiring, a client, other makers?
- Which three pieces of work are the best, and what did this person do in each?
- What should the visitor do: write, book, download the CV?

Order:
1. Name, what they do and for whom, in one line
2. The best work first, large, with real pictures or video and one sentence about the result
3. How to get in touch, visible without searching
4. Everything else as a plain list

Avoid:
- Skill bars and percentages
- A wall of technology logos
- "I craft digital experiences"

## Game site
Words: game, game launch, game site, game website, landing page for my game, landing page for a game, horror, indie, steam, trailer, press kit, game studio, wishlist, film, movie, music, band
Look for: game page, press kit page, game hero, media strip, platform links, release timeline, game menu, hud bars, dialogue box, article list, team, gallery

Settle first:
- What is the feeling in the first three seconds, and which picture or clip gives it?
- Where should they go: a store page, a wishlist, a demo?
- What is out now and what is not? Do not promise a date nobody set.

Order:
1. The game itself, moving or still, edge to edge, with its name
2. The store or wishlist button, with the platforms
3. What you do in it, in two sentences, beside real footage
4. Screenshots that open large
5. Press kit, credits, contact

Avoid:
- Decoration that competes with the footage
- Sound that starts by itself
- Text over a busy part of the picture without a scrim

## Landing page
Words: landing, home page, homepage, marketing, product site, launch, waitlist, coming soon, saas, startup
Look for: hero demo, landing tool, landing app, landing launch, site header, feature story, how it works, comparison, pricing, questions, closing action, site footer

Settle first:
- Who arrives here, and from where: a search, a link from a friend, an ad?
- What is the one thing they should do before they leave? Everything else is quieter than that.
- What can be shown for real: a screenshot, a short video, the product running in the page?
- What makes someone like them say no? Answer that on the page.

Order:
1. What it is and who it is for, in one plain sentence, next to the product doing its job
2. The main action, and what happens after the click (price, time, account or not)
3. The two or three things that decide it, each shown and not just claimed
4. What it costs, and the questions people really ask
5. A footer with only the links that exist

Avoid:
- A centred headline, one sentence, two buttons and a fake window
- Three equal cards with icons
- Numbers, logos and reviews nobody gave you

## Phone app
Words: phone, mobile, ios, android, react native, tablet, pwa
Look for: phone app, drawer, toggle group, item, toast, empty, onboarding steps

Settle first:
- Where is the person: walking, on a sofa, holding something? One hand or two?
- What do they do most often? It goes in reach of the thumb.
- What works without a connection?

Order:
1. The thing they came for, on the first screen, without a tour
2. The main action at the bottom
3. Lists with rows of about 52px, never under 44px, and one line of detail
4. Settings and account, far from daily use

Avoid:
- Hover as the only way to find something
- Dialogs where a bottom drawer is easier to reach
- More than five items in the bottom bar

An app without CSS uses the raw values: `get_theme`, or `packages/tokens/dist/native/<theme>.json`.

## Dashboard
Words: dashboard, overview, analytics, metrics, admin, monitor, reports, stats, console, tracker
Look for: dashboard page, monitor page, app shell, overview, page header, filter bar, data table, stat, line chart, bar chart, empty, skeleton

Settle first:
- What question does the person open this with every morning? The answer goes at the top.
- Which number would make them act, and what do they do then?
- How often does the data change, and how old may it be? Show when it was updated.
- What does the screen look like on the first day, with no data?

Order:
1. The one figure or list that needs attention now, compared with before
2. The chart that explains it
3. The table to look things up in, with search and filters
4. Everything else one click away

Avoid:
- A row of four equal figures when only one matters
- Chart colours that mean nothing
- Panels inside panels
- Two search boxes: Data table has one inside. With filter chips, put Filter bar above a plain Table

## Settings
Words: settings, preferences, account, billing, team members, notification settings
Look for: settings page, settings section, members, billing, danger zone, field, switch, select, alert dialog

Settle first:
- Which three settings do most people come for? Those are first.
- Does a change save at once, or with a button? Pick one for the page, and say when it is saved.
- What is dangerous, and can it be undone?

Order:
1. Groups named by what the person wants to change, not by the database
2. One column of fields: label above, effect explained in one short line
3. Dangerous things last, apart from the rest, with a confirmation that names the thing

Avoid:
- Switches that save at once on the same page as fields that wait for Save
- Every group in its own box
- Explaining what the label already says

## Sign in and sign up
Words: auth, authentication, login, log in, sign in, signin, sign up, signup, register, password reset, onboarding
Look for: sign in page, sign in, sign up, verify code, reset password, onboarding steps

Settle first:
- What do they get right after this? Say it once.
- Which ways to sign in are really needed? Fewer is faster.
- What happens when the password is wrong, the mail does not arrive, or the link is old?

Order:
1. The name of the product and one short line
2. The fastest way in
3. Email and password with the right `autocomplete`, and a way to see the password
4. The way to the other page (sign in or sign up), and to help
5. The flow is one state: `'account' | 'code' | 'setup'`. `SignUp` returns nothing and you go to `VerifyCode sentTo={email}`, `onVerify` returns nothing and you go to `OnboardingSteps`. Keep the email in the parent, so that going back loses nothing

Avoid:
- A picture or a quote filling half the screen for no reason
- Errors that do not say which field and what to do
- Blocking paste in the password or code field

## Docs and long reading
Words: docs, documentation, guide, blog, article, post, tutorial, course, lesson, changelog, knowledge base, reading
Look for: docs page, lesson page, article page, changelog page, docs layout, lesson layout, prose, table of contents, code block, exercise, command

Settle first:
- Does the reader learn from the start, or look one thing up?
- What do they already know?
- What will they copy? It must be easy to copy, and right when pasted.

Order:
1. A title that says what they can do after reading
2. The shortest thing that works, before any background
3. Text at `max-w-[65ch]`, headings that make sense on their own, a contents list on wide screens
4. What to read next

Avoid:
- A tinted note box in every section
- Starting with history
- Code without its file name or its result

## Form or checkout
Words: form, checkout, booking, order, application, survey, wizard, upload, payment, contact form
Look for: form, field, input, select, radio group, date picker, slot picker, booking page, file drop, stepper, verify code, checkout, order status

Settle first:
- Which fields are needed to go on? Leave the others out, or ask later.
- What does the person need beside them to fill it in?
- What can go wrong, and at which field?

Order:
1. What this is for, and how long it takes if it is long
2. One column, in the order people think about it
3. Errors beside the field, after leaving it, in words that say how to fix it
4. One button that says what happens: "Pay 48 euros"

Avoid:
- Placeholder text instead of a label
- A disabled button with no reason given
- Clearing the form after an error

## List and detail
Words: list, search results, inbox, directory, records, library, detail page, profile
Look for: inbox page, split inbox, record detail, filter bar, item, data table, file browser, board, pagination, empty, sheet

Settle first:
- How does the person recognise the right row: a name, a picture, a date?
- What do they do with a row: open it, compare it, change many at once?
- How many are there: ten, or ten thousand?

Order:
1. Search, and the filter used most
2. Rows with what people recognise first, then what differs between rows
3. The detail beside the list when they go back and forth, or as its own page when they stay
4. What to do when nothing matches

Avoid:
- Cards when people compare values. Use a table
- Hiding the count, the sorting or the active filters
- Tags on everything

## Company page
Words: about page, company page, contact page, pricing page, legal, terms, privacy policy, status page, help centre, help center, support page
Look for: about page, contact page, pricing page, legal page, status page, help page, team

Settle first:
- What does somebody want to know when they open exactly this page?
- Which facts are true today, and who keeps them true?

Order:
1. The answer to that question, in one sentence
2. The facts behind it
3. A way to reach a person

Avoid:
- A mission statement in place of facts
- A contact form when an address is enough
