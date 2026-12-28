import { ArticleHeader } from '@/components/blocks/article-header'
import { Link } from '@/components/ui/link'
import { Prose } from '@/components/ui/prose'
import { devlog, type Entry, site } from '../content'
import { Art } from '../site/art'
import { Frame } from '../site/frame'

export function EntryPage({ entry }: { entry: Entry }) {
  const older = devlog.entries[devlog.entries.indexOf(entry) + 1]
  return (
    <Frame title={entry.title}>
      <article className="mx-auto max-w-7xl px-4 pt-12 pb-20 sm:px-8 lg:pt-20">
        <ArticleHeader
          title={entry.title}
          summary={entry.summary}
          author={{ name: site.maker }}
          date={entry.date}
          dateTime={entry.dateTime}
          media={
            entry.art && (
              <div className="aspect-video lg:aspect-[21/9]">
                <Art of={entry.art} />
              </div>
            )
          }
        />
        <Prose className="mx-auto mt-14 lg:mt-20">
          {entry.body.map((block, i) =>
            'heading' in block ? (
              <h2 key={i}>{block.heading}</h2>
            ) : 'text' in block ? (
              <p key={i}>{block.text}</p>
            ) : (
              <figure key={i}>
                <div className="image-edge aspect-video overflow-hidden rounded-xl">
                  <Art of={block.art} />
                </div>
                <figcaption>{block.caption}</figcaption>
              </figure>
            ),
          )}
        </Prose>
        <p className="mt-20 border-t pt-6">
          <span className="block text-muted-foreground text-sm">
            {older ? 'Before this' : 'That was the first one'}
          </span>
          <Link href={older ? `/devlog/${older.slug}` : '/devlog'} className="type-display text-3xl">
            {older ? older.title : 'All entries'}
          </Link>
        </p>
      </article>
    </Frame>
  )
}
