import { Switch } from '@/components/ui/switch'

/** Settings rows: words on the left, switch on the right. */
export function Settings() {
  return (
    <div className="grid max-w-sm divide-y divide-border">
      {[
        ['Order updates', 'A message when the kitchen starts and when the rider leaves.', true, false],
        ['Weekly menu', 'Sent on Monday mornings.', false, false],
        ['Payment alerts', 'Always on for your account.', true, true],
      ].map(([title, text, on, locked]) => (
        // biome-ignore lint/a11y/noLabelWithoutControl: the switch inside is the control
        <label key={String(title)} className="flex items-start justify-between gap-4 py-3">
          <span className="grid gap-0.5 text-sm">
            <span className="font-medium">{title}</span>
            <span className="text-muted-foreground">{text}</span>
          </span>
          <Switch defaultChecked={Boolean(on)} disabled={Boolean(locked)} className="mt-0.5" />
        </label>
      ))}
    </div>
  )
}
