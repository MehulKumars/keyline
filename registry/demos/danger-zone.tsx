import { DangerZone } from '@/components/blocks/danger-zone'

const wait = () => new Promise((r) => setTimeout(r, 900))

export function CloseWorkshop() {
  return (
    <DangerZone
      className="max-w-3xl"
      title="Leave or close"
      actions={[
        {
          id: 'pause',
          title: 'Pause the workshop',
          description:
            'Customers can no longer book. Jobs on the stand stay as they are. You can go on any time.',
          label: 'Pause workshop',
          onConfirm: async () => {
            await wait()
            return undefined
          },
        },
        {
          id: 'transfer',
          title: 'Hand over to another owner',
          description: 'They get billing and all data. You stay as a mechanic.',
          label: 'Hand over',
          blocked: 'Invite another owner first.',
          onConfirm: async () => undefined,
        },
        {
          id: 'delete',
          title: 'Delete the workshop',
          description: 'Everything goes, for everyone, and we cannot bring it back.',
          label: 'Delete workshop',
          consequences: [
            '8 open jobs and 1,204 finished ones',
            'All messages and photos',
            'Access for 3 other people',
          ],
          typeToConfirm: 'Harbour Cycles',
          onConfirm: async () => {
            await wait()
            return 'It was not deleted: an invoice is still open. Pay it under Billing, then try again.'
          },
        },
      ]}
    />
  )
}
