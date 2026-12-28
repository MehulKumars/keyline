# The Keyline mark

![Upright and circle, cut from the point where they meet](images/mark-construction.svg)

A keyline is the guide designers align icons to: a circle, a square, an upright and a flat rectangle, each a slightly different size so that all of them look equally heavy. The mark is two of them standing side by side, the upright and the circle, with one wedge cut out from the point where they meet. What is left is a K.

- The circle is 80 tall and the upright is 72, the same step icon keylines use. Drawn at the same height, the circle would look smaller.
- The upright is 24 wide, and each arm is close to 24 at its thickest. Every part weighs the same.
- The circle reaches 2 units into the upright, so the parts are joined and do not only touch.

## How it was chosen

![Eight candidates at 256, 32 and 16 pixels](images/mark-candidates.svg)

A won because it is the only one that keeps the idea and the letter at the same time. At 256 pixels you can see the whole circle and the upright, and that one is taller than the other. At 16 pixels the step disappears, and what stays is a K with two round arms and one big open wedge, which nothing else in a row of tabs looks like. B is a good shape, but its thin arms fade at 16 and it starts to look like a puzzle piece. C reads as a C first. D is the most literal picture of the idea, and at small sizes it is four blocks with no letter. E is a D. F, G and H are clear Ks, but they are the K that comes out of any set of building blocks, and in G and H the circle is no longer visible as a circle.

## Using it

The files are in `apps/docs/public/`, made by the [brand kit](brand-kit.md) from `packages/brand/keyline/mark.svg`. Change that drawing or the `brand.json` beside it, never the files that come out:

```sh
node packages/brand/bin/brand.ts --config packages/brand/keyline/brand.json --replace
```

- On a page, use the `logo` part. In a README, an email or a slide, use `lockup-light.svg` or `lockup-dark.svg`.
- One colour at a time: brand green or ink on light, white or light green on dark. Never outlined, never with a shadow.
- Leave space around it at least as wide as the upright. Smallest size is 16 pixels for the mark, 64 wide for the lockup.
- The name is set in Schibsted Grotesk at the Primer headline weight, as in the lockup files. Do not type it next to the mark by hand.
