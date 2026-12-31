# The Kulfi UI mark

Four rays start from one point and are cut to a square. What lies between them is a K.

- The rays are the cones a kulfi is frozen in, seen with their tips together. Two of them stand for the upright, two for the arms.
- The gaps beside each ray are 5 units wide all the way, because each side is moved in by the same distance. Rays that only get thinner would close up at small sizes.
- All ends are cut on the same two lines, so the mark has the height of a capital letter and stands on the baseline of the name.
- Corners have a radius of 1.6 on a height of 96: enough to take the needle off the points, too little to look soft.

## How it was chosen

The first drawing was a kulfi on a stick beside two arms. It was a picture and not a mark, and it looked like a toy. The next round started from what the library is, one part used again and again, and from the shape of the mould. About twenty five drawings were compared at 130, 48, 24 and 16 pixels, in one colour. Two came close: the same cone four times, which has the best idea but is slow to read as a K, and a K cut out of a single cone, which is easy to read but could belong to anybody.

## The name

Write it **Kulfi UI**, two words. In code and addresses it is `kulfi`, and `kulfi-ui` for the repository and the package. The ten themes are called flavours where people choose one. Everywhere else a theme is a theme, because that is what the code calls it.

## Using it

The files are in `apps/docs/public/`, made by the [brand kit](brand-kit.md) from `packages/brand/kulfi/mark.svg`. Change that drawing or the `brand.json` beside it, never the files that come out:

```sh
node packages/brand/bin/brand.ts --config packages/brand/kulfi/brand.json --replace
```

- On a page, use the `logo` part. In a README, an email or a slide, use `lockup-light.svg` or `lockup-dark.svg`.
- One colour at a time: brand green or ink on light, white or light green on dark. Never outlined, never with a shadow.
- Leave space around it at least as wide as the top of the upright. Smallest size is 16 pixels for the mark, 64 wide for the lockup.
- The name is set in Schibsted Grotesk at the Pista headline weight, as in the lockup files. Do not type it next to the mark by hand.
