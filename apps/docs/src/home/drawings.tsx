import type { ComponentType, ReactNode } from 'react'
import { Link } from 'react-router'
import { Contours } from '@/components/backgrounds/contours'
import { CropMarks } from '@/components/backgrounds/crop-marks'
import { Dimensions } from '@/components/backgrounds/dimensions'
import { Guilloche } from '@/components/backgrounds/guilloche'
import { Halftone } from '@/components/backgrounds/halftone'
import { Hatching } from '@/components/backgrounds/hatching'
import { Keylines } from '@/components/backgrounds/keylines'
import { Relief } from '@/components/backgrounds/relief'
import { type Pattern, PatternTiles } from '@/components/illustrations/pattern-tiles'
import { cn } from '@/lib/cn'
import { type PartLine, partByName } from '../lib/catalog'
import { chapterById } from '../lib/chapters'
import { KeylineMark } from '../mark'
import { ChapterSection } from './chapter'

type Module = Record<string, ComponentType<{ className?: string }>>
const drawn = import.meta.glob<Module>('../../../../registry/components/illustrations/*.tsx', { eager: true })
const Art = new Map(
  Object.entries(drawn).map(([path, mod]) => [
    path.split('/').pop()?.replace('.tsx', '') as string,
    Object.values(mod)[0] as ComponentType<{ className?: string }>,
  ]),
)

const PATTERNS: Pattern[] = ['shingles', 'parquet', 'basket', 'quarters', 'knit', 'paving']

function Ground({ name, children, className }: { name: string; children: ReactNode; className?: string }) {
  return (
    <li className="group/tile grid min-w-0 grid-rows-[1fr_auto] bg-background">
      <div className={cn('relative isolate aspect-4/3 overflow-clip', className)}>{children}</div>
      <Link
        to={`/parts/${name}`}
        className="border-t px-4 py-3 text-muted-foreground text-sm underline-offset-4 hover:text-foreground hover:underline sm:px-6"
      >
        {partByName.get(name)?.title}
      </Link>
    </li>
  )
}

function Drawing({ part }: { part: PartLine }) {
  const Picture = Art.get(part.name)
  if (!Picture) return null
  return (
    <li className="min-w-0">
      <Link
        to={`/parts/${part.name}`}
        className="group grid h-full grid-rows-[1fr_auto] gap-3 rounded-lg outline-offset-4"
      >
        <span className="grid place-items-center">
          <Picture />
        </span>
        <span className="text-center text-muted-foreground text-sm group-hover:text-foreground group-hover:underline">
          {part.title}
        </span>
      </Link>
    </li>
  )
}

export default function Drawings() {
  const { groups } = chapterById('drawings')
  const scenes = groups.find((g) => g.name === 'Scenes')?.parts ?? []
  const spots = groups
    .filter((g) => ['Empty', 'System', 'Good moments'].includes(g.name))
    .flatMap((g) => g.parts)
  return (
    <ChapterSection id="drawings">
      <ul className="grid grid-cols-2 gap-px border-y bg-border lg:grid-cols-4">
        <Ground name="halftone" className="bg-brand">
          <Halftone seed={13} dot={15} className="text-brand-foreground" />
        </Ground>
        <Ground name="guilloche" className="bg-brand-soft">
          <Guilloche seed={11} at="center" tone="brand" />
        </Ground>
        <Ground name="contours">
          <Contours seed={21} density={14} />
        </Ground>
        <Ground name="relief">
          <Relief at={[50, 50]} density={2.2} rings={8} depth={0.8} />
        </Ground>
        <Ground name="keylines" className="grid place-items-center">
          <Keylines density={3} className="size-full">
            <span className="grid size-20 place-items-center rounded-xl bg-brand text-brand-foreground [&_svg]:size-10">
              <KeylineMark />
            </span>
          </Keylines>
        </Ground>
        <Ground name="dimensions" className="grid grid-cols-[minmax(0,1fr)] place-items-center p-4 sm:p-6">
          <Dimensions className="w-full max-w-60">
            <div className="h-24 border-2 border-foreground bg-card sm:h-32" />
          </Dimensions>
        </Ground>
        <Ground name="hatching" className="grid grid-cols-3">
          {(['brick', 'wool', 'concrete'] as const).map((material) => (
            <span key={material} className="relative isolate border-r last:border-r-0">
              <Hatching material={material} tone="ink" seed={4} />
            </span>
          ))}
        </Ground>
        <Ground name="crop-marks" className="grid place-items-center">
          <span className="relative isolate block h-[82%] w-3/5 p-7">
            <CropMarks tone="ink" />
            <span className="block size-full bg-brand-soft" />
          </span>
        </Ground>
      </ul>
      <ul className="grid grid-cols-4 gap-x-3 gap-y-8 px-4 pt-14 max-sm:[&_span]:text-xs sm:gap-x-6 sm:gap-y-10 sm:px-6 xl:grid-cols-8">
        {spots.map((p) => (
          <Drawing key={p.name} part={p} />
        ))}
      </ul>
      <ul className="grid gap-x-10 gap-y-10 px-4 pt-14 pb-10 sm:grid-cols-2 sm:px-6 xl:grid-cols-4">
        {scenes.map((p) => (
          <Drawing key={p.name} part={p} />
        ))}
      </ul>
      <Link to="/parts/pattern-tiles" className="group mt-10 block border-t">
        <span className="grid h-40 grid-cols-3 sm:grid-cols-6">
          {PATTERNS.map((pattern, i) => (
            <span key={pattern} className={cn('relative isolate overflow-clip', i > 2 && 'max-sm:hidden')}>
              <PatternTiles pattern={pattern} />
            </span>
          ))}
        </span>
        <span className="block border-y px-4 py-3 text-muted-foreground text-sm underline-offset-4 group-hover:text-foreground group-hover:underline sm:px-6">
          Pattern tiles
        </span>
      </Link>
    </ChapterSection>
  )
}
