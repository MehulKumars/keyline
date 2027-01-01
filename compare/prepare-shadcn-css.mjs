/** The theme file shadcn's command line writes: colours as variables, named for Tailwind. */
import { readFileSync, writeFileSync } from 'node:fs'

const text = readFileSync(`${process.argv[2]}/apps/v4/registry/themes.ts`, 'utf8')
const neutral = text.slice(text.indexOf('name: "neutral"'), text.indexOf('name: "stone"'))
const pairs = (part) =>
  [...part.matchAll(/"?([\w-]+)"?: "([^"]+)"/g)].map(([, k, v]) => `  --${k}: ${v};`).join('\n')
const [light, dark] = [
  neutral.slice(neutral.indexOf('light:'), neutral.indexOf('dark:')),
  neutral.slice(neutral.indexOf('dark:')),
]
const names = [...light.matchAll(/"?([\w-]+)"?: "oklch/g)].map((m) => m[1])
writeFileSync(
  'apps/shadcn/style.css',
  `@import "tailwindcss" source(none);
@import "tw-animate-css";
@import "shadcn/tailwind.css";
@source "./";
@custom-variant dark (&:is(.dark *));
@theme inline {
${names.map((n) => `  --color-${n}: var(--${n});`).join('\n')}
  --radius-sm: calc(var(--radius) * 0.6);
  --radius-md: calc(var(--radius) * 0.8);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) * 1.4);
}
:root {
${pairs(light)}
}
.dark {
${pairs(dark)}
}
@layer base {
  * { @apply border-border outline-ring/50; }
  body { @apply bg-background text-foreground; }
}
`,
)
