'use client'

import {
  AnchorIcon,
  BellSimpleIcon,
  CompassIcon,
  GearIcon,
  MapPinIcon,
  WavesIcon,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { AppShell } from '@/components/blocks/app-shell'
import { Billing, type Invoice } from '@/components/blocks/billing'
import { DangerZone } from '@/components/blocks/danger-zone'
import { type Member, Members } from '@/components/blocks/members'
import { PageHeader } from '@/components/blocks/page-header'
import { SettingsForm, SettingsRow, SettingsSection, useDraft } from '@/components/blocks/settings-section'
import { Alert, AlertActions, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { NumberField } from '@/components/ui/number-field'
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs'
import { Toaster, toast } from '@/components/ui/toast'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { unwired } from '@/lib/unwired'

/** Everything the page shows. Replace this object, the layout stays. */
export const settingsContent = {
  product: 'Tidewise',
  person: 'Ragnhild Moe',
  saved: {
    boat: 'Kittiwake',
    draught: 1.4 as number | null,
    harbour: 'whitby',
    units: 'metres',
    email: 'crew@kittiwake.example',
    lowWater: true,
    wind: true,
    windFrom: 6 as number | null,
    gate: false,
  },
  harbours: [
    { value: 'whitby', label: 'Whitby' },
    { value: 'scarborough', label: 'Scarborough' },
    { value: 'amble', label: 'Amble' },
    { value: 'eyemouth', label: 'Eyemouth' },
  ],
  roles: [
    { value: 'skipper', label: 'Skipper', about: 'Changes everything, including the boat and billing.' },
    { value: 'crew', label: 'Crew', about: 'Sees plans, gets alarms and can add notes.' },
  ],
  members: [
    {
      id: '1',
      name: 'Ragnhild Moe',
      email: 'ragnhild@kittiwake.example',
      role: 'skipper',
      status: 'active',
      seen: 'Now',
      you: true,
      locked: 'A boat needs one skipper. Name another one first.',
    },
    {
      id: '2',
      name: 'Owen Pryce',
      email: 'owen@kittiwake.example',
      role: 'crew',
      status: 'active',
      seen: 'On Sunday',
    },
    { id: '3', email: 'lena.f@example.com', role: 'crew', status: 'pending', seen: 'Invited 2 days ago' },
  ] as Member[],
  invoices: [
    { id: 'TW-118', date: '1 December', amount: '£6.00', status: 'paid', href: '#tw-118' },
    { id: 'TW-097', date: '1 November', amount: '£6.00', status: 'paid', href: '#tw-097' },
  ] as Invoice[],
}

const TABS = [
  { id: 'boat', label: 'Boat' },
  { id: 'alarms', label: 'Alarms' },
  { id: 'crew', label: 'Crew' },
  { id: 'billing', label: 'Billing' },
] as const

export interface SettingsPageProps {
  content?: typeof settingsContent
  defaultTab?: (typeof TABS)[number]['id']
  state?: 'ready' | 'loading' | 'error'
  /** Return a sentence when saving fails. Without it the bar says that nothing was saved. */
  onSave?: (values: (typeof settingsContent)['saved']) => Promise<string | undefined>
  /** Return a sentence when the invitations could not be sent. */
  onInvite?: (emails: string[], role: string) => Promise<string | undefined>
  onResend?: (id: string) => Promise<unknown>
  className?: string
}

/** Settings in four topics. Edits are kept when the topic changes, and one bar saves them all. */
export function SettingsPage({
  content = settingsContent,
  defaultTab = 'boat',
  state = 'ready',
  onSave = async () => unwired('SettingsPage', 'onSave'),
  onInvite = async () => unwired('SettingsPage', 'onInvite'),
  onResend,
  className,
}: SettingsPageProps) {
  const [saved, setSaved] = useState(content.saved)
  const { draft, changed, set, reset } = useDraft(saved)
  const [members, setMembers] = useState(content.members)
  const [checked, setChecked] = useState(false)
  const [tab, setTab] = useState<string>(defaultTab)
  const nameless = !draft.boat.trim()
  const badEmail = !/^\S+@\S+\.\S{2,}$/.test(draft.email)

  const form = (children: React.ReactNode) => (
    <SettingsForm
      changes={changed.length}
      onDiscard={() => {
        reset()
        setChecked(false)
      }}
      onSave={async () => {
        setChecked(true)
        if (nameless || badEmail) {
          // Takes the person to the field that is wrong, whatever topic they are in.
          setTab(nameless ? 'boat' : 'alarms')
          return nameless ? 'The boat needs a name.' : 'Check the email address.'
        }
        const problem = await onSave(draft)
        if (problem) return problem
        setSaved(draft)
        reset()
        toast.success('Changes saved')
        return undefined
      }}
    >
      {children}
    </SettingsForm>
  )

  return (
    <AppShell
      name={content.product}
      mark={<WavesIcon weight="bold" className="size-5 text-brand-text" />}
      nav={[
        {
          items: [
            { id: 'today', label: 'Today', icon: <CompassIcon />, href: '#today' },
            { id: 'harbours', label: 'Harbours', icon: <AnchorIcon />, href: '#harbours' },
            { id: 'passages', label: 'Passages', icon: <MapPinIcon />, href: '#passages' },
            { id: 'alarms', label: 'Alarms', icon: <BellSimpleIcon />, href: '#alarms', count: 1 },
          ],
        },
      ]}
      footerNav={[{ id: 'settings', label: 'Settings', icon: <GearIcon />, href: '#settings' }]}
      current="settings"
      crumbs={[{ label: 'Settings', href: '#settings' }]}
      actions={<Avatar name={content.person} size="sm" />}
      className={className}
    >
      <Tabs
        value={tab}
        onValueChange={(next) => setTab(next as string)}
        className="mx-auto max-w-4xl gap-8 p-4 md:p-8"
      >
        <PageHeader
          title="Settings"
          meta={`For ${saved.boat} and everyone on board`}
          tabs={
            <TabsList className="shadow-none">
              {TABS.map((t) => (
                <TabsTab key={t.id} value={t.id}>
                  {t.label}
                </TabsTab>
              ))}
            </TabsList>
          }
        />
        {state === 'loading' ? (
          <div aria-busy="true" className="grid gap-10">
            <span className="sr-only">Loading settings</span>
            {[3, 2].map((rows) => (
              <div key={rows} className="grid gap-x-12 gap-y-5 md:grid-cols-[14rem_minmax(0,1fr)]">
                <Skeleton shape="text" lines={2} className="max-w-40 self-start" />
                <div className="grid max-w-xl gap-6">
                  {Array.from({ length: rows }, (_, i) => (
                    <div key={i} className="grid gap-2">
                      <Skeleton shape="text" className="w-24" />
                      <Skeleton className="h-control-md" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : state === 'error' ? (
          <Alert variant="destructive" role="alert">
            <AlertTitle>Your settings did not load</AlertTitle>
            <AlertDescription>
              Alarms still work with what you saved last. Check the connection and try again.
            </AlertDescription>
            <AlertActions>
              <Button size="sm" variant="outline" onClick={() => location.reload()}>
                Try again
              </Button>
            </AlertActions>
          </Alert>
        ) : (
          <>
            {/* Both stay in the page, so the browser asks about unsaved work from every tab. */}
            <TabsPanel value="boat" keepMounted className="grid gap-6">
              {form(
                <>
                  <SettingsSection
                    title="The boat"
                    description="Decides when a harbour is deep enough for you."
                  >
                    <Field invalid={checked && nameless}>
                      <FieldLabel>Name</FieldLabel>
                      <Input value={draft.boat} onValueChange={(v) => set('boat', v)} />
                      {checked && nameless && <FieldError match>Give the boat a name.</FieldError>}
                    </Field>
                    <Field className="max-w-44">
                      <FieldLabel>Draught in metres</FieldLabel>
                      <NumberField
                        min={0.2}
                        max={6}
                        step={0.1}
                        value={draft.draught}
                        onValueChange={(v) => set('draught', v ?? saved.draught)}
                      />
                      <FieldDescription>We add 0.5 m to be safe.</FieldDescription>
                    </Field>
                  </SettingsSection>
                  <SettingsSection title="Display" description="For you only, on every device.">
                    <Field>
                      <FieldLabel>Home harbour</FieldLabel>
                      <Select
                        items={content.harbours}
                        value={draft.harbour}
                        onValueChange={(v) => set('harbour', v as string)}
                      >
                        <SelectTrigger />
                        <SelectContent>
                          {content.harbours.map((h) => (
                            <SelectItem key={h.value} value={h.value}>
                              {h.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </Field>
                    <SettingsRow label="Heights in">
                      <ToggleGroup
                        aria-label="Heights in"
                        value={[draft.units]}
                        onValueChange={([v]) => set('units', v as string)}
                      >
                        <ToggleGroupItem value="metres">Metres</ToggleGroupItem>
                        <ToggleGroupItem value="feet">Feet</ToggleGroupItem>
                      </ToggleGroup>
                    </SettingsRow>
                  </SettingsSection>
                </>,
              )}
              <DangerZone
                title="Remove the boat"
                actions={[
                  {
                    id: 'delete',
                    title: `Delete ${saved.boat}`,
                    description: 'Its passages, notes and alarms go too, for the whole crew.',
                    label: 'Delete boat',
                    consequences: [
                      '23 saved passages',
                      'All notes from the crew',
                      'The rest of this month, which is paid',
                    ],
                    typeToConfirm: saved.boat,
                    onConfirm: async () => {
                      return 'This is a demo, so nothing was deleted.'
                    },
                  },
                ]}
              />
            </TabsPanel>

            <TabsPanel value="alarms" keepMounted>
              {form(
                <>
                  <SettingsSection
                    title="When to warn you"
                    description="Checked every 10 minutes, day and night."
                  >
                    <SettingsRow
                      htmlFor="low-water"
                      label="Not enough water"
                      description="One hour before the harbour gets too shallow."
                    >
                      <Switch
                        id="low-water"
                        checked={draft.lowWater}
                        onCheckedChange={(v) => set('lowWater', v)}
                      />
                    </SettingsRow>
                    <SettingsRow
                      htmlFor="wind"
                      label="Strong wind"
                      description="When the forecast for your route changes."
                    >
                      <Switch id="wind" checked={draft.wind} onCheckedChange={(v) => set('wind', v)} />
                    </SettingsRow>
                    {draft.wind && (
                      <Field className="max-w-44">
                        <FieldLabel>From Beaufort</FieldLabel>
                        <NumberField
                          min={3}
                          max={12}
                          value={draft.windFrom}
                          onValueChange={(v) => set('windFrom', v)}
                        />
                      </Field>
                    )}
                    <SettingsRow
                      htmlFor="gate"
                      label="Lock and bridge times"
                      description="15 minutes before the last opening."
                    >
                      <Switch id="gate" checked={draft.gate} onCheckedChange={(v) => set('gate', v)} />
                    </SettingsRow>
                  </SettingsSection>
                  <SettingsSection
                    title="Where to send them"
                    description="Alarms always go to the phones on board. This is the copy."
                  >
                    <Field invalid={checked && badEmail}>
                      <FieldLabel>Email</FieldLabel>
                      <Input type="email" value={draft.email} onValueChange={(v) => set('email', v)} />
                      {checked && badEmail && (
                        <FieldError match>
                          This address looks incomplete. Check the part after the @.
                        </FieldError>
                      )}
                    </Field>
                  </SettingsSection>
                </>,
              )}
            </TabsPanel>

            <TabsPanel value="crew">
              <Members
                title="Crew"
                members={members}
                roles={content.roles}
                onInvite={async (emails, role) => {
                  const problem = await onInvite(emails, role)
                  if (problem) return problem
                  setMembers((now) => [
                    ...now,
                    ...emails.map(
                      (email): Member => ({
                        id: email,
                        email,
                        role,
                        status: 'pending',
                        seen: 'Invited just now',
                      }),
                    ),
                  ])
                  toast.success(emails.length > 1 ? 'Invitations sent' : 'Invitation sent')
                  return undefined
                }}
                onRole={(id, role) => setMembers((now) => now.map((m) => (m.id === id ? { ...m, role } : m)))}
                onResend={async (id) => {
                  if (!onResend) return toast.error(unwired('SettingsPage', 'onResend'))
                  try {
                    await onResend(id)
                    toast.success('Invitation sent again')
                  } catch {
                    toast.error('The invitation was not sent. Check the connection and try again.')
                  }
                }}
                onRemove={(id) => {
                  const before = members
                  setMembers(members.filter((m) => m.id !== id))
                  toast('Removed from the crew', {
                    action: { label: 'Undo', onClick: () => setMembers(before) },
                  })
                }}
              />
            </TabsPanel>

            <TabsPanel value="billing">
              <Billing
                plan={{
                  name: 'One boat',
                  price: '£6 a month',
                  includes: 'All harbours in the North Sea, up to 5 people on board.',
                }}
                next={
                  <>
                    The next £6 are taken on <span className="font-medium">1 January</span> from the card
                    ending in 0061.
                  </>
                }
                usage={[
                  {
                    label: 'Crew',
                    value: members.length,
                    max: 5,
                    warnText: 'One more place, then a second boat is needed',
                  },
                  { label: 'Saved passages', value: 23, max: 100 },
                ]}
                invoices={content.invoices}
                onChangePlan={() => toast('Choosing a plan opens here')}
                onChangePayment={() => toast('Changing the card opens here')}
              />
            </TabsPanel>
          </>
        )}
      </Tabs>
      <Toaster />
    </AppShell>
  )
}
