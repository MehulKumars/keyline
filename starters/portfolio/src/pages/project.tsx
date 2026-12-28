import { CaseSection } from '@/components/blocks/case-section'
import { ProjectHero } from '@/components/blocks/project-hero'
import { Button } from '@/components/ui/button'
import { Link } from '@/components/ui/link'
import { type Project, projects } from '../content'
import { Art } from '../site/art'
import { Frame } from '../site/frame'

export function ProjectPage({ project }: { project: Project }) {
  const next = projects[(projects.indexOf(project) + 1) % projects.length]
  return (
    <Frame title={project.name}>
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-24 sm:px-6 lg:pt-16">
        <ProjectHero
          title={project.name}
          summary={project.summary}
          facts={project.facts}
          media={<Art of={project.picture} />}
          actions={
            project.link && (
              <Button nativeButton={false} render={<a href={project.link.href} />}>
                {project.link.label}
              </Button>
            )
          }
        />
        <div className="mt-24 grid gap-24">
          {project.decisions.map((d) => (
            <CaseSection
              key={d.title}
              title={d.title}
              problem={d.problem}
              decision={d.decision}
              result={d.result}
              media={
                d.picture && (
                  <div className="aspect-[16/10]">
                    <Art of={d.picture} />
                  </div>
                )
              }
            />
          ))}
        </div>
        {next && next !== project && (
          <p className="mt-24 border-t pt-6">
            <span className="block text-muted-foreground text-sm">Next project</span>
            <Link href={`/work/${next.slug}`} className="type-display text-3xl">
              {next.name}
            </Link>
          </p>
        )}
      </div>
    </Frame>
  )
}
