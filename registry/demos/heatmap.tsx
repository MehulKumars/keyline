import { Heatmap } from '@/components/ui/heatmap'

const data = Array.from({ length: 182 }, (_, i) => ({
  date: new Date(Date.UTC(2026, 8, 28) + i * 86_400_000).toISOString().slice(0, 10),
  value: (i * 7) % 7 === 0 && i % 6 === 0 ? 0 : (i * 37 + (i % 11) * 5) % 13,
}))

export function HalfYear() {
  return <Heatmap label="Commits in the last six months" unit="commits" data={data} />
}
