# Forms

A form is a conversation in which only one side may ask. Ask little, ask clearly, and help when the answer does not fit.

## Ask for less

Every field costs some people. For each one, ask what breaks if it is not there. If nothing breaks today, take it out and ask later.

The `sign-in` block shows how far this goes. It asks for the email and nothing else. Only then does it know whether this account needs a password or a code, so it asks for the one that applies. Two boxes and three "Sign in with" buttons would make the person remember what they did last time.

## Every field has a label

A placeholder is not a label. It disappears with the first letter, just when the person wants to check what was asked. It is also paler than normal text.

Before

```tsx
<Input placeholder="Mobile number" />
```

After

```tsx
<Field name="phone">
  <FieldLabel>Mobile number</FieldLabel>
  <Input type="tel" inputMode="tel" autoComplete="tel" required />
  <FieldError match="valueMissing">Enter a number we can text.</FieldError>
</Field>
```

`Field` ties the label, the help and the error to the input, also for screen readers. A click on the label puts the cursor in the box. Three small things here matter on a phone:

- `type` and `inputMode` bring up the right keyboard.
- `autoComplete` lets the phone fill it in. This is the largest saving of time in most forms.
- `name` is the key under which the value arrives in your code.

Use a placeholder only for an example of the answer, such as "682001" in a PIN code.

## Mark the exception

If most fields are needed, mark the ones that are not. A red star on nine of ten fields is nine marks that say nothing.

```tsx
<FieldLabel hint="optional">Note for the courier</FieldLabel>
```

## Pick the control by the number of answers

| The answer is | Use | Why |
|---|---|---|
| Yes or no, saved with the form | `Checkbox` | Nothing happens until the form is sent |
| On or off, at once | `Switch` | It looks like a light switch and acts like one |
| One of 2 to 6, worth comparing | `RadioGroup`, with `RadioCard` when each needs a sentence | Everything can be seen without a click |
| One of 5 to 15 known things | `Select` | Saves room, and people know what is in it |
| One of many | `Combobox` | Typing beats scrolling through 200 cities |
| Several of a list | `Combobox` with `multiple`, or checkboxes for a few | The choices stay in view |
| An exact number | `NumberField` | It has step buttons, and you can set a lowest and a highest value |
| A rough amount | `Slider` | Nobody can drag to exactly 137 |
| A date | `DatePicker` | It takes typing too, which is faster for a birthday |

The common mistake is a `Switch` in a form with a Save button. The switch says "done", and the button says "not yet".

Before

```tsx
<Form>
  <Label>
    <Switch name="hold" /> Hold the table for 15 minutes
  </Label>
  <Button type="submit">Request table</Button>
</Form>
```

After

```tsx
<Form>
  <Field name="hold">
    <Label className="font-normal">
      <Checkbox /> Hold the table for 15 minutes
    </Label>
  </Field>
  <Button type="submit">Request table</Button>
</Form>
```

## Shape

- **One column.** The eye goes straight down. With two columns, people miss fields or fill them in the wrong order. Two short things that belong together may share a row, such as city and PIN code.
- **Width hints at the answer.** A PIN code box as wide as an address box makes people wonder what else to type.
- **Group what answers one question.** Use `FieldSet` with a `FieldLegend`, such as "Shipping address". Leave more space between groups than inside them.
- **The button sits where the fields end**, at the same left edge. That is where the eye arrives.

## Errors come at the right time

Do not tell people off while they are still typing. "Invalid email" after the first letter is true and useless. `Form` waits until the first try to send. Then it shows each problem under its own field and puts the cursor in the first one.

Name the problem for that field. Use one `FieldError` for each reason.

```tsx
<Field name="phone">
  <FieldLabel>Mobile number</FieldLabel>
  <Input required type="tel" pattern="[0-9+ ]{10,}" />
  <FieldDescription>We text you when the table is ready.</FieldDescription>
  <FieldError match="valueMissing">Enter a number we can text.</FieldError>
  <FieldError match="patternMismatch">Use at least 10 digits.</FieldError>
</Field>
```

The error takes the place of the help text, so the fields below do not jump down.

Do not turn off the Send button until everything is right. A grey button does not say what is missing. Let people press it, and answer.

Some problems are known only to the server, such as a name that is taken. Pass them in by field name, and they show in the same place.

```tsx
<Form
  errors={{ slug: 'This address is taken. Try meera-ceramics-kochi.' }}
  onFormSubmit={save}
>
  <Field name="slug">
    <FieldLabel>Shop address</FieldLabel>
    <Input />
    <FieldError />
  </Field>
</Form>
```

## Sending and saving

Three moments need an answer on the screen.

```tsx
<Button type="submit" loading={sending}>
  Request table
</Button>
<FormStatus>
  {saved && 'Table requested. We will text you within an hour.'}
</FormStatus>
```

- **It is on its way.** `loading` shows a spinner over the label and ignores a second click. The button keeps its width, so nothing moves.
- **It worked.** `FormStatus` says so, and what happens next.
- **It did not work.** Keep everything that was typed. Say what to do.

Long settings pages have one more problem: people do not know whether a change was saved. `SettingsForm` shows its bar with Save only when something is different, and counts the changes. No bar means that everything is saved.

## Test it like this

1. Fill it in with only the keyboard.
2. Send it empty. Does every message help?
3. Open it on a phone. Does the right keyboard come up?
4. Turn off the network and send it. Is the text still there?
