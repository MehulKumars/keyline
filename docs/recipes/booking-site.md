# Booking site

For a place or a person that is booked by the hour: a studio, a workshop, lessons, a treatment.

## Settle first

- **Who books, and what do they want to know before?** What it looks like, what an hour costs, what is there.
- **The one job:** find a free time and be sure they have it.
- **What are the rules?** Shortest and longest time, gaps, closing days, until when a booking can be moved.
- **What is real?** Photos of the place, the list of free times, prices, and where bookings are kept. Two people must not get the same hour.

## Theme

Awning, for warm places people walk into: a barber, a workshop, a table for four. When the place itself is dark, such as a darkroom, a stage or a recording studio, take Nightshift, which `booking-page` is drawn for. Assay suits a clinic or an adviser.

## Parts, in page order

Start from `booking-page`, which holds steps 1 to 6.

1. `site-header`
2. The place itself, large, with what an hour costs. A photo, not a mood
3. `toggle-group` for how long, only if people can choose
4. `slot-picker`: a day, then a time, with whose clock it is
5. `booking-summary` beside it, with the sum and until when it can be changed
6. What is there: `description-list` or `gallery`, then `site-footer`
7. `form` for the name and one way to reach them. Ask after the time is chosen
8. `booking-summary` again as the confirmation, with the way in, on a page they can open later

For the people who run the place: `app-shell` with `agenda` for today, `week-view` or `month-view` to plan, and `sheet` for one booking.

## Leave out

- An empty calendar as the first thing people see
- An account, if a link in the mail can move or cancel the booking
- Questions you will ask again when they arrive

## Write first

1. What one hour includes, in one sentence, with the price.
2. How to get in: which door, which bell, where to park.
3. The rule for moving and cancelling, with the day and hour worked out for this booking.

## States people forget

- Someone else took the time while they were typing: say so, keep what they typed, show the nearest free times
- Nothing free this week: go to the next free day with one press
- Summer time changes, and people who look from another country
- The person comes back to move or cancel, also after the limit has passed
- Closed days: say why a day has no times

## Check

- **Code:** `check_code` on every file. Usual findings here: `raw-element`, `image-size`, `two-primaries`.
- **Pictures:** on the phone, the place, the price and the next free times come before anything else.
- **Keyboard:** choose the length, a day and a time with the arrow keys, book, then cancel.

Then open it twice and book the same hour in both windows. One of them must be told no.

## Prompt

```text
Build a booking site with Keyline (github.com/MehulKumars/keyline).
Follow docs/recipes/booking-site.md there. Theme: [Awning, Nightshift or Assay].

What people book: [...]. Price: [...]. Shortest and longest time: [...]
Open: [days and hours]. Can be moved or cancelled until: [...]
Photos: [folder]. Address and how to get in: [...]
Bookings are kept in: [service or database, or "nowhere yet"]

Start from the booking-page part. Show the place and the price before the calendar.
Two people must never get the same hour, so check again when they press Book.
Build: nothing free, time just taken, saving failed, booked, cancelled.
Run the checker and the page tool, open its pictures, and fix what you see.
```
