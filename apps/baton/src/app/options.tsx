import {
  CalendarBlankIcon,
  ClockCountdownIcon,
  CubeIcon,
  FlagIcon,
  HandIcon,
  ProhibitIcon,
  RepeatIcon,
  SquaresFourIcon,
  TagIcon,
  UserCirclePlusIcon,
} from '@phosphor-icons/react'
import type { FilterField } from '@/components/blocks/filter-builder'
import type { PickerOption } from '@/components/ui/picker'
import {
  CYCLE_NOW,
  cycleDates,
  holder,
  isOpen,
  PRIORITY_NAMES,
  read,
  STATUSES,
  statusName,
  team,
} from '../data/store'
import { shortDate } from '../data/time'
import type { Priority } from '../data/types'
import { Baton, PriorityIcon, StatusIcon } from './bits'

export const statusOptions = (triage = false): PickerOption[] =>
  STATUSES.filter((s) => triage || s !== 'triage').map((status) => ({
    value: status,
    label: statusName(status),
    icon: <StatusIcon status={status} />,
  }))

/** You first, then the team, then everyone else, with how much each has in hand now. */
export function peopleOptions(teamId?: string, nobody = true): PickerOption[] {
  const data = read()
  const load = (id: string) =>
    Object.values(data.issues).filter((i) => holder(i) === id && isOpen(i) && i.status !== 'backlog').length
  const inTeam = (id: string) => !teamId || team(teamId)?.members.includes(id)
  const sorted = [...data.people].sort(
    (a, b) =>
      Number(b.id === data.me) - Number(a.id === data.me) || Number(inTeam(b.id)) - Number(inTeam(a.id)),
  )
  return [
    ...sorted.map((p) => ({
      value: p.id,
      label: p.id === data.me ? `${p.name} (you)` : p.name,
      icon: <Baton who={p.id} className="mx-1" />,
      keywords: [p.role, p.id === data.me ? 'me' : ''],
      hint: load(p.id),
    })),
    ...(nobody
      ? [{ value: '', label: 'Nobody', icon: <Baton who={null} className="mx-1" />, keywords: ['unassign'] }]
      : []),
  ]
}

export const priorityOptions = (): PickerOption[] =>
  ([1, 2, 3, 4, 0] as Priority[]).map((p) => ({
    value: String(p),
    label: PRIORITY_NAMES[p],
    icon: <PriorityIcon priority={p} />,
  }))

export const labelOptions = (): PickerOption[] => read().labels.map((l) => ({ value: l.id, label: l.name }))

export const projectOptions = (): PickerOption[] => [
  ...read()
    .projects.filter((p) => p.status !== 'finished')
    .map((p) => ({ value: p.id, label: p.name, icon: <CubeIcon /> })),
  { value: '', label: 'No project', icon: <ProhibitIcon /> },
]

export const cycleOptions = (): PickerOption[] => [
  ...[CYCLE_NOW, CYCLE_NOW + 1, CYCLE_NOW + 2].map((n) => {
    const { start, end } = cycleDates(n)
    return {
      value: String(n),
      label: `Cycle ${n}`,
      icon: <RepeatIcon />,
      hint: n === CYCLE_NOW ? 'now' : `${shortDate(start)} to ${shortDate(end)}`,
      keywords: [n === CYCLE_NOW ? 'now current' : 'next later'],
    }
  }),
  { value: '', label: 'No cycle', icon: <ProhibitIcon /> },
]

export const ESTIMATES = [1, 2, 3, 5, 8]
export const estimateOptions = (): PickerOption[] => [
  ...ESTIMATES.map((n) => ({ value: String(n), label: `${n} ${n === 1 ? 'point' : 'points'}` })),
  { value: '', label: 'No estimate' },
]

/** Every field that a list can be filtered by. */
export function filterFields(teamId?: string): FilterField[] {
  return [
    { id: 'status', label: 'Status', icon: <StatusIcon status="doing" />, options: statusOptions(true) },
    { id: 'holder', label: 'Has it now', icon: <HandIcon />, options: peopleOptions(teamId) },
    { id: 'had', label: 'Had it before', icon: <RepeatIcon />, options: peopleOptions(teamId, false) },
    { id: 'priority', label: 'Priority', icon: <FlagIcon />, options: priorityOptions() },
    {
      id: 'label',
      label: 'Label',
      icon: <TagIcon />,
      options: [...labelOptions(), { value: '', label: 'No label' }],
    },
    {
      id: 'project',
      label: 'Project',
      icon: <CubeIcon />,
      options: [
        ...read().projects.map((p) => ({ value: p.id, label: p.name })),
        { value: '', label: 'No project' },
      ],
    },
    {
      id: 'due',
      label: 'Due',
      icon: <CalendarBlankIcon />,
      options: [
        { value: 'late', label: 'Late' },
        { value: 'week', label: 'In the next seven days' },
        { value: 'later', label: 'Later' },
        { value: '', label: 'No date' },
      ],
    },
    {
      id: 'long',
      label: 'Held too long',
      icon: <ClockCountdownIcon />,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'blocked',
      label: 'Waiting for another',
      icon: <ProhibitIcon />,
      options: [
        { value: 'yes', label: 'Yes' },
        { value: 'no', label: 'No' },
      ],
    },
    {
      id: 'cycle',
      label: 'Cycle',
      icon: <RepeatIcon />,
      options: [
        { value: 'now', label: 'The one that runs now' },
        { value: 'next', label: 'A later one' },
        { value: 'before', label: 'One before' },
        { value: '', label: 'None' },
      ],
    },
    {
      id: 'creator',
      label: 'Written by',
      icon: <UserCirclePlusIcon />,
      options: peopleOptions(undefined, false),
    },
    ...(teamId
      ? []
      : [
          {
            id: 'team',
            label: 'Team',
            icon: <SquaresFourIcon />,
            options: read().teams.map((t) => ({ value: t.id, label: t.name })),
          },
        ]),
  ]
}
