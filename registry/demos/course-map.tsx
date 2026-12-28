import { CourseMap, type CourseTopic } from '@/components/blocks/course-map'

const topics: CourseTopic[] = [
  { id: 'values', title: 'Values and names', href: '#values', state: 'done', length: '5 lessons' },
  {
    id: 'if',
    title: 'Yes or no questions',
    href: '#if',
    state: 'done',
    length: '4 lessons',
    needs: ['values'],
  },
  { id: 'lists', title: 'Lists', href: '#lists', state: 'done', length: '6 lessons', needs: ['values'] },
  {
    id: 'loops',
    title: 'Doing it again',
    href: '#loops',
    state: 'current',
    length: '7 lessons',
    needs: ['if', 'lists'],
  },
  {
    id: 'dicts',
    title: 'Looking things up',
    href: '#dicts',
    state: 'open',
    length: '5 lessons',
    needs: ['lists'],
  },
  {
    id: 'functions',
    title: 'Your own commands',
    href: '#functions',
    state: 'locked',
    length: '8 lessons',
    needs: ['loops'],
  },
  {
    id: 'files',
    title: 'Reading files',
    href: '#files',
    state: 'locked',
    length: '4 lessons',
    needs: ['loops', 'dicts'],
  },
  {
    id: 'project',
    title: 'Project: a budget from your bank file',
    href: '#project',
    state: 'locked',
    length: 'About 6 hours',
    needs: ['functions', 'files'],
  },
]

/** A first Python course. Make the window narrow to see it as a list. */
export function PythonFromZero() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <CourseMap topics={topics} label="Python from zero" />
    </div>
  )
}
