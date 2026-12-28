import { AnnouncementBar } from '@/components/blocks/announcement-bar'

export function CanBeClosed() {
  return (
    <AnnouncementBar
      remember="late-hours"
      link={{ label: 'See the opening hours', href: '#hours' }}
      key="late-hours"
    >
      We are open until 1am on weekdays from February.
    </AnnouncementBar>
  )
}

export function AlwaysThere() {
  return (
    <AnnouncementBar link={{ label: 'How to move your data', href: '#move' }}>
      Version 1 stops syncing on 30 June. Version 2 reads the same files, so moving takes a few minutes.
    </AnnouncementBar>
  )
}
