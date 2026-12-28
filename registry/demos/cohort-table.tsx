import { CohortTable } from '@/components/ui/cohort-table'

export function VegetableBoxes() {
  return (
    <CohortTable
      className="max-w-3xl"
      label="Vegetable box customers still ordering"
      unit="customers"
      period="Month"
      cohorts={[
        { name: 'June 2026', size: 184, kept: [184, 121, 98, 90, 86, 83] },
        { name: 'July 2026', size: 212, kept: [212, 134, 104, 95, 89] },
        { name: 'August 2026', size: 97, kept: [97, 41, 22, 16] },
        { name: 'September 2026', size: 240, kept: [240, 182, 160] },
        { name: 'October 2026', size: 268, kept: [268, 207] },
        { name: 'November 2026', size: 251, kept: [251] },
      ]}
    />
  )
}
