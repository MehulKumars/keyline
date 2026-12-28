import { type ChangedFile, FileTreeDiff } from '@/components/ui/file-tree-diff'

const files: ChangedFile[] = [
  { path: 'src/berths/assign.ts', change: 'changed', added: 42, removed: 17 },
  { path: 'src/berths/assign.test.ts', change: 'changed', added: 63, removed: 0 },
  { path: 'src/berths/shore-power.ts', change: 'added', added: 28, removed: 0 },
  {
    path: 'src/lib/tides/table.ts',
    change: 'moved',
    from: 'src/tide-table.ts',
    added: 3,
    removed: 3,
    viewed: true,
  },
  {
    path: 'src/lib/tides/fetch-heights-for-every-station-in-range.ts',
    change: 'changed',
    added: 9,
    removed: 2,
  },
  { path: 'src/legacy/berth-picker.ts', change: 'removed', added: 0, removed: 188, viewed: true },
  { path: 'db/migrations/0014_shore_power.sql', change: 'added', added: 11, removed: 0, viewed: true },
  { path: 'docs/berths.md', change: 'changed', added: 14, removed: 6 },
  { path: 'package.json', change: 'changed', added: 1, removed: 1, viewed: true },
]

export function PullRequest() {
  return (
    <FileTreeDiff
      className="panel max-w-sm p-3"
      label="Files in pull request 214"
      files={files}
      defaultValue="src/berths/assign.ts"
    />
  )
}

export function SmallChange() {
  return (
    <FileTreeDiff
      className="panel max-w-sm p-3"
      files={[
        { path: 'CHANGELOG.md', change: 'changed', added: 6, removed: 0 },
        { path: 'package.json', change: 'changed', added: 1, removed: 1 },
      ]}
    />
  )
}

export function NothingChanged() {
  return <FileTreeDiff className="panel max-w-sm p-3" files={[]} />
}
