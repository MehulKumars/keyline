# Plan

## Layers

1. **Tokens** (`packages/tokens`). A theme is about 20 decisions. The build turns them into 128 variables per theme, with contrast solved. Output: CSS, Tailwind, design token JSON, Figma JSON, hex JSON.
2. **Parts** (`registry`). React components on Base UI, motion, backgrounds, illustrations, page sections and whole pages. Copied into a project, never installed as a black box.
3. **Brand kit** (`packages/brand`). One mark in, every favicon, app icon and share picture out.
4. **For agents** (`AGENTS.md`, `DESIGN.md`, `skills`, `packages/mcp`, `packages/check`). An index to look things up, rules to follow, a checker to pass.
5. **Docs** (`apps/docs`). Every part live in every theme, plus the theme editor.
6. **Figma**. The same variables and main components, as a mirror. Code is the source.

## Decisions

| Choice | Why |
|---|---|
| Copy-in parts through the shadcn CLI | You own the code, agents already know the format, and it works from a GitHub repository |
| shadcn variable names, plus our own | Any shadcn part from elsewhere picks up the theme |
| Base UI under the components | Keyboard and screen reader behaviour is done and tested |
| Tailwind's palette switched off | A stray `bg-indigo-500` does nothing, so nobody drifts off the system |
| One JSON file of guidance per part | Docs, the index, the MCP server and the registry all read the same words |
| Code is the source, Figma is the mirror | Figma's free plan has no light and dark modes for variables and a small monthly MCP allowance |
| Phosphor icons | One family, six weights, so icons can change character with the theme |
