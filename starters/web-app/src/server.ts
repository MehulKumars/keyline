/** The only file that pretends. Put calls to your own server here, the pages stay as they are. */
import { type Loan, loans, type settings, signIn } from './content'

const KEY = 'signed-in'
const wait = (ms = 500) => new Promise((done) => setTimeout(done, ms))

/** TODO: ask your server. This only remembers that somebody pressed the button. It protects nothing. */
export function signedIn(): boolean {
  try {
    return localStorage.getItem(KEY) !== null
  } catch {
    return false
  }
}

/** TODO: check the password. Return a message to show it under the field. */
export async function enter(email: string, password: string): Promise<string | undefined> {
  await wait()
  if (!password) return signIn.wrong
  try {
    localStorage.setItem(KEY, email)
  } catch {
    // Without storage the person signs in again next time.
  }
  return undefined
}

export function leave() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Nothing was stored.
  }
}

export async function loadLoans(): Promise<Loan[]> {
  await wait(300)
  return loans
}

/** Return a sentence when saving fails. */
export async function saveSettings(_values: typeof settings.saved): Promise<string | undefined> {
  await wait()
  return undefined
}
