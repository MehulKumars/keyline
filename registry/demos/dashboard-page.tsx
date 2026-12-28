import { DashboardPage } from '@/components/pages/dashboard-page'

/** Run a job now, open one from the table, or press Ctrl K and type its name. */
export function ScheduledJobs() {
  return <DashboardPage />
}

export function Loading() {
  return <DashboardPage state="loading" />
}

export function FirstVisit() {
  return <DashboardPage state="empty" />
}

export function CannotReachServer() {
  return <DashboardPage state="error" />
}
