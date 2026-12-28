import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router'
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
  const [inside, setInside] = useState(signedIn)
  const [loans, setLoans] = useState<Loan[] | null>(null)

  useEffect(() => {
    if (inside) loadLoans().then(setLoans)
  }, [inside])

  /** Takes a thing back. The list and the overview change with it. */
  const takeBack = (id: string) =>
    setLoans((now) => now?.map((l) => (l.id === id ? { ...l, state: 'back' as const } : l)) ?? null)

  return (
    <>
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
    </>
  )
}
