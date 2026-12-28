import { type MouseEvent, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useNavigate } from 'react-router'
import { Toaster } from '@/components/ui/toast'
import { Shell } from './app/shell'
import type { Loan } from './content'
import { Dashboard } from './pages/dashboard'
import { LoanPage } from './pages/loan'
import { Loans } from './pages/loans'
import { Missing } from './pages/missing'
import { Settings } from './pages/settings'
import { SignInPage } from './pages/sign-in'
import { leave, loadLoans, signedIn } from './server'

export function App() {
  const navigate = useNavigate()
  const [inside, setInside] = useState(signedIn)
  const [loans, setLoans] = useState<Loan[] | null>(null)

  useEffect(() => {
    if (inside) loadLoans().then(setLoans)
  }, [inside])

  /** Takes a thing back. The list and the overview change with it. */
  const takeBack = (id: string) =>
    setLoans((now) => now?.map((l) => (l.id === id ? { ...l, state: 'back' as const } : l)) ?? null)

  /** The parts use plain links. Those that stay in the app change the page without loading it again. */
  const follow = (e: MouseEvent) => {
    const link = (e.target as Element).closest('a')
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
      return
    if (link.origin !== location.origin || link.target || link.hasAttribute('download')) return
    e.preventDefault()
    navigate(link.pathname + link.search + link.hash)
  }

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions lint/a11y/useKeyWithClickEvents: Enter on a link is a click too
    <div onClick={follow}>
      {inside ? (
        <Routes>
          <Route
            element={
              <Shell
                loans={loans}
                onLeave={() => {
                  leave()
                  setInside(false)
                }}
              />
            }
          >
            <Route path="/" element={<Dashboard loans={loans} takeBack={takeBack} />} />
            <Route path="/loans" element={<Loans loans={loans} takeBack={takeBack} />} />
            <Route path="/loans/:id" element={<LoanPage loans={loans} takeBack={takeBack} />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/sign-in" element={<Navigate to="/" replace />} />
            <Route path="*" element={<Missing />} />
          </Route>
        </Routes>
      ) : (
        <SignInPage onEnter={() => setInside(true)} />
      )}
      <Toaster />
    </div>
  )
}
