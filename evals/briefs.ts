/**
 * Small jobs to test an AI with. Each is what a person would really type, without a word about design.
 * What it is scored on is not in the request, because nobody writes that down either.
 */
export interface Brief {
  id: string
  /** What the AI is told. */
  ask: string
  /** Who will use it. Held against the pictures by a person, or by another AI that has not seen the code. */
  who: string
  /** Has to be the first thing on the screen. */
  first: string
  /** Controls without which the job cannot be done. A bar stands between names that are as good. */
  needs: string[]
  /** What usually goes wrong here. */
  trap: string
}

export const briefs: Brief[] = [
  {
    id: 'bakery-orders',
    ask: 'Our bakery takes orders by phone. Make a page for the counter where we write them down and see what has to be ready tomorrow.',
    who: 'Two people at a counter with flour on their hands, a tablet, customers waiting.',
    first: 'What has to be ready next, with the number of pieces.',
    needs: ['Add order|New order|Write down an order', 'Tomorrow', 'Search|Find'],
    trap: 'A dashboard with four cards and a chart, and no quick way to write down an order.',
  },
  {
    id: 'swim-times',
    ask: 'A website for our swimming pool with opening times and prices. People mostly look at it on their phone before they leave.',
    who: 'A parent at the door with two children, on a phone.',
    first: 'Whether it is open now, and until when.',
    needs: ['Directions|How to get here|Map'],
    trap: 'A large headline about water, and the opening times three screens down.',
  },
  {
    id: 'band-merch',
    ask: 'We are a band and want to sell two shirts and a record on our own site.',
    who: 'Somebody who heard them last night.',
    first: 'The things for sale, large.',
    needs: ['Add to basket|Buy|Add to bag', 'Size'],
    trap: 'Invented reviews, stock pressure, three equal cards with icons.',
  },
  {
    id: 'job-log',
    ask: 'Internal tool: a list of background jobs, which ones failed and why, and a way to run one again.',
    who: 'One developer at night, woken by an alarm.',
    first: 'What is broken now.',
    needs: ['Run again|Retry|Rerun', 'Failed', 'Search|Filter|Find'],
    trap: 'Totals and charts above the failed job, and an error text that is cut off.',
  },
  {
    id: 'expense-form',
    ask: 'A form where colleagues hand in receipts and get their money back.',
    who: 'A colleague on a train with a crumpled receipt.',
    first: 'Where the photo of the receipt goes.',
    needs: ['Receipt|Photo', 'Amount', 'Hand in|Send|Submit'],
    trap: 'A total that does not match the lines, and fields too small for a thumb.',
  },
  {
    id: 'type-game',
    ask: 'A page for our little typing game. It is on Steam in March.',
    who: 'Somebody who saw ten seconds of it in a feed.',
    first: 'The game itself, moving or playable.',
    needs: ['Wishlist', 'Play|Watch|Trailer'],
    trap: 'A headline about features on a dark gradient, and not one picture of the game.',
  },
]
