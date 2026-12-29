import { StackIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { RowList } from '@/components/ui/row-list'
import { pick } from '../../data/select'
import { team, useData } from '../../data/store'
import { Who } from '../bits'
import { Header } from '../header'

export function Views() {
  const data = useData()
  const navigate = useNavigate()
  const [active, setActive] = useState<string | null>(null)
  const all = Object.values(data.issues)
  return (
    <>
      <Header title="Views" icon={<StackIcon />} />
      <p className="max-w-prose px-4 py-4 text-muted-foreground text-sm">
        A view is a list with its filters and its looks under a name. Add a filter to any list and press Save
        view.
      </p>
      <div className="min-h-0 flex-1 overflow-y-auto border-t">
        <RowList
          label="Views"
          keys="page"
          hideHeadings
          active={active}
          onActiveChange={setActive}
          rowClassName="min-h-13"
          sections={[{ id: 'all', title: 'Views', items: data.views }]}
          getKey={(v) => v.id}
          getLabel={(v) => v.name}
          onOpen={(v) => navigate(`/view/${v.id}`)}
          renderRow={(v) => (
            <>
              <span className="grid min-w-0 flex-1">
                <span className="truncate font-medium">{v.name}</span>
                {v.about && <span className="truncate text-muted-foreground">{v.about}</span>}
              </span>
              <span className="text-muted-foreground max-sm:hidden">{team(v.team)?.name ?? 'Everyone'}</span>
              <span className="w-20 text-right text-muted-foreground tabular-nums">
                {pick(all, v.rules, v.display).length} issues
              </span>
              <Who who={v.owner} you={data.me} className="w-20 max-sm:hidden" />
            </>
          )}
        />
      </div>
    </>
  )
}
