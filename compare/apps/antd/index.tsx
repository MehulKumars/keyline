import {
  App,
  Button,
  Checkbox,
  ConfigProvider,
  Dropdown,
  Flex,
  Form,
  Input,
  Modal,
  Radio,
  Select,
  Switch,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Typography,
} from 'antd'
import { type ReactNode, useState } from 'react'
import { type Order, orders, pickup, sizes, states } from '../data'
import { More, Print } from '../icon'

const tone = { New: 'blue', Baking: 'orange', Ready: 'green', Late: 'red' }
export const Wrap = ({ children }: { children: ReactNode }) => (
  <ConfigProvider>
    <App>{children}</App>
  </ConfigProvider>
)
const list = (all: readonly string[]) => all.map((s) => ({ value: s, label: s }))

function NewOrder() {
  const { message } = App.useApp()
  const [open, setOpen] = useState(false)
  const [form] = Form.useForm()
  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>
        New order
      </Button>
      <Modal
        title="New order"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        okText="Save order"
        cancelText="Cancel"
      >
        <Form
          form={form}
          layout="vertical"
          initialValues={{ size: 'Medium' }}
          onFinish={() => {
            setOpen(false)
            message.success('Order saved')
          }}
        >
          <Form.Item
            label="Customer"
            name="customer"
            rules={[{ required: true, message: 'Write who it is for.' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item label="Size" name="size">
            <Select options={list(sizes)} />
          </Form.Item>
          <Form.Item name="gift" valuePropName="checked">
            <Checkbox>Gift wrap</Checkbox>
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

const columns = [
  { title: 'No.', dataIndex: 'id' },
  { title: 'Customer', dataIndex: 'who' },
  { title: 'Order', dataIndex: 'what' },
  { title: 'State', dataIndex: 'state', render: (s: Order['state']) => <Tag color={tone[s]}>{s}</Tag> },
  { title: 'Total', dataIndex: 'total', align: 'right' as const },
  {
    title: <span className="ant-sr">Actions</span>,
    key: 'more',
    render: (_: unknown, o: Order) => (
      <Dropdown
        trigger={['click']}
        menu={{ items: ['Edit', 'Duplicate', 'Delete'].map((l) => ({ key: l, label: l })) }}
      >
        <Button type="text" aria-label={`Actions for ${o.id}`} icon={<More />} />
      </Dropdown>
    ),
  },
]

export function Screen() {
  return (
    <main style={{ maxWidth: 1024, margin: '0 auto', padding: 32 }}>
      <Flex vertical gap="large">
        <Flex gap="small" align="center">
          <Typography.Title style={{ margin: 0, marginRight: 'auto' }}>Orders</Typography.Title>
          <Tooltip title="Print the list">
            <Button aria-label="Print list" icon={<Print />} />
          </Tooltip>
          <NewOrder />
        </Flex>
        <Form layout="inline" initialValues={{ status: 'All', pickup: 'Noon' }}>
          <Form.Item label="Search" name="search">
            <Input type="search" />
          </Form.Item>
          <Form.Item label="Status" name="status">
            <Select options={list(['All', ...states])} style={{ width: 140 }} />
          </Form.Item>
          <Form.Item name="late" valuePropName="checked">
            <Checkbox>Only late</Checkbox>
          </Form.Item>
          <Form.Item label="Compact rows" name="compact" valuePropName="checked">
            <Switch />
          </Form.Item>
          <Form.Item name="pickup">
            <Radio.Group aria-label="Pickup" options={pickup} />
          </Form.Item>
        </Form>
        <Tabs
          items={[
            {
              key: 'open',
              label: 'Open',
              children: <Table rowKey="id" columns={columns} dataSource={orders} pagination={false} />,
            },
            { key: 'done', label: 'Done', children: 'Nothing was picked up yet.' },
            { key: 'archive', label: 'Archive', children: 'The archive is empty.' },
          ]}
        />
      </Flex>
    </main>
  )
}
