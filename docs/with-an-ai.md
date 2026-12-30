# With an AI

An AI writes good code and poor pages. It does not see what it made, it does not know who will use it, and it fills the gap with what most pages look like. Keyline gives it the three things it is missing: parts that are already right, the question who it is for, and a way to look at the result.

## What goes wrong without help

People have measured this. A study from 2026 let eleven AI models design the same 84 tasks. [Large empty areas were in 70% of the results, numbers that did not agree in 68%, things out of line in 65%, overlaps in 55% and content that was cut off in 54%](https://arxiv.org/pdf/2611.32321). Another found that [about a quarter of what an AI says about its own design is not in the design](https://arxiv.org/html/2607.22928v1). In a third, the most common way to miss the task was [a control that people need and that was not there](https://arxiv.org/pdf/2610.11539).

None of that shows in the code. So reading the code again, which is what an AI does when you ask it to check, does not find it.

## Connect it

**Claude Code** gets everything with two commands. After that it uses Keyline by itself whenever it builds something people see.

```bash
claude plugin marketplace add MehulKumars/keyline
claude plugin install keyline@keyline
```

**Cursor, Codex, Copilot and others** read files. Run the [setup](getting-started.md) once in the project. It writes the names of all parts and the rules into `AGENTS.md`, which these tools read in every session, and the values of your theme into `.keyline/DESIGN.md`. Names in a file that is always there matter more than one might think: in [a test by Vercel](https://vercel.com/blog/agents-md-outperforms-skills-in-our-agent-evals) an index in `AGENTS.md` was used every time, and the same text as a skill about half the time.

**Anything that speaks MCP** can start the server from the clone:

```json
{ "mcpServers": { "keyline": { "command": "node", "args": ["../keyline/packages/mcp/dist/server.mjs"] } } }
```

**An AI that only reads the web**, such as a chat, needs nothing installed. Give it [the list of everything](https://mehulkumars.github.io/keyline/llms.txt). Every page of the website is also there as plain text: put `.md` behind the address of a part or a guide, such as [parts/button.md](https://mehulkumars.github.io/keyline/parts/button.md). It says what the part is for, when to use something else, what can be set, and shows a working example.

**A design tool** that reads the [DESIGN.md format](https://github.com/google-labs-code/design.md) can take a theme as one file. Download it from the [editor](https://mehulkumars.github.io/keyline/editor), also for a theme you made yourself. The ten that come along are at addresses like [design/lino.md](https://mehulkumars.github.io/keyline/design/lino.md).

## Ask for the job, not for the look

"Make a modern dashboard" gives you the average of all dashboards. Say who it is for and what they have to get done:

```text
A page for the counter of our bakery, on a tablet. Two people write down phone orders there
and see what has to be ready tomorrow. They have flour on their hands and customers waiting.
Use Keyline with the theme Awning.
```

Leave out colours, corners and "clean and minimal". The theme has decided that. What helps is what only you know: real words, real numbers, what goes wrong on a bad day.

## Five lines first

Before it builds, the AI writes five lines, and you can correct them while that is still cheap:

| Line | For the bakery |
|---|---|
| Who, and where | Two people at a counter, a tablet, customers waiting |
| Job | Write down an order while the phone is at the ear |
| First | How many of what have to be ready next |
| Controls | Add order, Tomorrow, Find a name |
| Loud | The number of loaves, large enough to read from the oven |

At the end each line is held against the finished page.

## Then it has to look

This is the step that is usually missing. The page tool opens the running page on a phone, a tablet and a desk, in light and dark, and measures it:

```bash
node .keyline/look.mjs http://localhost:5173 --expect "Add order, Tomorrow, Find a name"
```

```text
Wrong, fix these:

missing-control: People came to do this, and there is nothing to do it with.
  - “Find a name”: nothing on the page has this name (all widths)

wrong-sum: The numbers do not add up, and people stop believing the page.
  - “Total”: it says 184, the 6 lines above it make 172 (390, 820, 1440)

Seen first: “Good morning, Anna” (40 px), then “184” (24 px).
Is that what people came for?
```

It finds thirty kinds of faults: text that is cut off, covered or too pale, pages that scroll sideways, buttons that do nothing, links to nowhere, holes in the layout, things that miss a line by three pixels. Then it takes pictures, with the faults marked, cut into pieces an AI can read. `--press "Add order"` presses something first, to look at a dialog or a menu. `--rules` lists everything it knows.

It needs Playwright in the project: `npm install -D @playwright/test`, and once `npx playwright install chromium`.

A page without a finding is not a good page. It is one where the obvious is out of the way, and the pictures are worth your time.

## Find out whether it helps

`evals/briefs.ts` has six small jobs, written the way people really type them, without a word about design. Give one to an AI, start what it made, and score it:

```bash
node evals/score.ts bakery-orders http://localhost:5173 ../bakery/src
```

Do it twice, once with Keyline and once without. Do it again after you changed a rule or the skill. The score counts what can be counted: whether the job can be done, faults on the page, broken rules in the code. Whether it is good, you see in the pictures.
