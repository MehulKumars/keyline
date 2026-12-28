import { DownloadSimpleIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { DescriptionItem, DescriptionList } from '@/components/ui/description-list'
import { Link } from '@/components/ui/link'
import { press, site } from '../content'
import { Art } from '../site/art'
import { Frame } from '../site/frame'

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-x-14 gap-y-5 border-t py-12 lg:grid-cols-[14rem_minmax(0,1fr)] lg:py-16">
      <h2 className="font-semibold text-xl">{title}</h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

/** In the order a writer in a hurry needs it. */
export function Press() {
  return (
    <Frame title={press.title}>
      <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-8">
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 pt-12 pb-12 lg:pt-20">
          <div>
            <h1 className="type-display text-5xl">{press.title}</h1>
            <p className="mt-3 max-w-[48ch] text-lg text-muted-foreground">{press.intro}</p>
          </div>
          {press.zip && (
            <Button size="lg" nativeButton={false} render={<a href={press.zip.href} download />}>
              <DownloadSimpleIcon weight="bold" />
              Download everything, {press.zip.size}
            </Button>
          )}
        </header>

        <Part title="Facts">
          <DescriptionList layout="grid" className="text-base">
            {press.facts.map((f) => (
              <DescriptionItem key={f.name} term={f.name} className="content-start">
                {f.value}
              </DescriptionItem>
            ))}
          </DescriptionList>
        </Part>

        <Part title="Texts">
          <div className="grid max-w-3xl gap-8">
            {press.texts.map((t) => (
              <div key={t.name} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6">
                <p className="text-muted-foreground text-sm">{t.name}</p>
                <CopyButton value={t.text} label={`Copy: ${t.name.toLowerCase()}`} className="row-span-2" />
                <p className="mt-1 max-w-[62ch]">{t.text}</p>
              </div>
            ))}
          </div>
        </Part>

        <Part title="Pictures">
          <ul className="grid gap-x-5 gap-y-8 sm:grid-cols-2">
            {press.pictures.map((p) => (
              <li key={p.name} className={p.wide ? 'sm:col-span-2' : undefined}>
                <div className="image-edge aspect-video overflow-hidden rounded-xl">
                  <Art of={p.art} />
                </div>
                <div className="mt-2.5 flex min-h-control-sm items-center justify-between gap-4 text-sm">
                  <p>
                    <span className="font-medium">{p.name}</span>
                    <span className="ml-3 text-muted-foreground">{p.art.size}</span>
                  </p>
                  {p.art.src && (
                    <Button
                      variant="outline"
                      size="sm"
                      nativeButton={false}
                      aria-label={`Download: ${p.name}`}
                      render={<a href={p.art.src} download />}
                    >
                      <DownloadSimpleIcon weight="bold" /> Download
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
            {press.marks.map((m) => (
              <li key={m.href}>
                <Link href={m.href} download>
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </Part>

        <Part title="What you may do">
          <ul className="grid max-w-[60ch] gap-3">
            {press.rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Part>

        <Part title="People">
          <ul className="divide-y border-y">
            {press.people.map((p) => (
              <li key={p.name} className="grid gap-x-8 py-3 sm:grid-cols-[14rem_minmax(0,1fr)]">
                <span className="font-medium">{p.name}</span>
                <span className="text-muted-foreground">{p.did}</span>
              </li>
            ))}
          </ul>
        </Part>

        <Part title={press.contact.title}>
          <p className="flex flex-wrap items-center gap-x-2">
            <Link href={`mailto:${site.email}`} className="wrap-anywhere type-display text-3xl">
              {site.email}
            </Link>
            <CopyButton value={site.email} label="Copy the address" size="icon" />
          </p>
          <p className="mt-3 text-muted-foreground">{press.contact.note}</p>
        </Part>
      </div>
    </Frame>
  )
}
