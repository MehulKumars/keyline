# Not slop

People can often tell within a second that a page was made by a machine. This guide says what gives it away, why, and what to do instead.

## Why it happens

A model that is asked for "a modern landing page" gives the average of all landing pages. People do the same when they start from a template. The average page has a gradient, a small label in capitals, three cards with icons and the words "Get started". None of these is ugly. The trouble is that nobody decided on them.

So the cure is not better decoration. It is a decision that only fits this product. Before every part of a page, ask what a person wants to know at this point. If the answer is "nothing", leave the part out.

## The signs, and what to do

The checker finds these. The name on the left is the rule it reports.

| Rule | What it finds | Instead | Why it hurts |
|---|---|---|---|
| `gradient-text` | Letters filled with a gradient | One flat colour | Harder to read, and it says nothing |
| `capital-label` | A small spaced label in capitals | Take it away | It repeats the heading under it |
| `headline-pill` | A pill badge on top of the headline | `AnnouncementBar`, or the changelog | It is read before the thing that matters |
| `accent-word` | One word of a headline in colour or italics | One voice for the whole line | It shouts one word and weakens the sentence |
| `equal-cards` | Three or more cards, each with icon, title, sentence | `FeatureIndex`, `FeaturePair` or a table | It says that all points weigh the same |
| `nested-panel` | A panel in a panel | Space or a divider | Two edges around one thing |
| `hover-lift` | Things that jump under the pointer | `hover:bg-muted` on real links only | It promises a click that may not exist |
| `glow` | A blurred blob of colour | A real picture, or the product working | It fills a place where the product should be |
| `emoji-icon` | An emoji used as an icon | A Phosphor icon if it adds meaning, or none | It looks different on every device |
| `end-arrow` | An arrow at the end of a link | End on the word | A link already goes somewhere |
| `dot-meta` | Small facts joined with dots | A comma, or a line each | Three facts with no order |
| `step-numbers` | 01, 02, 03 as decoration | `HowItWorks` for real steps | Numbers promise an order |
| `sales-words` | Seamless, powerful and their friends | What it does | They fit every product |
| `vague-label` | Get started, Learn more, Submit | Name what happens | The person has to guess |
| `invented-proof` | "Loved by 10,000 teams" | Leave it out unless it is real | People notice, and then doubt the rest |
| `two-primaries` | Two main buttons in one view | One `primary`, one `outline` | Neither is the main one |

These are hints. One of them can be a choice. Three different ones in the same file fail the check, because three together are a habit.

## One section, twice

Here is the average section. The checker finds five signs in it.

```tsx
<section className="py-24 text-center">
  <p className="text-brand-text text-xs uppercase tracking-widest">Features</p>
  <h2 className="text-4xl">
    Meetings, made <span className="text-brand-text">effortless</span>
  </h2>
  <div className="grid grid-cols-3 gap-6">
    <Card>
      <MicrophoneIcon />
      <CardTitle>Smart recording</CardTitle>
      <CardDescription>Capture every moment with ease.</CardDescription>
    </Card>
    <Card>
      <FileTextIcon />
      <CardTitle>Instant notes</CardTitle>
      <CardDescription>Get powerful summaries.</CardDescription>
    </Card>
    <Card>
      <UsersIcon />
      <CardTitle>Team ready</CardTitle>
      <CardDescription>Share with everyone.</CardDescription>
    </Card>
  </div>
  <Button>Learn more</Button>
</section>
```

What does a visitor want to know here? Probably what comes out at the end of a call. So show that, large. The other two points support it, so they get less room.

```tsx
<FeaturePair
  main={{
    title: 'After the call you get who promised what',
    body: 'Each promise has a name, a date and the place in the recording.',
    picture: <PromiseList />,
  }}
  others={[
    {
      title: 'Records Meet, Zoom and Discord',
      body: 'It joins as a guest, and everyone in the call can see it.',
    },
    {
      title: 'Files stay on your disk',
      body: 'Audio and text are saved in a folder you pick.',
    },
  ]}
/>
```

`PromiseList` is the real part of the product with an honest example in it. The new version has one large thing, two small ones, no icons and no adjectives. Every sentence is one that only this product can say, and each has to be true before it goes on the page.

## What a machine cannot find

A page can pass every rule and still be the average page. Look for these yourself.

- **The order of every other page.** Hero, logos, three features, quote, prices, questions, footer. Write down what the visitor asks, in their order, and make one section for each question.
- **All sections the same height and the same space.** Give the important one more room.
- **Everything with the same corner and edge.** A button, a panel and a dialog do different jobs. In Kulfi UI they have different radii for that reason.
- **A fake app window with grey bars in it.** Use `HeroDemo` with something small that works.
- **A look that could belong to anyone.** Take one thing from the subject. The `landing-launch` page is about a small fair, so its pictures are the posters of that fair.

## Errors

These are not a matter of taste. They break the theme, or they lock people out, and one is enough to fail.

- **They break the theme:** `raw-color`, `palette-color`, `black-white`, `off-scale`, `transition-all`, `raw-element`.
- **They lock people out:** `nameless-control`, `image-alt`, `heading-jump`, `zoom-disabled`.
- **They make the page jump:** `image-size`.
- **They were never finished:** `filler`.

## Run it

```bash
pnpm check-design src/pages
pnpm check-design --rules
```

The second line prints every rule with what to do instead. When a line is a real exception, say why, and the checker leaves it alone.

```tsx
{/* design-ok: count from the download page, December 2026 */}
<p>12,000+ downloads</p>
```

Then take a picture and look at it for ten seconds. Ask what you remember. If it is only the style, the page has not said anything yet.
