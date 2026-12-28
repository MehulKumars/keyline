import { ContactPage } from '@/components/pages/contact-page'

const wait = () => new Promise<void>((done) => setTimeout(done, 900))

/** Opened from a bill. Send it empty to see the errors, or pick another need. */
export function FromABill() {
  return <ContactPage about="bill" onSend={wait} />
}

/** As it opens from the footer: nothing chosen yet. */
export function NothingChosen() {
  return <ContactPage onSend={wait} />
}

/** The urgent case has no form, only a phone number. */
export function Urgent() {
  return <ContactPage about="hot" />
}
