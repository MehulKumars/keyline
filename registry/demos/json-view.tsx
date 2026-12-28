import { JsonView } from '@/components/ui/json-view'

const booking = {
  id: 'bkg_7Qm2xT',
  status: 'arrived',
  boat: { name: 'Marigold', length_m: 9.4, draught_m: 1.6, flag: 'IE' },
  berth: { harbour: 'falmouth', number: 23, shore_power: true },
  nights: [
    { date: '2026-11-14', price: 3200, paid: true },
    { date: '2026-11-15', price: 3200, paid: false },
  ],
  extras: [],
  note: 'Arrives after dark, please leave the light on pontoon C lit. The skipper has asked twice whether the fuel dock is open on Sundays: it is, from 9 to 12, but only for diesel. If the wind is over 30 knots from the east, move them to berth 31.',
  cancelled_at: null,
  'x-request-id': '01JD3Q8M5W',
}

export function Webhook() {
  return <JsonView className="max-w-2xl" name="booking" value={booking} />
}

const readings = {
  station: 'Newlyn',
  unit: 'm',
  readings: Array.from({ length: 1440 }, (_, i) => ({
    minute: i,
    height: Math.round((3.1 + 2.2 * Math.sin((i / 745) * Math.PI * 2)) * 100) / 100,
  })),
}

export function LargeAnswer() {
  return <JsonView className="max-w-2xl" name="tides" value={readings} />
}

export function Small() {
  return (
    <JsonView
      className="max-w-sm"
      name="limits"
      searchable={false}
      value={{ requests: 1200, per: 'minute', burst: true }}
    />
  )
}
