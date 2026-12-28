import { PrinterIcon } from '@phosphor-icons/react'
import { Invoice, type InvoiceProps } from '@/components/blocks/invoice'
import { Button } from '@/components/ui/button'

const print = (
  <Button variant="outline" onClick={() => window.print()}>
    <PrinterIcon />
    Print or save as PDF
  </Button>
)

const base: InvoiceProps = {
  number: 'KQ 2026-0148',
  issued: '2026-12-01',
  due: '2026-12-15',
  from: {
    name: 'Kiln Queue',
    address: ['Example Street 12', '9000 Ghent', 'Belgium'],
    taxId: 'BE 0000.000.000',
  },
  to: {
    name: 'Pottery studio',
    address: ['Sample Quay 4', '2000 Antwerp', 'Belgium'],
    taxId: 'BE 0111.111.111',
  },
  lines: [
    { what: 'Studio plan', detail: '1 December 2026 to 30 November 2027', quantity: 1, price: 180, tax: 21 },
    { what: 'Temperature sensor', detail: 'With a two metre probe', quantity: 2, price: 46.5, tax: 21 },
    { what: 'Printed firing log', detail: 'Book, 120 pages', quantity: 3, price: 11.9, tax: 6 },
  ],
}

/** Open, with two tax rates and the account to pay to. */
export function ToPay() {
  return (
    <Invoice
      {...base}
      payTo={[
        { label: 'IBAN', value: 'BE00 0000 0000 0000' },
        { label: 'Reference', value: 'KQ 2026-0148' },
      ]}
      actions={
        <>
          <Button>Pay by card</Button>
          {print}
        </>
      }
      note="Please put the reference in your transfer, or we cannot tell whose it is."
    />
  )
}

/** The same one after the money arrived. */
export function Paid() {
  return <Invoice {...base} paid="2026-12-09" actions={print} note="Thank you. Keep this for your books." />
}

/** Reverse charge to another country, and late. */
export function Overdue() {
  return (
    <Invoice
      {...base}
      number="KQ 2026-0131"
      issued="2026-11-03"
      due="2026-11-17"
      overdue
      lines={[{ what: 'Studio plan', detail: 'November 2026', quantity: 1, price: 18, tax: 0 }]}
      payTo={[{ label: 'IBAN', value: 'BE00 0000 0000 0000' }]}
      actions={<Button>Pay by card</Button>}
      note="VAT reverse charge: the customer accounts for the VAT."
    />
  )
}
