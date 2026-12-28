/** Digits after the point: 2 for EUR, 0 for JPY, 3 for KWD. */
const digits = (currency: string) =>
  new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2

/** Half goes up, away from zero. The noise a product such as 0.25 * 8.54 has in binary is taken out first. */
const whole = (n: number) => Math.sign(n) * Math.round(Number(Math.abs(n).toFixed(6)))

/**
 * An amount as a whole number of the smallest coin: 8.54 euros are 854. Add these up and turn the sum back
 * with `fromMinor`. Adding the amounts themselves goes wrong, because 0.1 + 0.2 is not 0.3.
 */
export const toMinor = (amount: number, currency = 'INR') => whole(amount * 10 ** digits(currency))
export const fromMinor = (minor: number, currency = 'INR') => minor / 10 ** digits(currency)
/** A share of an amount in smallest coins, such as tax, rounded to whole ones. */
export const percentOf = (minor: number, percent: number) => whole((minor * percent) / 100)

/** The sum of some amounts, added up in whole coins. */
export const addUp = (amounts: number[], currency = 'INR') =>
  fromMinor(
    amounts.reduce((sum, amount) => sum + toMinor(amount, currency), 0),
    currency,
  )

/** A price in the way its country writes it. Whole amounts lose their empty decimals: ₹480, £4.50. */
export function money(amount: number, currency = 'INR', locale = 'en-IN') {
  const most = digits(currency)
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : most,
    maximumFractionDigits: most,
  }).format(amount)
}
