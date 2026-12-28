export interface CodeCase {
  /** What should come out, as a sentence: "An empty basket costs 0." */
  say: string
  args: unknown[]
  want: unknown
}

export interface RunCodeOptions {
  /** The function the person was asked to write. */
  name: string
  cases: CodeCase[]
  /** Milliseconds before a loop without an end is stopped. */
  limit?: number
}

export interface RunCodeResult {
  checks: { say: string; pass: boolean; got?: string }[]
  error?: { say: string; line?: number }
}

type Answer = { same: boolean; shown: string | null; thrown?: string }

// Runs inside the worker, after the person's own code, so their line 1 stays line 1.
const probe = (name: string) => `
;self.onmessage = (event) => {
  const text = (value) => JSON.stringify(value)
  if (typeof ${name} !== 'function') return self.postMessage('missing')
  self.postMessage(event.data.map(({ args, want }) => {
    try {
      const value = ${name}(...JSON.parse(args))
      const shown = text(value)
      return { same: shown === want, shown: shown === undefined ? null : shown }
    } catch (problem) {
      return { same: false, shown: null, thrown: String(problem && problem.message || problem) }
    }
  }))
}`

/**
 * Runs JavaScript a person typed, in a worker of its own that is thrown away afterwards.
 * It cannot touch the page and it is stopped when it does not come to an end.
 * It is meant for people running their own code. For code by others, use a sandboxed frame.
 */
export function runCode(code: string, { name, cases, limit = 2000 }: RunCodeOptions): Promise<RunCodeResult> {
  return new Promise((done) => {
    const url = URL.createObjectURL(new Blob([code, probe(name)], { type: 'text/javascript' }))
    const worker = new Worker(url)
    const finish = (result: RunCodeResult) => {
      clearTimeout(timer)
      worker.terminate()
      URL.revokeObjectURL(url)
      done(result)
    }
    const timer = setTimeout(
      () =>
        finish({
          checks: [],
          error: { say: 'It was still running and had to be stopped. Is there a loop that never ends?' },
        }),
      limit,
    )
    worker.onerror = (e) => {
      e.preventDefault()
      const say = (e.message || 'The code could not be read.').replace(/^Uncaught (\w*Error: )?/, '')
      // A line after the end of the code is ours, not theirs.
      const line = e.lineno > 0 && e.lineno <= code.split('\n').length ? e.lineno : undefined
      finish({ checks: [], error: { say: /[.?!]$/.test(say) ? say : `${say}.`, line } })
    }
    worker.onmessage = (e: MessageEvent<Answer[] | 'missing'>) => {
      const answers = e.data
      if (answers === 'missing') {
        finish({
          checks: [],
          error: { say: `There is no function called ${name}. Did its name change by accident?` },
        })
        return
      }
      finish({
        checks: cases.map(({ say }, i) => {
          const a = answers[i]
          const got = a?.thrown
            ? `Your function stopped: ${a.thrown}.`
            : a?.shown
              ? `Your function gave ${a.shown}.`
              : 'Nothing came back. Does your function return something?'
          return { say, pass: a?.same ?? false, got }
        }),
      })
    }
    worker.postMessage(cases.map((c) => ({ args: JSON.stringify(c.args), want: JSON.stringify(c.want) })))
  })
}
