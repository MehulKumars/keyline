import { Stat } from '@/components/ui/stat'

export function Revenue() {
  return (
    <Stat
      className="max-w-sm"
      label="Revenue this month"
      value="₹8,42,300"
      change={{ text: '12% up on February', direction: 'up', tone: 'good' }}
      data={[41, 44, 43, 52, 58, 55, 63, 70, 68, 79]}
    />
  )
}

export function BadNewsAndBigNumbers() {
  return (
    <div className="flex flex-wrap gap-12">
      <Stat
        label="Failed payments"
        value="37"
        change={{ text: '9 more than last week', direction: 'up', tone: 'bad' }}
      />
      <Stat
        label="Requests served"
        value="12,480,331,904"
        change={{ text: 'Same as yesterday', direction: 'flat' }}
      />
    </div>
  )
}
