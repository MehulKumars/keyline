# Phone web app

For an app that runs in the browser of a phone and may be put on the home screen.

## Settle first

- **Where is the person?** Walking, on a sofa, in a shop with a full basket. One hand or two, sun or dark.
- **The one job:** the thing they do most is on the first screen, in reach of the thumb.
- **What must work without a connection?** At least reading what they saw last.
- **What is real?** The two or three screens people use every week. Draw those and no others yet.

## Theme

Lino. It is soft, round and made for phone apps at home. Take Primer when it is a tool for work, and Chalkline only for dense lists on a tablet.

## Parts, screen by screen

Start from `phone-app`, which has three connected screens, a bottom bar and a drawer.

1. Opening: straight into the app. `onboarding-steps` only for what cannot be guessed, three steps at most
2. The first screen: one title, then `item` rows of 52px or more, and the main action at the bottom
3. `toggle-group` to switch between two or three views of the same list
4. `drawer` for details and short forms, where a desktop would open a window
5. `input`, `number-field`, `select` with the right keyboard for each: numbers, email, search
6. `toast` with Undo after quick actions, in place of asking first
7. `sign-in` when something has to be kept or shared, not at the door
8. `offline-notice` once, near the root
9. `settings-section` and `danger-zone`, far from daily use

Its public page is another recipe: start from `landing-app`, which shows the real screens in a phone.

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
- The notch and the bar at the bottom edge: keep `env(safe-area-inset-bottom)` free
- Text set to a larger size in the phone's settings
- The back gesture closes the drawer first, and leaves the screen after that
- Permission for camera or place was refused: there is another way

## Check

- **Code:** `check_code` on every screen. Usual findings here: `zoom-disabled`, `nameless-control`, `emoji-icon`.
- **Pictures:** 360 and 390 wide, light and dark, once with the keyboard open. Then hold a real phone in one hand.
- **Keyboard:** some people use a phone with a switch or a screen reader. Every swipe has a button.

## Prompt

```text
Build my phone web app with Keyline (github.com/MehulKumars/keyline).
Follow docs/recipes/phone-app.md there. Theme: Lino.

The app: [what people do with it, and where they are at that moment]
What they do most: [...]
The screens that matter: [two or three]
Must work without a connection: [...]

Start from the phone-app part and replace its content object. Build the most used screen
first, with empty, loading, error and no connection. Main action in reach of the thumb,
rows at least 52px high, no swipe without a button that does the same.
Run the checker, take pictures at 360 and 390 in light and dark, and fix what you see.
```
