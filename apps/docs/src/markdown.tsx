import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/cn'
import { Code } from './code'
import { repoUrl } from './lib/catalog'
import { guideFor } from './lib/guides'
import { SITE } from './lib/head'
import type { Block, Inline } from './lib/markdown'

const linkClass =
  'text-brand-text underline decoration-brand-line underline-offset-4 hover:decoration-current'

/** Links between files work here too: a guide opens as a page, any other file opens on GitHub. */
function Anchor({ href, children }: { href: string; children: ReactNode }) {
  // The guides are read on GitHub too, so links to this site are written in full there.
  // A file such as llms.txt, and Baton, stand beside this app and not in it.
  if (/\.\w+$|^\/baton/.test(href.startsWith(SITE) ? href.slice(SITE.length) : ''))
    return (
      <a href={import.meta.env.BASE_URL + href.slice(SITE.length + 1)} className={linkClass}>
        {children}
      </a>
    )
  if (href.startsWith(SITE))
    return (
      <Link to={href.slice(SITE.length)} className={linkClass}>
        {children}
      </Link>
    )
  if (/^(https?:|#|mailto:)/.test(href))
    return (
      <a href={href} className={linkClass}>
        {children}
      </a>
    )
  const [path = '', hash] = href.replace(/^(\.\.?\/)+/, '').split('#')
  const guide = guideFor(path)
  if (guide)
    return (
      <Link to={`/guides/${guide.slug}${hash ? `#${hash}` : ''}`} className={linkClass}>
        {children}
      </Link>
    )
  return (
    <a href={repoUrl(path)} className={linkClass}>
      {children}
    </a>
  )
}

export function Words({ parts }: { parts: Inline[] }) {
  return parts.map((p, i) => {
    if (p.kind === 'text') return p.text
    if (p.kind === 'code')
      return (
        <code key={i} className="wrap-break-word rounded-xs bg-muted px-1 py-0.5 font-mono text-[0.9em]">
          {p.text}
        </code>
      )
    if (p.kind === 'strong')
      return (
        <strong key={i} className="font-semibold text-foreground">
          <Words parts={p.parts} />
        </strong>
      )
    return (
      <Anchor key={i} href={p.href}>
        <Words parts={p.parts} />
      </Anchor>
    )
  })
}

const langOf = (lang: string) =>
  lang === 'css' || lang === 'json' ? lang : /^(tsx?|jsx?|ts)$/.test(lang) ? 'tsx' : 'text'

function Piece({ block }: { block: Block }) {
  switch (block.kind) {
    case 'heading': {
      const Tag = `h${block.level}` as 'h1' | 'h2' | 'h3'
      return (
        <Tag
          id={block.id}
          className={cn(
            'max-w-[24ch] scroll-mt-20',
            block.level === 1 && 'type-display text-4xl',
            block.level === 2 && 'type-display mt-10 max-w-[32ch] text-2xl',
            block.level > 2 && 'mt-4 max-w-[48ch] font-semibold text-lg',
          )}
        >
          <Words parts={block.parts} />
        </Tag>
      )
    }
    case 'text':
      return (
        <p className="max-w-[65ch]">
          <Words parts={block.parts} />
        </p>
      )
    case 'quote':
      return (
        <blockquote className="max-w-[60ch] rounded-lg bg-brand-soft px-5 py-4">
          <Words parts={block.parts} />
        </blockquote>
      )
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul'
      return (
        <Tag
          className={cn(
            'grid max-w-[65ch] gap-2.5 pl-5 marker:text-muted-foreground',
            block.ordered ? 'list-decimal marker:tabular-nums' : 'list-disc',
          )}
        >
          {block.items.map((item, i) => (
            <li key={i} className="pl-1">
              <Words parts={item.parts} />
              {item.code.map((c, j) => (
                <Code key={j} code={c.code} lang={langOf(c.lang)} className="mt-3 mb-2" />
              ))}
            </li>
          ))}
        </Tag>
      )
    }
    case 'table':
      return (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard
        <div tabIndex={0} className="overflow-x-auto">
          <table className="w-full min-w-xl text-left text-sm">
            <thead>
              <tr className="border-b border-b-border-strong">
                {block.head.map((h, i) => (
                  <th key={i} scope="col" className="py-2.5 pr-6 font-semibold">
                    <Words parts={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i} className="border-b">
                  {row.map((c, j) => (
                    <td key={j} className="py-2.5 pr-6 align-top">
                      <Words parts={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'code':
      return <Code code={block.code} lang={langOf(block.lang)} />
    case 'rule':
      return <hr />
  }
}

export function Markdown({ blocks }: { blocks: Block[] }) {
  return (
    <div className="grid min-w-0 gap-5 *:min-w-0">
      {blocks.map((b, i) => (
        <Piece key={i} block={b} />
      ))}
    </div>
  )
}
