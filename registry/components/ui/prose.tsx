import type { ComponentProps } from 'react'
import { cn } from '@/lib/cn'

/*
 * `--line` is one line of body text, rounded to whole pixels. Every height and gap below is a multiple of a
 * quarter of it, so text beside text stays in step in every theme. Only code uses eighths.
 *
 * Rules reach direct children, and inline tags inside known text tags. Parts placed in the text
 * (CodeBlock, Table, Alert) keep their own look and only get the space around them.
 */
const RHYTHM = [
  'text-(length:--read) leading-(--line) [--line:round(calc(var(--read)*1.62),0.125rem)] [--q:calc(var(--line)/4)]',
  '[&>*+*]:mt-(--line) [&>:first-child]:mt-0',
  '[&>:is(h2,h3,h4)+:not(hr)]:mt-[calc(var(--q)*2)]',
  '[&>:is(figure,pre,table,hr)]:my-[calc(var(--q)*6)] [&>[data-slot]]:my-[calc(var(--q)*6)]',
  'wrap-break-word [&>:is(h1,h2,h3,h4)]:scroll-mt-20',
]

const HEADINGS = [
  '[&>h2]:mt-[calc(var(--q)*9)] [&>h2]:type-display [&>h2]:text-(length:--h2) [&>h2]:leading-[round(up,1.14em,var(--q))]',
  '[&>h3]:mt-[calc(var(--q)*7)] [&>h3]:font-semibold [&>h3]:text-(length:--h3) [&>h3]:leading-[round(up,1.2em,var(--q))]',
  '[&>h4]:mt-[calc(var(--q)*6)] [&>h4]:font-semibold',
  // A heading that links to itself, as Markdown tools make them.
  '[&>:is(h2,h3,h4)>a:not([data-slot])]:text-inherit [&>:is(h2,h3,h4)>a:not([data-slot])]:decoration-transparent [&>:is(h2,h3,h4)>a:hover]:decoration-brand-line',
]

const LISTS = [
  '[&>:is(ul,ol)>li+li]:mt-(--q) [&_li_li+li]:mt-(--q)',
  '[&>ul]:list-disc [&>ol]:list-decimal [&>:is(ul,ol)]:pl-[1.5em] [&_li>ul]:list-disc [&_li>ol]:list-[lower-alpha] [&_li>:is(ul,ol)]:mt-(--q) [&_li>:is(ul,ol)]:pl-[1.4em]',
  '[&>:is(ul,ol)>li]:pl-[0.25em] [&_li]:marker:text-muted-foreground [&_li]:marker:[font-variant-numeric:normal] [&_li>p+p]:mt-[calc(var(--q)*2)]',
  '[&>.contains-task-list]:list-none [&>.contains-task-list]:pl-0 [&_.task-list-item>input]:mr-[0.6em] [&_.task-list-item>input]:accent-(--brand)',
  '[&>dl>dt]:font-semibold [&>dl>dd+dt]:mt-[calc(var(--q)*2)] [&>dl>dd]:text-muted-foreground',
]

const INLINE = [
  '[&_:is(p,li,td,th,dd,figcaption,blockquote,strong,em)>a:not([data-slot])]:text-brand-text [&_:is(p,li,td,th,dd,figcaption,strong,em)>a:not([data-slot])]:underline [&_a:not([data-slot])]:decoration-brand-line [&_a:not([data-slot])]:underline-offset-[0.2em] [&_:is(p,li,td,dd)>a:not([data-slot]):hover]:decoration-current',
  '[&_strong]:font-semibold',
  '[&_:is(p,li,td,th,dt,dd,h2,h3,h4,figcaption,a,strong)>code]:rounded-xs [&_:is(p,li,td,th,dt,dd,h2,h3,h4,figcaption,a,strong)>code]:bg-muted [&_:is(p,li,td,th,dt,dd,h2,h3,h4,figcaption,a,strong)>code]:px-[0.3em] [&_:is(p,li,td,th,dt,dd,h2,h3,h4,figcaption,a,strong)>code]:py-[0.12em] [&_:is(p,li,td,th,dt,dd,h2,h3,h4,figcaption,a,strong)>code]:font-mono [&_:is(p,li,td,th,dt,dd,h2,h3,h4,figcaption,a,strong)>code]:text-[0.9em]',
  '[&_:is(p,li,td)>kbd:not([data-slot])]:rounded-xs [&_:is(p,li,td)>kbd:not([data-slot])]:border [&_:is(p,li,td)>kbd:not([data-slot])]:border-b-2 [&_:is(p,li,td)>kbd:not([data-slot])]:bg-muted [&_:is(p,li,td)>kbd:not([data-slot])]:px-[0.4em] [&_:is(p,li,td)>kbd:not([data-slot])]:font-mono [&_:is(p,li,td)>kbd:not([data-slot])]:text-[0.8em]',
  '[&_mark]:rounded-xs [&_mark]:bg-selection [&_mark]:px-[0.15em] [&_mark]:text-foreground',
]

const BLOCKS = [
  // Quoting a source: held by a line, at body size. A quote in a <figure> is a pull quote and gets the headline face.
  '[&>blockquote]:border-brand-line [&>blockquote]:border-l-2 [&>blockquote]:pl-[1.1em] [&>blockquote>*+*]:mt-[calc(var(--q)*2)]',
  '[&>figure>blockquote]:type-display [&>figure>blockquote]:text-balance [&>figure>blockquote]:text-brand-text [&>figure>blockquote]:text-(length:--h2) [&>figure>blockquote]:leading-[round(up,1.2em,var(--q))]',
  '[&>pre]:overflow-x-auto [&>pre]:rounded-lg [&>pre]:border [&>pre]:border-border [&>pre]:bg-sunken [&>pre]:px-4 [&>pre]:py-[calc(var(--q)*2)] [&>pre]:font-mono [&>pre]:text-sm [&>pre]:leading-[round(up,1.5em,calc(var(--line)/8))]',
  '[&>figure>:is(img,video,picture)]:w-full [&>figure>:is(img,video)]:rounded-lg [&>figure>:is(img,video)]:image-edge [&>p>img]:rounded-lg',
  '[&>figure:not([data-slot])>figcaption]:mt-[calc(var(--q)*2)] [&>figure:not([data-slot])>figcaption]:text-muted-foreground [&>figure:not([data-slot])>figcaption]:text-sm [&>figure:not([data-slot])>figcaption]:leading-[calc(var(--q)*3)]',
  '[&>hr]:border-border',
  '[&>details]:border-y [&>details]:py-[calc(var(--q)*2)] [&>details>summary]:font-medium [&>details>*+*]:mt-[calc(var(--q)*2)]',
]

/* Text in the first column starts on the same line as the paragraphs, so there is no outer padding. */
const TABLES = [
  '[&>table]:w-full [&>table]:text-sm [&>table]:leading-[calc(var(--q)*3)] max-sm:[&>table]:block max-sm:[&>table]:overflow-x-auto',
  '[&>table_:is(th,td)]:border-b [&>table_:is(th,td)]:py-(--q) [&>table_:is(th,td)]:pr-5 [&>table_:is(th,td):last-child]:pr-0 [&>table_:is(th,td)]:text-left [&>table_:is(th,td)]:align-baseline',
  '[&>table>thead_th]:border-border-strong [&>table>thead_th]:font-medium [&>table>thead_th]:text-muted-foreground [&>table>tbody_th]:font-medium',
  '[&>table_:is([align=right],[data-numeric])]:text-right [&>table_:is([align=right],[data-numeric])]:tabular-nums [&>table_[align=center]]:text-center',
]

/* The markup GitHub-flavoured Markdown makes for footnotes. */
const FOOTNOTES = [
  '[&_sup]:text-[0.72em] [&_sup]:leading-none [&_[data-footnote-ref]]:px-[0.15em] [&_[data-footnote-ref]]:font-medium [&_[data-footnote-ref]]:no-underline [&_[data-footnote-ref]:hover]:underline',
  '[&>[data-footnotes]]:mt-[calc(var(--q)*10)] [&>[data-footnotes]]:border-t [&>[data-footnotes]]:pt-(--line) [&>[data-footnotes]]:text-muted-foreground [&>[data-footnotes]]:text-sm [&>[data-footnotes]]:leading-[calc(var(--q)*3)]',
  '[&>[data-footnotes]>ol]:list-decimal [&>[data-footnotes]>ol]:pl-[1.5em] [&_[data-footnotes]_li:target]:text-foreground',
]

const SIZE = {
  /** Inside an app: a comment, a description, a side panel. Headings hardly larger than the text, and less air. */
  sm: '[--h2:var(--text-base)] [--h3:var(--text-sm)] [--read:var(--text-sm)] [&>*+*]:mt-[calc(var(--q)*2.5)] [&>h2]:mt-[calc(var(--q)*5)] [&>h2]:font-semibold [&>h2]:tracking-normal [&>h3]:mt-[calc(var(--q)*4)] [&>:is(h2,h3,h4)+:not(hr)]:mt-(--q) [&>:is(figure,pre,table,hr)]:my-[calc(var(--q)*3)]',
  /** Docs, help and lessons: read in short pieces, next to other things. */
  base: '[--h2:var(--text-2xl)] [--h3:var(--text-lg)] [--read:var(--text-base)]',
  /** Articles: one column, read from top to bottom. */
  lg: '[--h2:var(--text-3xl)] [--h3:var(--text-xl)] [--read:var(--text-lg)]',
}

export interface ProseProps extends ComponentProps<'div'> {
  size?: keyof typeof SIZE
  /**
   * `display` sets the running text in the headline face. Only for themes whose headline face is
   * made for reading, such as Folio.
   */
  face?: 'sans' | 'display'
}

/** Styles plain tags: what comes out of Markdown, MDX or a rich text field. */
export function Prose({ size = 'base', face = 'sans', className, ...props }: ProseProps) {
  return (
    <div
      data-slot="prose"
      className={cn(
        'min-w-0 max-w-[65ch]',
        RHYTHM,
        HEADINGS,
        LISTS,
        INLINE,
        BLOCKS,
        TABLES,
        FOOTNOTES,
        // After the headings, because the small size sets them closer.
        SIZE[size],
        face === 'display' &&
          'font-display [&>:is(h3,h4,pre,table,[data-slot],[data-footnotes])]:font-sans [&>figure:not([data-slot])>figcaption]:font-sans [&>pre]:font-mono',
        className,
      )}
      {...props}
    />
  )
}
