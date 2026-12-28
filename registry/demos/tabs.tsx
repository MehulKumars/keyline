import { Tabs, TabsList, TabsPanel, TabsTab } from '@/components/ui/tabs'

export function ProjectSections() {
  return (
    <Tabs defaultValue="pages">
      <TabsList>
        <TabsTab value="pages">Pages</TabsTab>
        <TabsTab value="uploads">Uploads</TabsTab>
        <TabsTab value="people">People</TabsTab>
        <TabsTab value="billing" disabled>
          Billing
        </TabsTab>
      </TabsList>
      <TabsPanel value="pages">14 pages, the last one edited this morning.</TabsPanel>
      <TabsPanel value="uploads">32 files, 180 MB in all.</TabsPanel>
      <TabsPanel value="people">Four people can edit this project.</TabsPanel>
    </Tabs>
  )
}

export function ViewSwitch() {
  return (
    <Tabs defaultValue="week">
      <TabsList variant="pill">
        <TabsTab value="day">Day</TabsTab>
        <TabsTab value="week">Week</TabsTab>
        <TabsTab value="month">Month</TabsTab>
      </TabsList>
      <TabsPanel value="day">Three bookings today.</TabsPanel>
      <TabsPanel value="week">Nineteen bookings this week.</TabsPanel>
      <TabsPanel value="month">Seventy bookings this month.</TabsPanel>
    </Tabs>
  )
}
