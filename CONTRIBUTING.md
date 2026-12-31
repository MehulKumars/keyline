# Working on Kulfi UI

Thank you for looking in here. Faults, missing parts and better words are all welcome.

## Something is wrong

Open an [issue](https://github.com/MehulKumars/kulfi-ui/issues/new/choose). Say which part, which theme, light or dark, and which browser. A picture helps more than a paragraph.

## You want to change something

```bash
git clone https://github.com/MehulKumars/kulfi-ui
cd kulfi-ui
pnpm install
pnpm dev
```

You need Node 22.18 or newer and pnpm 10.

1. Make a branch. One change, one pull request.
2. Change the source and never a generated file. `AGENTS.md` says which is which.
3. `pnpm check` runs everything that GitHub runs.
4. Look at it: `pnpm shot <part> --themes all --width 390` takes pictures, and `pnpm look <address>` measures a running page.
5. Say in the pull request what was wrong before and how you know that it is right now.

## You want to add a part

Ask first in an issue, in one sentence: who needs it, and what they use today. A part comes in when at least two very different products need it and nothing here can be composed into it.

A part is three files: the component, a demo with believable content, and a description of when to use it and when not to. [Building parts](docs/building-parts.md) has the details. The rules for how things look are in [DESIGN.md](DESIGN.md).

Do not copy a part from another library, a famous site or a drawing that is not yours. Everything here is under MIT, and what you send in will be too.

## How we talk

Be kind, and be exact. Talk about the part and not about the person. Whoever makes others feel unwelcome is asked to stop, and then to leave.
