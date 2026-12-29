'use client'

import { type ComponentProps, type ReactNode, useId, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { CopyButton } from '@/components/ui/copy-button'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs'
import { cn } from '@/lib/cn'

export interface ApiParameter {
  name: string
  type: string
  /** Where it goes. Parameters are grouped by this, in this order. */
  in: 'path' | 'query' | 'header' | 'body'
  required?: boolean
  description: ReactNode
  /** What is used when it is left out. */
  default?: string
  /** The only values allowed. */
  options?: string[]
}

export interface ApiResponse {
  status: number
  /** What it means here, in a few words. */
  title: string
  /** The body, as it comes back. */
  body?: string
}

export interface ApiReferenceProps extends Omit<ComponentProps<'section'>, 'children' | 'title'> {
  /** What it does, as an action: "Book a berth". */
  title: string
  description?: ReactNode
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  /** With names in braces: `/v1/harbours/{harbour}/bookings`. */
  path: string
  /** Put before the path when it is copied. */
  baseUrl?: string
  parameters?: ApiParameter[]
  /** The same request in several languages, by tab name. */
  requests: Record<string, string>
  responses: ApiResponse[]
  /** The level of the title on your page. */
  headingLevel?: 2 | 3
}

const places = { path: 'In the path', query: 'In the query', header: 'Headers', body: 'In the body' }
const order = ['path', 'query', 'header', 'body'] as const
const methodTone = {
  GET: 'info',
  POST: 'success',
  PUT: 'warning',
  PATCH: 'warning',
  DELETE: 'destructive',
} as const
const statusTone = (status: number) =>
  status < 300 ? 'text-success-text' : status < 400 ? 'text-info-text' : 'text-destructive-text'

const code = 'max-h-96 overflow-auto px-4 py-3 font-mono text-xs leading-5 -outline-offset-2'

/** A box of code whose tabs sit in its top line, with one copy button for the tab that is open. */
function Sample({
  label,
  tabs,
}: {
  label: string
  tabs: { id: string; tab: ReactNode; text: string; empty?: string }[]
}) {
  const [open, setOpen] = useState(tabs[0]?.id ?? '')
  const now = tabs.find((each) => each.id === open) ?? tabs[0]
  if (!now) return null
  return (
    <div className="min-w-0 overflow-hidden rounded-lg border border-border bg-sunken">
      <Tabs value={now.id} onValueChange={(next) => setOpen(String(next))} className="grid-cols-1 gap-0">
        <div className="flex items-center border-border border-b pr-1.5">
          <TabsList aria-label={label} className="min-w-0 flex-1 pl-1 shadow-none">
            {tabs.map((each) => (
              <TabsTab key={each.id} value={each.id}>
                {each.tab}
              </TabsTab>
            ))}
          </TabsList>
          {now.text && <CopyButton value={now.text} label={`Copy: ${label.toLowerCase()}`} />}
        </div>
        {tabs.map((each) => (
          <TabsPanel key={each.id} value={each.id}>
            {each.empty && <p className="px-4 pt-3 text-muted-foreground text-sm">{each.empty}</p>}
            {each.text && (
              // biome-ignore lint/a11y/noNoninteractiveTabindex: a box that scrolls must be reachable by keyboard
              <pre tabIndex={0} className={code}>
                {each.text}
              </pre>
            )}
            {each.empty && !each.text && <div className="h-3" />}
          </TabsPanel>
        ))}
      </Tabs>
    </div>
  )
}

/** One endpoint: what it does and takes on the left, the request and its answers on the right. */
export function ApiReference({
  title,
  description,
  method,
  path,
  baseUrl = '',
  parameters = [],
  requests,
  responses,
  headingLevel = 2,
  className,
  ...props
}: ApiReferenceProps) {
  const id = useId()
  const Title = headingLevel === 2 ? 'h2' : 'h3'
  const Part = headingLevel === 2 ? 'h3' : 'h4'
  return (
    <section
      data-slot="api-reference"
      aria-labelledby={id}
      className={cn('@container w-full min-w-0', className)}
      {...props}
    >
      <div className="mx-auto grid max-w-[var(--page-width,72rem)] px-4 py-10 sm:px-6 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-12 gap-y-8">
        <div className="min-w-0">
          <Title id={id} className="type-display text-2xl">
            {title}
          </Title>
          {description && <div className="mt-2 max-w-[60ch] text-muted-foreground">{description}</div>}

          <div className="mt-5 flex min-w-0 items-center gap-2.5 rounded-lg border border-border bg-sunken py-1 pr-1.5 pl-2">
            <Badge variant={methodTone[method]} className="font-mono">
              {method}
            </Badge>
            <code className="no-scrollbar min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-sm">
              {path.split(/(\{[^}]+\})/).map((part, i) => (
                <span key={i} className={cn(part.startsWith('{') && 'text-brand-text')}>
                  {part}
                </span>
              ))}
            </code>
            <CopyButton value={baseUrl + path} label="Copy the address" />
          </div>

          {parameters.length === 0 && (
            <p className="mt-6 text-muted-foreground text-sm">This request takes no parameters.</p>
          )}
          {order.map((place) => {
            const group = parameters.filter((each) => each.in === place)
            if (group.length === 0) return null
            return (
              <div key={place} className="mt-8">
                <Part className="font-semibold">{places[place]}</Part>
                <dl className="mt-1 text-sm">
                  {group.map((each) => (
                    <div key={each.name} className="border-border border-b py-3.5 first:pt-2 last:border-b-0">
                      <dt className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                        <code className="wrap-anywhere font-medium font-mono">{each.name}</code>
                        <span className="text-muted-foreground">{each.type}</span>
                        {each.required ? (
                          <span className="font-medium">required</span>
                        ) : (
                          each.default !== undefined && (
                            <span className="text-muted-foreground">
                              <code className="font-mono">{each.default}</code> if left out
                            </span>
                          )
                        )}
                      </dt>
                      <dd className="mt-1 max-w-[60ch] text-muted-foreground">
                        {each.description}
                        {each.options && (
                          <span className="mt-2 flex flex-wrap items-center gap-1.5">
                            One of
                            {each.options.map((option) => (
                              <code
                                key={option}
                                className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-foreground text-xs"
                              >
                                {option}
                              </code>
                            ))}
                          </span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )
          })}
        </div>

        <div className="grid min-w-0 @4xl:sticky @4xl:top-6 content-start gap-6 self-start">
          <div className="min-w-0">
            <Part className="mb-2 font-semibold">Request</Part>
            <Sample
              label="Request"
              tabs={Object.entries(requests).map(([name, text]) => ({ id: name, tab: name, text }))}
            />
          </div>
          <div className="min-w-0">
            <Part className="mb-2 font-semibold">Response</Part>
            <Sample
              label="Response"
              tabs={responses.map((each) => ({
                id: String(each.status),
                tab: <span className={cn('tabular-nums', statusTone(each.status))}>{each.status}</span>,
                text: each.body ?? '',
                empty: each.body ? each.title : `${each.title}. The body is empty.`,
              }))}
            />
          </div>
        </div>
      </div>
    </section>
  )
}
