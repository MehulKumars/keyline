'use client'

import { TagIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { DocsLayout } from '@/components/blocks/docs-layout'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { CodeBlock } from '@/components/ui/code-block'
import { CommandDialog } from '@/components/ui/command'
import { Prose } from '@/components/ui/prose'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs'

/** Replace with your own product, pages and text. The text of this page is in Body. */
const content = {
  name: 'Larder',
  version: '1.6',
  repository: '#repository',
  nav: [
    {
      title: 'Begin',
      pages: [
        { title: 'What Larder is for', href: '#what' },
        { title: 'Install', href: '#install' },
        { title: 'Keep one answer', href: '#keep' },
      ],
    },
    {
      title: 'Use it well',
      pages: [
        { title: 'Choose a key', href: '#keys' },
        { title: 'How long to keep things', href: '#age' },
        { title: 'Throw things out', href: '#throw' },
        { title: 'Share between machines', href: '#share' },
      ],
    },
    {
      title: 'Look up',
      pages: [
        { title: 'keep()', href: '#ref-keep' },
        { title: 'drop()', href: '#ref-drop' },
        { title: 'Command line', href: '#cli' },
        { title: 'Errors', href: '#errors' },
      ],
    },
  ],
  current: '#keep',
  title: 'Keep one answer',
  description:
    'Wrap a slow function. The first call does the work, and the next ones read the answer from disk.',
  toc: [
    { id: 'wrap', label: 'Wrap the function' },
    { id: 'again', label: 'Call it again' },
    { id: 'options', label: 'Options' },
    { id: 'fail', label: 'When the function fails' },
  ],
}

function Body() {
  return (
    <Prose>
      <h2 id="wrap">Wrap the function</h2>
      <p>
        <code>keep</code> takes a name and a function, and gives back a function that behaves the same. Use a
        name you would recognise in a list, because that is where you will see it again.
      </p>
      <CodeBlock
        filename="weather.ts"
        highlight={[3]}
        code={`import { keep } from '@example/larder'

export const forecast = keep('forecast', async (town: string) => {
  const res = await fetch(\`https://weather.example/\${town}\`)
  return res.json()
})`}
      />
      <h2 id="again">Call it again</h2>
      <p>
        Nothing changes where you use it. The arguments become part of the key, so each town has its own
        answer.
      </p>
      <Tabs defaultValue="first" className="grid-cols-[minmax(0,1fr)]">
        <TabsList>
          <TabsTab value="first">First call</TabsTab>
          <TabsTab value="second">Second call</TabsTab>
        </TabsList>
        <TabsPanel value="first">
          <CodeBlock code={`$ node today.js\nforecast(bergen)  asked   812 ms\nRain, clearing later`} />
        </TabsPanel>
        <TabsPanel value="second">
          <CodeBlock code={`$ node today.js\nforecast(bergen)  kept      2 ms\nRain, clearing later`} />
        </TabsPanel>
      </Tabs>
      <h2 id="options">Options</h2>
      <p>Pass them as a third argument. All of them can be left out.</p>
      <table>
        <thead>
          <tr>
            <th>Option</th>
            <th>What it does</th>
            <th>If left out</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>
              <code>for</code>
            </td>
            <td>How long an answer is good, such as "1 hour"</td>
            <td>Until you drop it</td>
          </tr>
          <tr>
            <td>
              <code>key</code>
            </td>
            <td>Makes the key from the arguments yourself</td>
            <td>All arguments</td>
          </tr>
          <tr>
            <td>
              <code>stale</code>
            </td>
            <td>Gives the old answer at once and fetches a new one after</td>
            <td>
              <code>false</code>
            </td>
          </tr>
        </tbody>
      </table>
      <h2 id="fail">When the function fails</h2>
      <p>
        Errors are never kept. The next call tries again. If there is an old answer, you get that one with{' '}
        <code>answer.old</code> set to <code>true</code>.
      </p>
      <Alert variant="warning">
        <AlertTitle>Do not keep secrets</AlertTitle>
        <AlertDescription>
          Answers are plain files in <code className="font-mono">.larder/</code>. Leave out anything you would
          not put in a text file.
        </AlertDescription>
      </Alert>
    </Prose>
  )
}

/** One page of documentation, with search over all pages. */
export function DocsPage() {
  const [searching, setSearching] = useState(false)
  return (
    <>
      <DocsLayout
        brand={
          <a href="#home" className="truncate font-semibold text-lg">
            {content.name}
          </a>
        }
        nav={content.nav}
        current={content.current}
        title={content.title}
        description={content.description}
        toc={content.toc}
        onSearch={() => setSearching(true)}
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<a href="#versions" />}
              className="tabular-nums"
            >
              <TagIcon /> {content.version}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<a href={content.repository} />}
              className="max-sm:hidden"
            >
              Source code
            </Button>
          </>
        }
        previous={content.nav[0]?.pages[1]}
        next={content.nav[1]?.pages[0]}
        editHref="#edit"
      >
        <Body />
      </DocsLayout>
      <CommandDialog
        open={searching}
        onOpenChange={setSearching}
        title="Search the docs"
        placeholder="Search the docs"
        groups={content.nav.map((section) => ({
          label: section.title,
          items: section.pages.map((page) => ({
            value: page.href,
            label: page.title,
            onSelect: () => {
              location.hash = page.href
            },
          })),
        }))}
      />
    </>
  )
}
