import { type ComponentType, Suspense, use } from 'react'
import { useLocation } from 'react-router'

type DemoModule = Record<string, ComponentType>
const files = import.meta.glob<DemoModule>('../../../registry/demos/*.tsx')
const cache = new Map<string, Promise<DemoModule | null>>()

function load(name: string) {
  const key = `../../../registry/demos/${name}.tsx`
  if (!cache.has(name)) cache.set(name, files[key]?.() ?? Promise.resolve(null))
  return cache.get(name) as Promise<DemoModule | null>
}

function Demos({ name, only }: { name: string; only: string | null }) {
  const mod = use(load(name))
  if (!mod) return <p>No demo called {name}.</p>
  const list = Object.entries(mod).filter(([k]) => !only || k === only)
  const params = new URLSearchParams(useLocation().search)
  const full = params.has('full')
  return list.map(([key, Demo]) => (
    <section key={key} data-demo={key} className={full ? '' : 'p-8'}>
      <Demo />
    </section>
  ))
}

/**
 * A bare page for looking at one part while building it.
 * /bench/button?theme=lino&mode=dark&demo=Variants&full
 */
export function Bench() {
  const { pathname, search } = useLocation()
  const params = new URLSearchParams(search)
  const name = pathname.split('/bench/')[1]?.replace(/\/$/, '') || 'button'
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = params.get('theme') ?? 'primer'
    document.documentElement.classList.toggle('dark', params.get('mode') === 'dark')
  }
  return (
    <Suspense fallback={null}>
      <Demos name={name} only={params.get('demo')} />
    </Suspense>
  )
}
