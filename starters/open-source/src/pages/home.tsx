import { CodeBlock } from '@/components/ui/code-block'
import { CopyButton } from '@/components/ui/copy-button'
import { Link } from '@/components/ui/link'
import { changelog, docs, home } from '../content'
import { Frame } from '../site/frame'

export function Home() {
  const [latest] = changelog.entries
  return (
    <Frame closing={home.closing}>
      <section className="mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 lg:pt-24">
        <h1 className="type-display max-w-[16ch] text-6xl">{home.headline}</h1>
        <p className="mt-6 max-w-[54ch] text-lg text-muted-foreground">{home.line}</p>
        <div className="mt-8 flex w-fit max-w-full items-center gap-2 rounded-lg bg-foreground py-1.5 pr-1.5 pl-4 text-background">
          <code className="min-w-0 overflow-x-auto whitespace-nowrap font-mono text-sm">{home.install}</code>
          <CopyButton
            value={home.install}
            label="Copy the install command"
            className="text-background hover:bg-background/15"
          />
        </div>
      </section>

      <section aria-label="Before and after" className="bg-brand">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-14">
          <CodeBlock
            filename={home.before.title}
            code={home.before.code}
            defaultWrap
            className="[&_code]:grid-cols-1"
          />
          <CodeBlock
            filename={home.after.title}
            code={home.after.code}
            defaultWrap
            className="[&_code]:grid-cols-1"
          />
        </div>
      </section>

      <div className="mx-auto grid max-w-6xl gap-24 px-4 py-20 sm:px-6 lg:py-28">
        <section className="grid gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <h2 className="type-display text-3xl">{home.detailsTitle}</h2>
          <dl className="divide-y border-y">
            {home.details.map((d) => (
              <div key={d.term} className="grid gap-x-8 gap-y-1 py-4 sm:grid-cols-[14rem_minmax(0,1fr)]">
                <dt className="font-semibold">{d.term}</dt>
                <dd className="max-w-[56ch] text-muted-foreground">{d.text}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="grid gap-x-14 gap-y-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <h2 className="type-display text-3xl">Read on</h2>
          <ul className="grid gap-5">
            {docs
              .flatMap((group) => group.pages)
              .map((page) => (
                <li key={page.href}>
                  <Link href={page.href} className="font-semibold text-lg">
                    {page.title}
                  </Link>
                  <p className="text-muted-foreground">{page.description}</p>
                </li>
              ))}
            {latest && (
              <li>
                <Link href="/changelog" className="font-semibold text-lg">
                  {`What is new in ${latest.version}`}
                </Link>
                <p className="text-muted-foreground">{latest.text}</p>
              </li>
            )}
          </ul>
        </section>
      </div>
    </Frame>
  )
}
