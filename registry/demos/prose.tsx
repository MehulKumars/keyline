import { CodeBlock } from '@/components/ui/code-block'
import { Prose } from '@/components/ui/prose'

/** The parts an article uses most, in the larger reading size. */
export function Article() {
  return (
    <Prose size="lg">
      <p>
        A lock on a canal does one thing: it lets a boat change height without the water running away. The
        hard part is not the gates. It is knowing <a href="#levels">when both sides are level</a>, because a
        gate that opens a hand’s width too early will not close again.
      </p>
      <h2 id="levels">Reading the levels</h2>
      <p>
        We put a float on each side and compare them. The first version compared them exactly, which was
        wrong: water is never still, so the two numbers were never equal.
        <sup>
          <a href="#fn-1" id="ref-1" data-footnote-ref="">
            1
          </a>
        </sup>{' '}
        Now a gate may open when the difference stays under <code>12 mm</code> for four seconds.
      </p>
      <pre>
        <code>{`const level = Math.abs(above.mm - below.mm) < 12
if (level && since(level) > 4_000) gate.release()`}</code>
      </pre>
      <h3>What the keeper sees</h3>
      <ul>
        <li>The difference, in centimetres, as one large number</li>
        <li>
          Which paddles are open
          <ul>
            <li>Upper pair, by the bridge</li>
            <li>Lower pair, by the cottage</li>
          </ul>
        </li>
        <li>How long until the gate can move</li>
      </ul>
      <table>
        <thead>
          <tr>
            <th>Lock</th>
            <th>Rise</th>
            <th align="right">Time to fill</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Mill End</td>
            <td>2.1 m</td>
            <td align="right">6 min</td>
          </tr>
          <tr>
            <td>Withy Bed</td>
            <td>3.4 m</td>
            <td align="right">11 min</td>
          </tr>
          <tr>
            <td>Cooper’s</td>
            <td>1.8 m</td>
            <td align="right">5 min</td>
          </tr>
        </tbody>
      </table>
      <blockquote>
        <p>Never stand between the beam and the wall. The beam does not know you are there.</p>
      </blockquote>
      <p>
        That line is painted on every gate we have worked on. It is a better specification than most of the
        ones we were given.
      </p>
      <section data-footnotes="">
        <ol>
          <li id="fn-1">
            The floats also bob when a boat passes on the river outside, up to 40 mm.{' '}
            <a href="#ref-1" data-footnote-backref="" aria-label="Back to the text">
              ↩
            </a>
          </li>
        </ol>
      </section>
    </Prose>
  )
}

/** The normal size with a Code block inside, for docs and help pages. */
export function Guide() {
  return (
    <Prose>
      <h2>Run it on a schedule</h2>
      <p>
        Add a <code>schedule</code> to any job. Times are in the zone of the machine unless you say otherwise.
      </p>
      <CodeBlock
        filename="jobs/backup.ts"
        code={`export default job({
  schedule: 'every day at 03:20',
  zone: 'Asia/Kolkata',
  run: () => copy('/srv/photos', 'b2:photos'),
})`}
      />
      <ol>
        <li>Save the file. The watcher picks it up within a second.</li>
        <li>
          Check the next run with <code>jobs next backup</code>.
        </li>
        <li>
          Press <kbd>r</kbd> in the list to run it now.
        </li>
      </ol>
      <h3>When a run is missed</h3>
      <p>
        If the machine was asleep, the job runs <strong>once</strong> when it wakes, not once for every time
        it missed. Turn that off with <code>catchUp: false</code>.
      </p>
    </Prose>
  )
}
