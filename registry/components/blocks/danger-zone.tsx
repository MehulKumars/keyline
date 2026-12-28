'use client'

import { type ReactNode, useId, useState } from 'react'
import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/cn'

export interface DangerAction {
  id: string
  title: string
  /** What happens, and whether it can be undone. */
  description: ReactNode
  /** The verb and the thing: "Delete workshop". The dialog repeats it. */
  label: string
  /** What is lost, one line each. */
  consequences?: string[]
  /** The person types this first. Only for things nobody can bring back. */
  typeToConfirm?: string
  /** Return a sentence to show it as a problem. */
  onConfirm: () => Promise<string | undefined>
  /** Why it cannot be done now, such as an unpaid invoice. Replaces the button. */
  blocked?: ReactNode
}

function Confirm({ action }: { action: DangerAction }) {
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState<string>()
  const id = useId()
  /** A pause can be taken back. Red is only for what cannot. */
  const final = Boolean(action.typeToConfirm || action.consequences)
  const ready = !action.typeToConfirm || typed.trim() === action.typeToConfirm
  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (busy) return
        setOpen(next)
        setTyped('')
        setProblem(undefined)
      }}
    >
      <AlertDialogTrigger
        render={
          <Button
            variant="outline"
            className={cn('@lg:min-w-36', final && 'text-destructive-text hover:bg-destructive-soft')}
          />
        }
      >
        {action.label}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{action.label}?</AlertDialogTitle>
          <AlertDialogDescription>{action.description}</AlertDialogDescription>
        </AlertDialogHeader>
        {action.consequences && (
          <ul className="grid list-disc gap-1.5 pl-5 text-sm marker:text-destructive-text">
            {action.consequences.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        )}
        <form
          className="contents"
          onSubmit={async (event) => {
            event.preventDefault()
            if (!ready || busy) return
            setBusy(true)
            try {
              const answer = await action.onConfirm()
              setProblem(answer)
              if (!answer) setOpen(false)
            } catch {
              setProblem('The server did not answer. Check the connection and try again.')
            } finally {
              setBusy(false)
            }
          }}
        >
          {action.typeToConfirm && (
            <div className="grid gap-1.5 text-sm">
              <label htmlFor={id}>
                Type <span className="select-all font-semibold">{action.typeToConfirm}</span> to go on
              </label>
              <Input id={id} value={typed} onValueChange={setTyped} autoComplete="off" spellCheck={false} />
            </div>
          )}
          {problem && (
            <p role="alert" className="text-destructive-text text-sm">
              {problem}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogClose render={<Button variant="secondary" disabled={busy} />}>
              {final ? 'Keep it' : 'Cancel'}
            </AlertDialogClose>
            <Button
              type="submit"
              variant={final ? 'destructive' : 'primary'}
              disabled={!ready}
              loading={busy}
            >
              {action.label}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/** The few things that cannot be taken back, together, last on the page and calm until opened. */
export function DangerZone({
  actions,
  title = 'Danger zone',
  className,
}: {
  /** Mildest first, the one that deletes everything last. */
  actions: DangerAction[]
  title?: string
  className?: string
}) {
  return (
    <section data-slot="danger-zone" aria-label={title} className={cn('@container w-full', className)}>
      <h2 className="pb-3 font-semibold text-base">{title}</h2>
      <ul className="divide-y divide-border rounded-lg border border-destructive-line">
        {actions.map((action) => (
          <li
            key={action.id}
            className="grid items-center gap-x-8 gap-y-3 p-4 text-sm @lg:grid-cols-[minmax(0,1fr)_auto]"
          >
            <div className="grid gap-0.5">
              <h3 className="font-medium">{action.title}</h3>
              <p className="max-w-[60ch] text-muted-foreground">{action.description}</p>
            </div>
            {action.blocked ? (
              <p className="max-w-52 text-muted-foreground text-xs @lg:text-right">{action.blocked}</p>
            ) : (
              <div className="justify-self-start">
                <Confirm action={action} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
