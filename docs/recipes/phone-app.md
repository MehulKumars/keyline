# Phone web app

For an app that runs in the browser of a phone and may be put on the home screen.

## Settle first

- **Where is the person?** Walking, on a sofa, in a shop with a full basket. One hand or two, sun or dark.
- **The one job:** the thing they do most is on the first screen, in reach of the thumb.
- **What must work without a connection?** At least reading what they saw last.
- **What is real?** The two or three screens people use every week. Draw those and no others yet.

## Theme

Rose. It is soft, round and made for phone apps at home. Take Pista when it is a tool for work, and Bubblegum when children draw, play or learn with it.

## Parts, screen by screen

Start from `phone-app` for three connected screens, or put your own together.

1. Opening: straight into the app. `phone-onboarding` only when the answers build something people see
2. The frame: `screen-header` on top, `tab-bar` with three places at the bottom
3. The first screen: `item` rows of 52px or more, or `swipe-row` when they are cleared one by one. `fab` for the main action, `pull-refresh` when nothing updates by itself
4. `drawer` for short forms, `action-sheet` for what can be done with one thing
5. `input`, `number-field`, `select` with the right keyboard for each: numbers, email, search
6. `toast` with Undo after quick actions, in place of asking first
7. `sign-in` when something has to be kept or shared, not at the door
8. `offline-notice` once, near the root
9. `grouped-list` for settings and `delete-account` at their end, far from daily use

Whole screens to take: `phone-detail`, `phone-search`, `phone-profile`, `phone-camera`, `phone-paywall`. The public page of the app starts from `landing-app`.

## Leave out

- A tour, and a splash screen that lasts longer than loading
- More than five places in the bottom bar. Three is better
- Swipes with no button that does the same
- Asking to send notifications on the first visit

## Write first

1. The names in the bottom bar, one word each.
2. The empty first screen: what will be here, and one button.
3. The words for "no connection", which say what is kept.

## States people forget

- The keyboard is open and covers the field or the button
- The notch and the bar at the bottom edge: put `viewport-fit=cover` in the viewport meta tag. The bars above keep clear by themselves, your own need `safe-area`
- Text set to a larger size in the phone's settings
- The back gesture closes the drawer first, and leaves the screen after that
- Permission for camera or place was refused: there is another way

## Check

- **Code:** `check_code` on every screen. Usual findings here: `zoom-disabled`, `nameless-control`, `emoji-icon`.
- **Pictures:** 360 and 390 wide, light and dark, once with the keyboard open. Then hold a real phone in one hand.
- **Keyboard:** some people use a phone with a switch or a screen reader. Every swipe has a button.

## Prompt

```text
Build my phone web app with Kulfi UI (github.com/MehulKumars/kulfi-ui).
Follow docs/recipes/phone-app.md there. Theme: Rose.

The app: [what people do with it, and where they are at that moment]
What they do most: [...]
The screens that matter: [two or three]
Must work without a connection: [...]

Start from the phone-app part and replace its content object. Build the most used screen
first, with empty, loading, error and no connection. Main action in reach of the thumb,
rows at least 52px high, no swipe without a button that does the same.
Run the checker and the page tool with --widths 360,390, open its pictures, and fix what you see.
```
