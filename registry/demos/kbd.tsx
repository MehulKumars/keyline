import { Kbd, KbdGroup } from '@/components/ui/kbd'

export function Shortcuts() {
  return (
    <ul className="grid max-w-xs gap-2 text-sm">
      {[
        ['Search', ['Ctrl', 'K']],
        ['Hide the sidebar', ['Ctrl', 'B']],
        ['Close', ['Esc']],
      ].map(([what, keys]) => (
        <li key={what as string} className="flex justify-between gap-4">
          {what}
          <KbdGroup>
            {(keys as string[]).map((k) => (
              <Kbd key={k}>{k}</Kbd>
            ))}
          </KbdGroup>
        </li>
      ))}
    </ul>
  )
}
