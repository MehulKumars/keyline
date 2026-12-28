import { Skeleton } from '@/components/ui/skeleton'

/** The same shape as the list it stands in for, so nothing jumps when data arrives. */
export function CommentList() {
  return (
    <div aria-busy="true" role="status" aria-label="Loading comments" className="grid w-full max-w-md gap-6">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex gap-3">
          <Skeleton shape="circle" className="shrink-0" />
          <div className="grid flex-1 content-start gap-3 pt-1">
            <Skeleton shape="text" className="w-32" />
            <Skeleton shape="text" lines={2} />
          </div>
        </div>
      ))}
    </div>
  )
}
