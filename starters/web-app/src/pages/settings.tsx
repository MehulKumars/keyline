import { useState } from 'react'
import { PageHeader } from '@/components/blocks/page-header'
import { SettingsForm, SettingsRow, SettingsSection, useDraft } from '@/components/blocks/settings-section'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { toast } from '@/components/ui/toast'
import { settings, site } from '../content'
import { saveSettings } from '../server'

export function Settings() {
  const [saved, setSaved] = useState(settings.saved)
  const { draft, changed, set, reset } = useDraft(saved)
  return (
    <div className="grid gap-8 p-4 md:p-6">
      <title>{`Settings | ${site.name}`}</title>
      <PageHeader title="Settings" />
      <SettingsForm
        changes={changed.length}
        onDiscard={reset}
        onSave={async () => {
          if (!draft.room.trim()) return 'The room needs a name.'
          const problem = await saveSettings(draft)
          if (problem) return problem
          setSaved(draft)
          reset()
          toast.success('Changes saved')
          return undefined
        }}
      >
        <SettingsSection title="The room" description="What people see on their loan and in reminders.">
          <SettingsRow label="Name" htmlFor="room">
            <Input id="room" value={draft.room} onChange={(e) => set('room', e.target.value)} />
          </SettingsRow>
          <SettingsRow label="Email" description="Answers to reminders arrive here." htmlFor="email">
            <Input
              id="email"
              type="email"
              value={draft.email}
              onChange={(e) => set('email', e.target.value)}
            />
          </SettingsRow>
        </SettingsSection>
        <SettingsSection title="Loans" description="These count for new loans. Open ones keep their date.">
          <SettingsRow label="Usual length" htmlFor="days">
            <Select items={settings.days} value={draft.days} onValueChange={(v) => v && set('days', v)}>
              <SelectTrigger id="days" className="w-40" />
              <SelectContent>
                {settings.days.map((d) => (
                  <SelectItem key={d.value} value={d.value}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </SettingsRow>
          <SettingsRow label="Remind people" description="The morning after a loan was due." htmlFor="remind">
            <Switch id="remind" checked={draft.remind} onCheckedChange={(v) => set('remind', v)} />
          </SettingsRow>
          <SettingsRow label="Send me a list" description="Every Friday, what is still out." htmlFor="report">
            <Switch id="report" checked={draft.report} onCheckedChange={(v) => set('report', v)} />
          </SettingsRow>
        </SettingsSection>
      </SettingsForm>
    </div>
  )
}
