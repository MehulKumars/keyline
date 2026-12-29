'use client'

import { useState } from 'react'
import { GroupedList, GroupedListItem, GroupedListSwitch } from '@/components/ui/grouped-list'
import { PhoneFrame } from '@/components/ui/safe-area'
import { ScreenHeader } from '@/components/ui/screen-header'

/** Settings of one device. Notes under a group say what its switches really do. */
export function HeatingSettings() {
  const [away, setAway] = useState(true)
  const [checking, setChecking] = useState(false)
  return (
    <PhoneFrame className="bg-sunken">
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <ScreenHeader title="Hallway heating" backLabel="Rooms" onBack={() => {}} className="bg-sunken" />
        <div className="grid gap-7 px-5 pb-12">
          <GroupedList note="Heating starts early enough to reach the day temperature at 06:30.">
            <GroupedListItem value="20.5°" onClick={() => {}}>
              Day
            </GroupedListItem>
            <GroupedListItem value="16°" onClick={() => {}}>
              Night
            </GroupedListItem>
            <GroupedListItem value="06:30 to 22:00" onClick={() => {}}>
              Day hours
            </GroupedListItem>
          </GroupedList>
          <GroupedList title="When nobody is home">
            <GroupedListSwitch
              checked={away}
              onCheckedChange={setAway}
              description="Two hours after the last phone leaves"
            >
              Turn down
            </GroupedListSwitch>
            <GroupedListSwitch defaultChecked={false} disabled={!away}>
              Tell me when it does
            </GroupedListSwitch>
          </GroupedList>
          <GroupedList title="Device" note="Removing it stops the schedule. The valve stays as it is.">
            <GroupedListItem value="82 percent">Battery</GroupedListItem>
            <GroupedListItem
              value={checking ? undefined : '4.1.2'}
              chevron={false}
              pending={checking}
              onClick={() => {
                setChecking(true)
                setTimeout(() => setChecking(false), 1600)
              }}
              description={checking ? 'Looking for a newer one' : 'Press to look for a newer one'}
            >
              Software
            </GroupedListItem>
            <GroupedListItem destructive chevron={false} onClick={() => {}}>
              Remove this device
            </GroupedListItem>
          </GroupedList>
        </div>
      </div>
    </PhoneFrame>
  )
}

/** Before the values are read, and with names that are longer than the row. */
export function LoadingAndLongText() {
  return (
    <div className="mx-auto grid w-full max-w-sm gap-7">
      <GroupedList title="Reading from the device" loading={3} />
      <GroupedList title="Long text">
        <GroupedListItem value="Upstairs landing and the small bathroom" onClick={() => {}}>
          Follows the temperature measured in
        </GroupedListItem>
        <GroupedListSwitch description="Opens the valve for five minutes every Monday so that it does not seize during the summer">
          Keep the valve moving
        </GroupedListSwitch>
      </GroupedList>
    </div>
  )
}
