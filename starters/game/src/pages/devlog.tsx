import { ArticleList } from '@/components/blocks/article-list'
import { devlog, type Entry } from '../content'
import { Art } from '../site/art'
import { Frame } from '../site/frame'

const post = (e: Entry) => ({
  title: e.title,
  href: `/devlog/${e.slug}`,
  summary: e.summary,
  date: e.date,
  dateTime: e.dateTime,
})

export function Devlog() {
  const [latest, ...older] = devlog.entries
  // The newest entry stands large as soon as there is something to list below it.
  const large = latest?.art && older.length > 0 ? latest : undefined
  return (
    <Frame title={devlog.title}>
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-20 sm:px-8 lg:pt-20">
        <ArticleList
          title={devlog.title}
          titleAs="h1"
          description={devlog.intro}
          featured={large?.art && { ...post(large), media: <Art of={large.art} /> }}
          posts={(large ? older : devlog.entries).map(post)}
          className="max-w-none"
        />
      </div>
    </Frame>
  )
}
