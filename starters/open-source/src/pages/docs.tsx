import { useState } from 'react'
import { useNavigate } from 'react-router'
import { DocsLayout } from '@/components/blocks/docs-layout'
import { ThemeToggle } from '@/components/motion/theme-toggle'
import { CodeBlock } from '@/components/ui/code-block'
import { CommandDialog } from '@/components/ui/command'
import { AppLink } from '@/lib/app-link'
import { type Doc, docs, site } from '../content'
import { Brand } from '../site/brand'

const pages = docs.flatMap((group) => group.pages)

export function Docs({ page }: { page: Doc }) {
  const [searching, setSearching] = useState(false)
  const navigate = useNavigate()
  const at = pages.indexOf(page)
  return (
    <>
      <title>{`${page.title} | ${site.name}`}</title>
      <DocsLayout
        brand={
          <AppLink
            href="/"
            aria-label={`${site.name}, front page`}
            className="flex min-h-11 items-center rounded-sm"
          >
            <Brand />
          </AppLink>
        }
        nav={docs}
        current={page.href}
        title={page.title}
        description={page.description}
        toc={page.sections.map((s) => ({ id: s.id, label: s.title }))}
        onSearch={() => setSearching(true)}
        actions={<ThemeToggle />}
        previous={pages[at - 1]}
        next={pages[at + 1]}
        editHref={site.source}
      >
        <div className="grid gap-12">
          {page.sections.map((s) => (
            <section key={s.id} aria-labelledby={s.id}>
              <h2 id={s.id} className="scroll-mt-28 font-semibold text-2xl">
                {s.title}
              </h2>
              <p className="mt-3 max-w-[65ch]">{s.text}</p>
              {s.code && <CodeBlock className="mt-5" filename={s.code.title} code={s.code.source} />}
            </section>
          ))}
        </div>
      </DocsLayout>
      <CommandDialog
        open={searching}
        onOpenChange={setSearching}
        title="Search the docs"
        placeholder="Search the docs"
        groups={pages.map((p) => ({
          label: p.title,
          items: p.sections.map((s) => ({
            value: `${p.href}#${s.id}`,
            label: s.title,
            keywords: [p.title, s.text],
            onSelect: () => navigate(`${p.href}#${s.id}`),
          })),
        }))}
      />
    </>
  )
}
