import { useState } from 'react'
import { SetupChecklist } from '@/components/blocks/setup-checklist'
import { Button } from '@/components/ui/button'

/** Use a button: the task is ticked and the next one opens. */
export function NewWorkshop() {
  const [done, setDone] = useState(['hours', 'prices'])
  const [away, setAway] = useState(false)
  const task = (id: string, title: string, description: string, action: string) => ({
    id,
    title,
    description,
    done: done.includes(id),
    action: (
      <Button size="sm" onClick={() => setDone([...done, id])}>
        {action}
      </Button>
    ),
  })
  if (away)
    return (
      <Button variant="outline" onClick={() => setAway(false)}>
        Show the set-up list
      </Button>
    )
  return (
    <SetupChecklist
      title="Get the workshop ready"
      finished="The workshop is ready"
      onDismiss={() => setAway(true)}
      tasks={[
        task('hours', 'Set your opening hours', '', 'Set hours'),
        task('prices', 'Add your price list', '', 'Add prices'),
        task(
          'job',
          'Take in the first bike',
          'Try it with your own bike. You can print the ticket and delete it afterwards.',
          'Take in a bike',
        ),
        task('team', 'Invite the others', 'Mechanics see their own jobs on their phones.', 'Invite people'),
        task(
          'texts',
          'Check the text customers get',
          'Read it once before it goes out. It takes a minute.',
          'Read the text',
        ),
      ]}
    />
  )
}
