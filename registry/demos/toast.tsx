import { Button } from '@/components/ui/button'
import { Toaster, toast } from '@/components/ui/toast'

export function ArchiveWithUndo() {
  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() =>
            toast.success('Conversation archived', {
              description: 'Refund for order 5812',
              action: { label: 'Undo', onClick: () => toast('Conversation restored') },
            })
          }
        >
          Archive conversation
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toast.promise(new Promise((resolve) => setTimeout(resolve, 2000)), {
              loading: 'Publishing site',
              success: 'Site published',
              error: 'Could not publish. Check your connection and try again.',
            })
          }
        >
          Publish site
        </Button>
        <Button
          variant="outline"
          onClick={() =>
            toast.error('Upload failed', { description: 'site-plan.pdf is over 20 MB. Send a smaller file.' })
          }
        >
          Upload file
        </Button>
      </div>
      <Toaster />
    </>
  )
}
