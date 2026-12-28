import type { Email, Sender } from './render.ts'

/** Everything the four emails say that is not the same for everyone. Pass your own with --data. */
export interface EmailData {
  sender: Sender
  code: { code: string; minutes: number; device: string }
  welcome: { first: string; href: string; steps: string[]; help: string }
  receipt: {
    number: string
    paid: string
    how: string
    lines: { label: string; note?: string; value: string }[]
    tax: { label: string; value: string }[]
    total: string
    href: string
  }
  week: {
    range: string
    headline: string
    firings: { label: string; value: number; max: number }[]
    unit: string
    facts: { label: string; value: string }[]
    href: string
    stop: string
  }
}

export const sample: EmailData = {
  sender: { name: 'Kiln Queue', url: 'https://example.com', address: 'Example Street 12, 9000 Ghent' },
  code: { code: '482913', minutes: 10, device: 'Firefox on Linux' },
  welcome: {
    first: 'Add your kiln: its name, how many shelves it has, and how hot it goes.',
    href: 'https://example.com/kilns/new',
    steps: [
      'After that, plan one firing and take a shelf in it yourself, to see what members see.',
      'Then invite the others. They only need an email address.',
    ],
    help: 'Stuck? Answer this email. A person reads it.',
  },
  receipt: {
    number: 'KQ 2026-0148',
    paid: '9 December 2026',
    how: 'card ending in 0000',
    lines: [
      { label: 'Studio plan', note: '1 December 2026 to 30 November 2027', value: '€180.00' },
      { label: 'Temperature sensor', note: '2 at €46.50', value: '€93.00' },
    ],
    tax: [{ label: 'VAT 21%', value: '€57.33' }],
    total: '€330.33',
    href: 'https://example.com/invoices/kq-2026-0148',
  },
  week: {
    range: '21 to 27 December',
    headline: 'Three firings, and the Friday one has room',
    unit: 'shelves',
    firings: [
      { label: 'Tuesday, bisque', value: 6, max: 6 },
      { label: 'Wednesday, glaze', value: 5, max: 6 },
      { label: 'Next Friday, glaze', value: 2, max: 6 },
    ],
    facts: [
      { label: 'Members who fired something', value: '9' },
      { label: 'Still to be paid by members', value: '€42.50' },
    ],
    href: 'https://example.com/calendar',
    stop: 'https://example.com/settings/email',
  },
}

export const templates = {
  'sign-in-code': ({ sender, code }: EmailData): Email => ({
    subject: `${code.code} is your ${sender.name} code`,
    preview: `It works for ${code.minutes} minutes.`,
    blocks: [
      { type: 'heading', text: 'Your sign-in code' },
      { type: 'code', text: code.code },
      {
        type: 'text',
        text: `Type it where you were signing in. It works once, for ${code.minutes} minutes.`,
      },
      {
        type: 'text',
        quiet: true,
        text: `Asked for from ${code.device}. Was that not you? Then do nothing: without this code nobody gets in. Never read it out to anyone, also not to us.`,
      },
    ],
    why: 'You get this because someone typed your address on our sign-in page.',
  }),
  welcome: ({ sender, welcome }: EmailData): Email => ({
    subject: `Your studio on ${sender.name} is ready`,
    preview: 'One thing to do first. It takes about two minutes.',
    blocks: [
      { type: 'heading', text: 'Your studio is ready' },
      { type: 'text', text: welcome.first },
      { type: 'button', text: 'Add your kiln', href: welcome.href },
      ...welcome.steps.map((text) => ({ type: 'text' as const, text })),
      { type: 'text', quiet: true, text: welcome.help },
    ],
    why: 'You get this once, because you opened a studio.',
  }),
  receipt: ({ receipt: r }: EmailData): Email => ({
    subject: `Receipt for ${r.total}, ${r.number}`,
    preview: `Paid on ${r.paid} by ${r.how}.`,
    blocks: [
      { type: 'heading', text: `You paid ${r.total}` },
      { type: 'text', text: `On ${r.paid}, by ${r.how}. Invoice ${r.number}.` },
      { type: 'rows', rows: [...r.lines, ...r.tax, { label: 'Paid', value: r.total, strong: true }] },
      { type: 'button', text: 'Open the invoice', href: r.href },
      { type: 'text', quiet: true, text: 'Does something look wrong? Answer this email within 30 days.' },
    ],
    why: 'You get this because a payment was made for your studio.',
  }),
  'weekly-summary': ({ week: w }: EmailData): Email => ({
    subject: `Your kiln, ${w.range}`,
    preview: w.headline,
    blocks: [
      { type: 'heading', text: w.headline },
      { type: 'bars', unit: w.unit, bars: w.firings },
      { type: 'rows', rows: w.facts },
      { type: 'button', text: 'Open the calendar', href: w.href },
    ],
    why: 'You get this every Monday, because you run a kiln.',
    stop: { text: 'Stop the weekly email', href: w.stop },
  }),
} satisfies Record<string, (data: EmailData) => Email>

export type TemplateName = keyof typeof templates
