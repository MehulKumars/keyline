import { PersonIntro } from '@/components/blocks/person-intro'
import { ProjectIndex } from '@/components/blocks/project-index'
import { intro, projects, site } from '../content'
import { Frame } from '../site/frame'

export function Home() {
  return (
    <Frame>
      <div className="mx-auto max-w-6xl px-4 pt-14 pb-24 sm:px-6 lg:pt-24">
        <PersonIntro
          name={site.name}
          does={intro.does}
          availability={intro.availability}
          email={site.email}
          links={intro.links}
          about={<p>{intro.about}</p>}
        />
        <ProjectIndex
          title="Work"
          className="mt-28 lg:mt-36"
          projects={projects.map((p) => ({
            name: p.name,
            href: `/work/${p.slug}`,
            line: p.line,
            note: p.year,
            media: <img src={p.picture} alt={p.alt} className="size-full object-cover" />,
          }))}
        />
      </div>
    </Frame>
  )
}
