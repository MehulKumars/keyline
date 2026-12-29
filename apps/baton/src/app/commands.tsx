import {
  ArrowCounterClockwiseIcon,
  BellIcon,
  CalendarBlankIcon,
  ChartBarIcon,
  CubeIcon,
  FlagIcon,
  GearIcon,
  GitBranchIcon,
  HandArrowUpIcon,
  HandIcon,
  KeyboardIcon,
  LinkIcon,
  MapTrifoldIcon,
  MoonIcon,
  PencilSimpleIcon,
  PlusIcon,
  RepeatIcon,
  SquaresFourIcon,
  StackIcon,
  SunIcon,
  TagIcon,
  TrashIcon,
  TrayIcon,
} from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router'
import {
  CommandDialog,
  type CommandEntry,
  type CommandPage,
  type CommandSection,
} from '@/components/ui/command'
import type { PickerOption } from '@/components/ui/picker'
import { keyNames, useHotkeys } from '@/hooks/use-hotkeys'
import { useTheme } from '@/hooks/use-theme'
import { edit, holder, issue, pass, read, remove, setStatus, undo, useData, watch } from '../data/store'
import type { Issue, Priority, StatusId } from '../data/types'
import { StatusIcon } from './bits'
import { branchName, copy, linkTo } from './issue-menu'
import { cycleOptions, peopleOptions, priorityOptions, projectOptions, statusOptions } from './options'
import { type Ask, ask, getUi, setUi, targets, useUi } from './ui'

const keys = (text: string) => keyNames(text).join(' ')

/** Ctrl K, with everything: what can be done to the issue in hand, the places to go, and every issue. */
export function Commands({ onShortcuts }: { onShortcuts: () => void }) {
  const open = useUi((ui) => ui.commands)
  const data = useData()
  const navigate = useNavigate()
  const { dark, setMode } = useTheme()
  const [query, setQuery] = useState('')
  const ids = open ? targets() : []
  const first = issue(ids[0])

  // biome-ignore lint/correctness/useExhaustiveDependencies: worked out when it opens and when work changes
  const groups = useMemo((): CommandSection[] => {
    if (!open) return []
    const same = (value: (i: Issue) => string) =>
      first && ids.every((id) => value(issue(id) ?? first) === value(first)) ? value(first) : null
    const page = (
      question: string,
      options: PickerOption[],
      now: string | null,
      run: (value: string) => void,
    ): CommandPage => ({
      placeholder: question,
      groups: [
        {
          label: question,
          items: options.map((o) => ({
            value: `${question}${o.value}`,
            label: o.label,
            icon: o.icon,
            keywords: o.keywords,
            checked: o.value === now,
            onSelect: () => run(o.value),
          })),
        },
      ],
    })
    const later = (what: Ask) => () => setTimeout(() => ask(what, ids), 60)
    const about: CommandEntry[] = first
      ? [
          {
            value: 'pass',
            label: 'Pass to',
            icon: <HandArrowUpIcon />,
            shortcut: 'A',
            keywords: ['assign', 'give', 'hand'],
            page: page(
              'Pass it to',
              peopleOptions(first.team),
              same((i) => holder(i) ?? ''),
              (v) => pass(ids, v || null),
            ),
          },
          {
            value: 'take',
            label: 'Take it',
            icon: <HandIcon />,
            shortcut: 'T',
            keywords: ['assign to me', 'mine'],
            onSelect: () => pass(ids, data.me),
          },
          {
            value: 'status',
            label: 'Change status',
            icon: <StatusIcon status={first.status} />,
            shortcut: 'S',
            keywords: ['done', 'finish', 'close', 'start'],
            page: page(
              'Change status',
              statusOptions(),
              same((i) => i.status),
              (v) => setStatus(ids, v as StatusId),
            ),
          },
          {
            value: 'priority',
            label: 'Change priority',
            icon: <FlagIcon />,
            shortcut: 'P',
            keywords: ['urgent'],
            page: page(
              'Change priority',
              priorityOptions(),
              same((i) => String(i.priority)),
              (v) => edit(ids, { priority: Number(v) as Priority }, 'Priority changed'),
            ),
          },
          {
            value: 'labels',
            label: 'Change labels',
            icon: <TagIcon />,
            shortcut: 'L',
            onSelect: later('labels'),
          },
          {
            value: 'project',
            label: 'Move to project',
            icon: <CubeIcon />,
            shortcut: keys('shift+p'),
            page: page(
              'Move to project',
              projectOptions(),
              same((i) => i.project ?? ''),
              (v) => edit(ids, { project: v || undefined }, 'Project changed'),
            ),
          },
          {
            value: 'cycle',
            label: 'Move to cycle',
            icon: <RepeatIcon />,
            shortcut: keys('shift+c'),
            page: page(
              'Move to cycle',
              cycleOptions(),
              same((i) => String(i.cycle ?? '')),
              (v) => edit(ids, { cycle: v ? Number(v) : undefined }, 'Cycle changed'),
            ),
          },
          {
            value: 'due',
            label: 'Set due date',
            icon: <CalendarBlankIcon />,
            shortcut: 'D',
            onSelect: later('due'),
          },
          {
            value: 'follow',
            label: 'Follow or stop following',
            icon: <BellIcon />,
            onSelect: () => watch(ids),
          },
          ...(ids.length === 1
            ? [
                {
                  value: 'link',
                  label: 'Copy link',
                  icon: <LinkIcon />,
                  onSelect: () => copy(linkTo(first.id), 'Link'),
                },
                {
                  value: 'branch',
                  label: 'Copy branch name',
                  icon: <GitBranchIcon />,
                  keywords: ['git'],
                  onSelect: () => copy(branchName(first), 'Branch name'),
                },
              ]
            : []),
          {
            value: 'delete',
            label: ids.length > 1 ? `Delete ${ids.length} issues` : 'Delete',
            icon: <TrashIcon />,
            onSelect: () => {
              remove(ids)
              setUi({ selected: [], active: null })
            },
          },
        ]
      : []
    const to = (
      path: string,
      label: string,
      icon: React.ReactNode,
      shortcut?: string,
      hint?: string,
    ): CommandEntry => ({
      value: path,
      label,
      icon,
      hint,
      shortcut: shortcut && keys(shortcut),
      onSelect: () => navigate(path),
    })
    return [
      ...(about.length
        ? [{ label: ids.length > 1 ? `${ids.length} selected issues` : `${first?.id}`, items: about }]
        : []),
      {
        label: 'Make',
        items: [
          {
            value: 'new',
            label: 'New issue',
            icon: <PlusIcon />,
            shortcut: 'C',
            keywords: ['create', 'add', 'write'],
            onSelect: () => setTimeout(() => setUi({ creating: {} }), 60),
          },
        ],
      },
      {
        label: 'Go to',
        items: [
          to('/inbox', 'Inbox', <TrayIcon />, 'g i'),
          to('/mine', 'In my hands', <HandIcon />, 'g m'),
          to('/roadmap', 'Roadmap', <MapTrifoldIcon />, 'g r'),
          to('/projects', 'Projects', <CubeIcon />, 'g p'),
          to('/views', 'Views', <StackIcon />, 'g v'),
          to('/insights', 'Insights', <ChartBarIcon />, 'g n'),
          to('/settings', 'Settings', <GearIcon />, 'g s'),
          ...data.teams.flatMap((t) => [
            to(`/team/${t.id}/active`, 'Issues', <SquaresFourIcon />, undefined, t.name),
            to(`/team/${t.id}/cycle`, 'Cycle', <RepeatIcon />, undefined, t.name),
          ]),
          ...data.projects.map((p) => to(`/project/${p.id}`, p.name, <CubeIcon />, undefined, 'Project')),
          ...data.views.map((v) => to(`/view/${v.id}`, v.name, <StackIcon />, undefined, 'View')),
        ],
      },
      {
        label: 'This app',
        items: [
          {
            value: 'undo',
            label: 'Undo the last change',
            icon: <ArrowCounterClockwiseIcon />,
            shortcut: keys('mod+z'),
            onSelect: undo,
          },
          {
            value: 'mode',
            label: dark ? 'Light mode' : 'Dark mode',
            icon: dark ? <SunIcon /> : <MoonIcon />,
            keywords: ['theme'],
            onSelect: () => setMode(dark ? 'light' : 'dark'),
          },
          {
            value: 'keys',
            label: 'Keyboard shortcuts',
            icon: <KeyboardIcon />,
            shortcut: '?',
            onSelect: () => setTimeout(onShortcuts, 60),
          },
          {
            value: 'names',
            label: 'Rename statuses',
            icon: <PencilSimpleIcon />,
            onSelect: () => navigate('/settings/work'),
          },
        ],
      },
      // All of them would bury the commands, so issues come once there is something to look for.
      ...(query.trim().length > 1
        ? [
            {
              label: 'Issues',
              items: Object.values(data.issues)
                .sort((a, b) => b.updated - a.updated)
                .map((i) => ({
                  value: i.id,
                  label: i.title,
                  hint: i.id,
                  icon: <StatusIcon status={i.status} />,
                  onSelect: () => navigate(`/issue/${i.id}`),
                })),
            },
          ]
        : []),
    ]
  }, [open, data, dark, query.trim().length > 1])

  return (
    <CommandDialog
      hotkey={false}
      open={!!open}
      onOpenChange={(next) => {
        setUi({ commands: next ? 'all' : false })
        if (!next) setQuery('')
      }}
      onQueryChange={setQuery}
      groups={groups}
      context={
        ids.length > 1 ? `${ids.length} selected issues` : first ? `${first.id}, ${first.title}` : undefined
      }
      placeholder="What do you want to do, or find?"
      empty="Nothing by that name. Issues can also be found by number."
    />
  )
}

/** The keys that work on every page. */
export function useAppKeys() {
  const navigate = useNavigate()
  const go = (path: string) => () => navigate(path)
  const has = () => targets().length > 0
  const when = (run: () => void) => () => has() && run()
  const property = (what: Ask) => when(() => ask(what))
  useHotkeys([
    {
      keys: ['mod+k', '/'],
      label: 'Search and commands',
      group: 'Everywhere',
      anywhere: true,
      run: () => setUi({ commands: getUi().commands ? false : 'all' }),
    },
    { keys: 'c', label: 'New issue', group: 'Everywhere', run: () => setUi({ creating: {} }) },
    { keys: 'mod+z', label: 'Undo', group: 'Everywhere', run: undo },
    { keys: 'g i', label: 'Inbox', group: 'Go to', run: go('/inbox') },
    { keys: 'g m', label: 'In my hands', group: 'Go to', run: go('/mine') },
    { keys: 'g r', label: 'Roadmap', group: 'Go to', run: go('/roadmap') },
    { keys: 'g p', label: 'Projects', group: 'Go to', run: go('/projects') },
    { keys: 'g v', label: 'Views', group: 'Go to', run: go('/views') },
    { keys: 'g n', label: 'Insights', group: 'Go to', run: go('/insights') },
    { keys: 'g s', label: 'Settings', group: 'Go to', run: go('/settings') },
    ...read()
      .teams.slice(0, 9)
      .map((t, n) => ({
        keys: `g ${n + 1}`,
        label: `Issues of ${t.name}`,
        group: 'Go to',
        run: go(`/team/${t.id}/active`),
      })),
    { keys: 'a', label: 'Pass it to someone', group: 'Issue', run: property('holder') },
    {
      keys: 'shift+a',
      label: 'Pass it with a note',
      group: 'Issue',
      run: when(() => setUi({ passing: targets() })),
    },
    { keys: 't', label: 'Take it', group: 'Issue', run: when(() => pass(targets(), read().me)) },
    { keys: 's', label: 'Status', group: 'Issue', run: property('status') },
    { keys: 'p', label: 'Priority', group: 'Issue', run: property('priority') },
    { keys: 'l', label: 'Labels', group: 'Issue', run: property('labels') },
    { keys: 'd', label: 'Due date', group: 'Issue', run: property('due') },
    { keys: 'e', label: 'Size', group: 'Issue', run: property('estimate') },
    { keys: 'shift+p', label: 'Project', group: 'Issue', run: property('project') },
    { keys: 'shift+c', label: 'Cycle', group: 'Issue', run: property('cycle') },
    {
      keys: 'mod+shift+,',
      label: 'Copy link',
      group: 'Issue',
      run: when(() => copy(targets().map(linkTo).join('\n'), 'Link')),
    },
    {
      keys: ['mod+backspace', 'delete'],
      label: 'Delete',
      group: 'Issue',
      run: when(() => {
        remove(targets())
        setUi({ selected: [], active: null })
        if (location.hash.startsWith('#/issue/')) navigate(-1)
      }),
    },
  ])
}
