import { ChangelogEntry } from '@/components/blocks/changelog-entry'
import { changelog } from '../content'
import { Frame } from '../site/frame'

export function Changelog() {
  return (
    <Frame title={changelog.title}>
      <div className="mx-auto max-w-6xl px-4 pb-10 sm:px-6">
        <header className="py-14 md:py-20">
          <h1 className="type-display text-5xl">{changelog.title}</h1>
          <p className="mt-4 text-lg text-muted-foreground">{changelog.intro}</p>
        </header>
        {changelog.entries.map(({ text, ...entry }) => (
          <ChangelogEntry key={entry.version} {...entry} className="scroll-mt-20">
            <p>{text}</p>
          </ChangelogEntry>
        ))}
      </div>
    </Frame>
  )
}
