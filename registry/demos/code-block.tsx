import { CodeBlock } from '@/components/ui/code-block'

const code = `import { Meter } from '@/components/ui/meter'

export function Storage({ used }: { used: number }) {
  return <Meter label="Storage" value={used} max={50} format={(v, m) => \`\${v} GB of \${m} GB\`} />
}`

export function Highlighted() {
  return <CodeBlock className="max-w-xl" filename="storage.tsx" code={code} highlight={[4]} />
}

export function Command() {
  return <CodeBlock className="max-w-xl" code="npx shadcn@latest add MehulKumars/millwork/meter" />
}
