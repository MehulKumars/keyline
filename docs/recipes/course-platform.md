# Course platform

For teaching something in order, with exercises and a way to go on where you stopped.

## Settle first

- **Who learns, and when?** Twenty minutes in the evening is another product than a full day in class.
- **The one job:** the next lesson is one press away, on every visit.
- **What can they do in the page?** Answer, write, move something, run code. Text alone is a book.
- **What is real?** The outline, at least three finished lessons, and how an answer is checked.

## Theme

Folio, made for long reading, and `lesson-page` and `course-page` are drawn for it. Take Primer when most of the screen is code, and Decal for children, clubs and classrooms.

## Parts, screen by screen

| Screen | Parts |
|---|---|
| Front page | `course-page`: what people will be able to build, the outline, and the first lesson open to try. Then `pricing` and `questions` |
| Come in | `sign-in-page`, `sign-up`. Ask for an account after the first lesson, not before |
| My course | `progress-card` with what they can do now and what comes next, `course-map` for where it leads |
| Lesson | `lesson-page` with `exercise`. For code: `step-through`, `algorithm-view`, `code-exercise` |
| Practice | `practice-page` for a list of problems, `flash-cards` for what has to stay in the head |
| End of a part | `quiz-result`, which says what to read again. `certificate` once, for the whole course |
| Settings | `settings-page` |

Build the lesson first. If one lesson is not good, no other screen helps. `code-exercise` brings a small editor, and `run-code` checks JavaScript in the browser. For another language, run the code on a server or in a sandbox, and answer in the same kind of sentences.

## Leave out

- Streaks that punish a missed day
- Points, unless someone uses them for something
- Lessons shown as locked, when nothing breaks if people jump ahead

## Write first

1. For each lesson, one goal: "After this you can find a word in a list without reading it all."
2. For each wrong answer, why someone would think that, and what is off.
3. The outline, with names that make sense before you have learned the thing.

## States people forget

- The answer is right but written in another way
- Coming back after a month: a short reminder and the place where they were
- No connection in the middle of an exercise: the answer is kept
- Everything done: what now?

## Check

- **Code:** `check_code` on every file. Usual findings here: `heading-jump`, `raw-element`, `step-numbers`.
- **Pictures:** lines of text are 65 letters or less, and formulas or code do not push the page sideways at 360px.
- **Keyboard:** read, answer, see why, and go on to the next lesson without a mouse.

## Prompt

```text
Build my course platform with Keyline (github.com/MehulKumars/keyline).
Follow docs/recipes/course-platform.md there. Theme: Folio.

It teaches: [...] to [who, and what they know already]
Outline: [parts and lessons, or a link]
Finished lessons: [files]
How answers are checked: [in the page, or on a server]

Build one complete lesson first and show it to me. Start from the lesson-page part. It needs
something to try inside the text, and a reason for each wrong answer. After that: my course,
the front page, sign-in, settings. Progress must survive closing the browser.
Run the checker, take the four pictures of each screen, and fix what you see.
```
