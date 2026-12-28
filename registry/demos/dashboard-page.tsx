import { DashboardPage } from '@/components/pages/dashboard-page'
import { toast } from '@/components/ui/toast'

const add = () => toast('The form for a new job opens here')

/** Run a job now, open one from the table, or press Ctrl K and type its name. */
export function ScheduledJobs() {
  return <DashboardPage onAddJob={add} />
}

export function Loading() {
  return <DashboardPage state="loading" />
}

export function FirstVisit() {
  return <DashboardPage state="empty" onAddJob={add} />
}

export function CannotReachServer() {
  return <DashboardPage state="error" />
}
