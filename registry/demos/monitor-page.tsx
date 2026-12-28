import { MonitorPage } from '@/components/pages/monitor-page'

/** A brewery cellar. The numbers move every few seconds. Best in Chalkline, dark. */
export function BreweryCellar() {
  return <MonitorPage />
}

export function NoReadings() {
  return <MonitorPage state="error" />
}

export function Loading() {
  return <MonitorPage state="loading" />
}

export function NoTanks() {
  return <MonitorPage state="empty" />
}
