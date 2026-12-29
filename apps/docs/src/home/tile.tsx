import { ArrowClockwiseIcon } from '@phosphor-icons/react'
import { type ReactNode, useState } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/ui/copy-button'
import { cn } from '@/lib/cn'
import { addCommand, partByName } from '../lib/catalog'

export interface TileProps {
  /** The part it shows. The name in the corner leads to its page. */
  name: string
  children: ReactNode
  className?: string
  /** Around the part itself, when it should not stand in the middle. */
  bodyClassName?: string
  /** For things that happen once: a button that starts them again. */
  replay?: boolean
}

/** One part at work on the sheet, with its name, its command and nothing else. */
export function Tile({ name, children, className, bodyClassName, replay }: TileProps) {
  const [round, setRound] = useState(0)
  const title = partByName.get(name)?.title ?? name
  const quiet =
    'transition-opacity duration-quick pointer-fine:opacity-0 focus-visible:opacity-100 group-hover/tile:opacity-100'
  return (
    <li className={cn('group/tile flex min-w-0 flex-col bg-background px-4 pt-3 pb-7 sm:px-6', className)}>
      <div className="mb-3 flex h-8 shrink-0 items-center gap-1 text-muted-foreground text-sm">
        <Link
          to={`/parts/${name}`}
          className="hit-area mr-auto rounded-sm underline-offset-4 hover:text-foreground hover:underline"
        >
          {title}
        </Link>
        {replay && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Play ${title} again`}
            onClick={() => setRound(round + 1)}
          >
            <ArrowClockwiseIcon />
          </Button>
        )}
        <CopyButton
          value={addCommand(name)}
          label={`Copy the command for ${title}`}
          className={cn('-mr-2', quiet)}
        />
      </div>
      <div key={round} className={cn('grid flex-1 place-items-center *:min-w-0', bodyClassName)}>
        {children}
      </div>
    </li>
  )
}

/** Tiles that share their lines. Every row has to add up to twelve, or the last cell stays grey. */
export function Sheet({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ul
      className={cn('grid grid-cols-1 gap-px border-y bg-border md:grid-cols-6 xl:grid-cols-12', className)}
    >
      {children}
    </ul>
  )
}
