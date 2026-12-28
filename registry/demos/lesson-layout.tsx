import { Exercise } from '@/components/blocks/exercise'
import { LessonLayout } from '@/components/blocks/lesson-layout'
import { Prose } from '@/components/ui/prose'

const outline = [
  {
    title: 'Hearing it',
    lessons: [
      { title: 'High, low, and how far apart', href: '#1', state: 'done' as const, length: '6 min' },
      { title: 'Steps and half steps', href: '#2', state: 'done' as const, length: '9 min' },
      { title: 'Why some notes rub', href: '#3', state: 'current' as const, length: '7 min' },
    ],
  },
  {
    title: 'Three notes at once',
    lessons: [
      { title: 'Major and minor', href: '#4', state: 'open' as const, length: '8 min' },
      { title: 'Turning a chord upside down', href: '#5', state: 'open' as const, length: '8 min' },
      { title: 'Four chords, a hundred songs', href: '#6', state: 'locked' as const, length: '12 min' },
    ],
  },
]

/** A music course with a question beside the text. On a phone the lessons are behind the menu button. */
export function MusicCourse() {
  return (
    <LessonLayout
      course={{ title: 'Harmony by ear', href: '#course' }}
      outline={outline}
      title="Why some notes rub"
      goal="After this you can hear, without a piano, whether two notes will sit still or pull."
      previous={{ title: 'Steps and half steps', href: '#2' }}
      next={{ title: 'Major and minor', href: '#4' }}
      aside={
        <Exercise
          question={{
            id: 'rub',
            kind: 'choice',
            question: 'Which pair pulls hardest?',
            options: [
              {
                id: 'octave',
                label: 'C and the next C',
                why: 'Those two agree so well they sound like one note.',
              },
              {
                id: 'fifth',
                label: 'C and G',
                why: 'Three waves against two. That is nearly as calm as it gets.',
              },
              { id: 'half', label: 'C and C sharp' },
            ],
            answer: 'half',
            hint: 'Look for the pair whose waves almost line up, but never do.',
            explanation:
              'Half a step apart, the waves drift in and out of time, and you hear that as a slow beat.',
          }}
        />
      }
    >
      <Prose>
        <p>
          A note is air moving back and forth at a steady speed. Play two together, and your ear gets both
          movements at once. When one goes three times for every two of the other, they meet often, and it
          sounds calm.
        </p>
        <h2>When they nearly meet</h2>
        <p>
          Move one of them a little. Now they meet once, drift apart, and take a long time to meet again. You
          hear the drift as a wobble, called a <strong>beat</strong>.
        </p>
        <ul>
          <li>Slow beats, under four a second, sound like a warm organ.</li>
          <li>Faster ones sound rough.</li>
          <li>Very fast ones stop being a wobble and become two separate notes.</li>
        </ul>
        <p>Rough is not wrong. A tune that never pulls has nowhere to go.</p>
      </Prose>
    </LessonLayout>
  )
}
