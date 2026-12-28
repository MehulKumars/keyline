import { describe, expect, it } from 'vitest'
import { basketTotal } from '@/components/blocks/basket'
import { invoiceTotals } from '@/components/blocks/invoice'
import { addUp, money, percentOf, toMinor } from '@/lib/money'

describe('sums in whole cents', () => {
  it('rounds half a cent up, for charges and for credits', () => {
    expect(toMinor(0.25 * 8.54, 'EUR')).toBe(214)
    expect(toMinor(-0.25 * 8.54, 'EUR')).toBe(-214)
    expect(percentOf(2150, 21)).toBe(452)
  })

  it('knows currencies without and with three decimals', () => {
    expect(toMinor(1200, 'JPY')).toBe(1200)
    expect(toMinor(1.2345, 'KWD')).toBe(1235)
    expect(money(1.235, 'KWD', 'en')).toContain('1.235')
  })

  it('adds what binary numbers cannot', () => {
    expect(addUp([0.1, 0.2], 'EUR')).toBe(0.3)
    const lines = [{ id: 'a', name: 'Screw', price: 1.1, quantity: 3 }]
    expect(basketTotal(lines, 'EUR')).toBe(3.3)
  })

  it('writes the right cent on an invoice', () => {
    expect(invoiceTotals([{ quantity: 0.25, price: 8.54, tax: 0 }]).total).toBe(2.14)
    expect(invoiceTotals([{ quantity: 1, price: 21.5, tax: 21 }])).toEqual({
      net: 21.5,
      taxes: [{ rate: 21, base: 21.5, amount: 4.52 }],
      total: 26.02,
    })
  })
})
