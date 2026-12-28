import { Progress } from '@/components/ui/progress'

export function Upload() {
  return (
    <div className="grid max-w-sm gap-6">
      <Progress label="Uploading site-photos.zip" value={64} showValue />
      <Progress label="Preparing export" value={null} />
      <Progress aria-label="Profile setup" value={100} />
    </div>
  )
}
