import { Button, Checkbox, Table, Tag } from 'antd'
import { make, type Order } from '../data'

const tone = { New: 'blue', Baking: 'orange', Ready: 'green', Late: 'red' }
const many = make(500)
export const Many = ({ turn }: { turn: number }) => (
  <Table
    rowKey="id"
    pagination={false}
    showHeader={false}
    dataSource={many}
    columns={[
      { key: 'c', render: (_, o) => <Checkbox aria-label={o.id} checked={turn % 2 === 1} /> },
      { dataIndex: 'who' },
      {
        dataIndex: 'state',
        render: (s: Order['state']) => <Tag color={tone[s]}>{turn % 2 ? 'Seen' : s}</Tag>,
      },
      { key: 'o', render: () => <Button size="small">Open</Button> },
    ]}
  />
)
