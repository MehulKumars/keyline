import { CaseSection } from '@/components/blocks/case-section'
import { Button } from '@/components/ui/button'

const cost = [
  ['Flour, rye', '12 kg', '14.40'],
  ['Butter', '3 kg', '27.00'],
  ['Eggs', '60', '16.20'],
] as const

function OrderBefore() {
  return (
    <div className="h-80 bg-sunken p-6 text-sm">
      <p>ORDER_2291 / STATUS: 3</p>
      <table className="mt-3 w-full border bg-background text-left">
        <tbody>
          {cost.map(([what, n, sum]) => (
            <tr key={what}>
              <td className="border p-1">{what}</td>
              <td className="border p-1">{n}</td>
              <td className="border p-1">{sum}</td>
              <td className="border p-1">0</td>
              <td className="border p-1">N</td>
              <td className="border p-1">EDIT DEL COPY</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3">VAT_INCL=1 DLV=TUE RT=04</p>
      <p>SAVE / SAVE+PRINT / SAVE+MAIL / CANCEL</p>
    </div>
  )
}

function OrderAfter() {
  return (
    <div className="h-80 bg-brand-soft p-6">
      <div className="mx-auto max-w-sm rounded-xl bg-popover p-5 text-popover-foreground shadow-md">
        <p className="font-semibold">Tuesday, before six</p>
        <ul className="mt-2 divide-y text-sm">
          {cost.map(([what, n]) => (
            <li key={what} className="flex justify-between py-2">
              <span>{what}</span>
              <span className="text-muted-foreground tabular-nums">{n}</span>
            </li>
          ))}
        </ul>
        <Button className="mt-3 w-full" tabIndex={-1}>
          Send the order
        </Button>
      </div>
    </div>
  )
}

/** Drag the line. The same order, before and after. */
export function BakeryOrder() {
  return (
    <div className="px-4 py-14 sm:px-6">
      <CaseSection
        title="Ordering flour with wet hands"
        problem="The baker orders at four in the morning, standing, with dough on her fingers. The old screen had eleven buttons and asked for a route number."
        decision="One order, one button. Prices and routes moved to the evening screen, where someone sits down with a coffee."
        result="The order now fits on one phone screen. The route number is still there, and nobody has had to type it since."
        compare={{ before: <OrderBefore />, after: <OrderAfter />, beforeLabel: '2024', afterLabel: '2026' }}
        caption="Drag the line, or move it with the arrow keys."
      />
    </div>
  )
}
