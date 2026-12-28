import { ExperienceList } from '@/components/blocks/experience-list'
import { Button } from '@/components/ui/button'
import { Link } from '@/components/ui/link'
import { projects, resume, site } from '../content'
import { Frame } from '../site/frame'

export function Resume() {
  return (
    <Frame title="Résumé">
      <style href="resume-page" precedence="default">
        {'@page{size:A4;margin:14mm 15mm}@media print{html{font-size:14px}}'}
      </style>
      <article className="mx-auto max-w-[52rem] px-4 pt-10 pb-24 sm:px-6 lg:pt-16 print:p-0">
        <header className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <h1 className="type-display text-5xl">{site.name}</h1>
            <p className="mt-2 text-lg text-muted-foreground">{resume.does}</p>
            <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              <Link href={`mailto:${site.email}`}>{site.email}</Link>
              <span>{resume.place}</span>
            </p>
          </div>
          <Button variant="outline" className="print:hidden" onClick={() => window.print()}>
            Print or save as PDF
          </Button>
        </header>
        <p className="mt-8 max-w-[64ch]">{resume.summary}</p>
        <div className="mt-14 grid gap-14 print:mt-6 print:gap-6">
          <ExperienceList title="Work" items={resume.work} className="[&>h2]:text-2xl" />
          <section>
            <h2 className="type-display text-2xl">Projects</h2>
            <ul className="mt-5 grid gap-3">
              {projects.map((p) => (
                <li key={p.slug}>
                  <Link href={`/work/${p.slug}`} className="font-medium">
                    {p.name}
                  </Link>
                  <span className="block text-muted-foreground">{p.line}</span>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="type-display text-2xl">Tools and languages</h2>
            <dl className="mt-5 divide-y border-y">
              {resume.skills.map((s) => (
                <div key={s.name} className="grid gap-x-8 py-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
                  <dt className="font-medium">{s.name}</dt>
                  <dd className="text-muted-foreground">{s.items}</dd>
                </div>
              ))}
            </dl>
          </section>
          <ExperienceList title="Study" items={resume.study} className="[&>h2]:text-2xl" />
        </div>
      </article>
    </Frame>
  )
}
