declare const process: { env: { NODE_ENV?: string } }

/**
 * The sentence for a button whose handler was left out. It never claims that something worked. In development
 * it names the missing prop, on a live site it only says that nothing happened.
 */
export function unwired(part: string, prop: string) {
  if (process.env.NODE_ENV === 'production') return 'This does not work yet, so nothing was sent or saved.'
  const message = `${part} got no ${prop}, so nothing was sent or saved. Pass ${prop} to make this work.`
  console.warn(message)
  return message
}
