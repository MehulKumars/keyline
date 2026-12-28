import { useState } from 'react'
import { DocsLayout } from '@/components/blocks/docs-layout'
import { Button } from '@/components/ui/button'
import { Prose } from '@/components/ui/prose'

const nav = [
  {
    title: 'First day',
    pages: [
      { title: 'Install the reader', href: '#install' },
      { title: 'Add your first shelf', href: '#shelf' },
    ],
  },
  {
    title: 'Every day',
    pages: [
      { title: 'Lend and take back', href: '#lend' },
      { title: 'Late books', href: '#late' },
      { title: 'Print labels', href: '#labels' },
    ],
  },
  {
    title: 'Once a year',
    pages: [
      { title: 'Count the shelves', href: '#count' },
      { title: 'Move to a new computer', href: '#move' },
    ],
  },
]

/** Help pages for a school library app. The search button and Ctrl K call the same function. */
export function HelpPages() {
  const [asked, setAsked] = useState(false)
  return (
    <DocsLayout
      brand={
        <a href="#home" className="truncate font-semibold">
          Bookshelf help
        </a>
      }
      nav={nav}
      current="#late"
      title="Late books"
      description="What the app does by itself when a book is not back in time, and what is left to you."
      toc={[
        { id: 'first', label: 'The first note' },
        { id: 'after', label: 'After two weeks' },
        { id: 'pause', label: 'Pause for holidays' },
      ]}
      onSearch={() => setAsked(true)}
      actions={
        <Button variant="ghost" nativeButton={false} render={<a href="#contact" />}>
          Ask a person
        </Button>
      }
      previous={{ title: 'Lend and take back', href: '#lend' }}
      next={{ title: 'Print labels', href: '#labels' }}
      editHref="#edit"
    >
      <Prose>
        {asked && <p role="status">Your search opens here.</p>}
        <h2 id="first">The first note</h2>
        <p>
          The day after a book is due, the borrower gets one message with the title and the shelf it belongs
          to. You do not have to do anything. The wording is under <strong>Settings, Messages</strong>.
        </p>
        <h2 id="after">After two weeks</h2>
        <p>The book moves to the list called Missing, and the app asks you to choose:</p>
        <ul>
          <li>Give more time, one week at once</li>
          <li>Write to the parents</li>
          <li>Mark it as lost, which takes it out of the catalogue</li>
        </ul>
        <h2 id="pause">Pause for holidays</h2>
        <p>
          Add the school holidays to the calendar once a year. Days in a holiday do not count as late, and no
          messages are sent.
        </p>
      </Prose>
    </DocsLayout>
  )
}
