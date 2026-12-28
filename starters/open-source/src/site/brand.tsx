import { Logo } from '@/components/ui/logo'
import { site } from '../content'
import source from '../mark.svg?raw'

// The same file makes the icons, so there is one place to change the mark.
const [, viewBox, inside = ''] = /viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>/.exec(source) ?? []
const shapes = inside.replace(/<title>.*?<\/title>/, '')

/** Your mark: src/mark.svg. It draws with currentColor and has a tight viewBox. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      className={className}
      // biome-ignore lint/security/noDangerouslySetInnerHtml: a file of this project, not something a visitor wrote
      dangerouslySetInnerHTML={{ __html: shapes }}
    />
  )
}

export function Brand() {
  return <Logo name={site.name} mark={<Mark />} />
}
