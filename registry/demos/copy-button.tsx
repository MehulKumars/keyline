import { CopyButton } from '@/components/ui/copy-button'

export function InviteLink() {
  const link = 'https://boards.example/invite/q7Lm2x'
  return (
    <div className="flex max-w-sm items-center gap-2 rounded-md border border-border py-1 pr-1 pl-3">
      <span className="min-w-0 flex-1 truncate font-mono text-sm">{link}</span>
      <CopyButton value={link} label="Copy invite link" />
    </div>
  )
}
