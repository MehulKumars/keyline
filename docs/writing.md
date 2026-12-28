# Writing

The words are the interface. A person who reads only the buttons should still know what the screen does.

## Buttons say what happens

Use a verb and the thing. A person often reads the button first and the text above it never.

Before

```tsx
<DialogFooter>
  <Button variant="ghost">No</Button>
  <Button>Submit</Button>
</DialogFooter>
```

After

```tsx
<DialogFooter>
  <Button variant="ghost">Keep editing</Button>
  <Button>Send invoice</Button>
</DialogFooter>
```

"Submit" is what the form does. "Send invoice" is what the person does. The checker reports "Submit", "Learn more", "Get started" and a few others as `vague-label`, because they could stand on any page.

An action keeps its name all the way through. The button says Archive, so the message says archived. If the message says "Moved to storage", the person wonders whether that was the same thing.

```tsx
<Button
  variant="outline"
  onClick={() =>
    toast.success('Conversation archived', {
      action: { label: 'Undo', onClick: restore },
    })
  }
>
  Archive conversation
</Button>
```

## Questions with a cost

When something will be lost, name it, and say whether it can come back. Then name both ways out. "Cancel" is a bad answer to "Cancel the booking?", because it can mean either.

Before

```tsx
<AlertDialogHeader>
  <AlertDialogTitle>Are you sure?</AlertDialogTitle>
  <AlertDialogDescription>This action is irreversible.</AlertDialogDescription>
</AlertDialogHeader>
```

After

```tsx
<AlertDialogHeader>
  <AlertDialogTitle>Delete invoice 2041?</AlertDialogTitle>
  <AlertDialogDescription>
    The client’s payment link stops working. This cannot be undone.
  </AlertDialogDescription>
</AlertDialogHeader>
```

The buttons under it are "Keep invoice" and "Delete invoice". The `danger-zone` block does this for you. It takes a `label` and a list of `consequences`, and repeats the label in the title.

Do not ask at all when the action can be undone. Do it, and offer Undo in a toast. People press yes on questions they see every day, so save the question for the day it counts.

## Errors

An error has two parts: what happened, and what to do next. Leave out "Oops", "Sorry" and "Something went wrong". They take up the place where the help should be.

| Before | After |
|---|---|
| Invalid input | Add the part after the @, such as gmail.com |
| Upload failed | site-plan.pdf is over 20 MB. Send a smaller file |
| Error 503 | We could not save the invoice. Your text is still here. Try again |

When a whole page breaks, people first worry about their work. So answer that first. `ErrorPage` has a place for it, right under the title.

```tsx
<ErrorPage
  title="We could not save the invoice"
  kept="Your changes are still on this page."
  steps={['Check your connection', 'Try again']}
  onRetry={save}
  code="inv-2041-7f3"
/>
```

Only write `kept` if it is true. Check the code before you promise it.

## Empty screens

The first time somebody sees a list, it is empty. That makes the empty screen the introduction to the feature. Say what will be here, and give the first step.

Before

```tsx
<p>No data</p>
```

After

```tsx
<Empty>
  <EmptyTitle>No invoices yet</EmptyTitle>
  <EmptyDescription>
    Invoices you send show up here with what has been paid and what is due.
  </EmptyDescription>
  <EmptyActions>
    <Button>Create invoice</Button>
  </EmptyActions>
</Empty>
```

There are three kinds of empty, and each needs its own words.

- **Nothing yet.** Explain, and give the first step.
- **Nothing found.** Repeat what was searched for, and offer to clear the filters.
- **All done.** Say so, and stop. An empty inbox is good news and needs no button.

## Headlines

Say what the thing is, in words a friend would use. Test it like this: cover the logo and ask whether a competitor could use the same sentence. "Work smarter, together" fits a bank, a chat app and a shoe.

Before

```tsx
<HeroStatement statement="Unlock the full power of your calls" />
```

After

```tsx
<HeroStatement statement="Records your calls and writes down who promised what" />
```

The checker knows the worst words: seamless, effortless, powerful, elevate, and the pattern "not just X but Y". It calls them `sales-words`. They tell the reader how to feel about the product without saying what it does.

## Honest pages

A new project has no customers, no reviews and no numbers. That is normal, and nobody minds. People do mind an invented quote, and they are good at spotting one. After that they do not believe the true parts either.

| You do not have | Do not write | Do this |
|---|---|---|
| Customers | "Trusted by 10,000 teams" | Show the product working, with `HeroDemo` |
| Reviews | A quote from nobody | Leave `Quote` out |
| Figures | "99.9% uptime" | One thing you measured, and how |
| A finished feature | A picture of it as if it were there | Say that it is planned, and since when |

The checker reports these as `invented-proof`. If a claim is real, mark the line with `design-ok:` and where it comes from. The next person can then see that somebody checked.

In a demo, use names and amounts that could be true. "Teak floor boards, 84 pieces" shows whether a long name fits in the column. "Item 1" hides that. "John Doe" and "lorem ipsum" are errors here, as `filler`.

## Small rules

- Sentence case everywhere: "Create invoice", not "Create Invoice". It is easier to read, and nobody has to decide which words get a capital.
- Digits for numbers on a screen: 3 files, not three files. The eye finds digits faster.
- Write to one person. "You have 3 invoices", not "Users can view their invoices".
- Join small facts with a comma or space, not with dots: "Lisbon, 4 days ago".
- Read it aloud. If you would not say it to someone across a table, write it again.
