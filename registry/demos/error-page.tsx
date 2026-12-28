import { useState } from 'react'
import { ErrorPage } from '@/components/blocks/error-page'
import { Button } from '@/components/ui/button'
import { Link } from '@/components/ui/link'

/** Says first that nothing is lost. */
export function CouldNotSave() {
  const [busy, setBusy] = useState(false)
  return (
    <div className="px-4 py-20 sm:px-6">
      <ErrorPage
        title="We could not save the invoice"
        kept="Nothing is lost. What you typed is still here on this computer."
        steps={[
          'Wait a moment and try again. This is often enough.',
          'If it fails twice, download a copy before you close the page.',
        ]}
        retrying={busy}
        onRetry={() => {
          setBusy(true)
          setTimeout(() => setBusy(false), 1500)
        }}
        retryLabel="Save again"
        actions={<Button variant="outline">Download a copy</Button>}
        code="inv-7f3a-2210"
        contact={
          <>
            Still stuck? <Link href="mailto:help@example.com">Write to help@example.com</Link> with this id.
          </>
        }
      />
    </div>
  )
}
