import { themes } from '@tokens/themes'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/cn'
import { Command } from '../code'
import { Footer } from '../footer'
import { titleFor } from '../lib/head'
import { useTitle } from '../lib/hooks'
import { setLook, useLook } from '../lib/theme'
import { screens } from '../themes/screens'

/** Every theme, each at work on the kind of product it was made for. */
export default function ThemesPage() {
  useTitle(titleFor.themes)
  const { theme } = useLook()
  return (
    <>
      <main id="main" className="mx-auto w-full max-w-6xl px-4 pt-10 pb-32 sm:px-6 sm:pt-14">
        <h1 className="type-display max-w-[20ch] text-4xl">Pick a flavour by where it will be used</h1>
        {themes.map((t) => {
          const Screen = screens[t.id]
          return (
            <section
              key={t.id}
              id={t.id}
              aria-labelledby={`${t.id}-name`}
              className="mt-20 first-of-type:mt-12"
            >
              <div className="grid items-start gap-x-12 gap-y-4 md:grid-cols-[13rem_1fr_auto]">
                <h2 id={`${t.id}-name`} data-theme={t.id} className="type-display text-3xl text-foreground!">
                  {t.title}
                </h2>
                <div className="max-w-[58ch]">
                  <p>{t.look}</p>
                  <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                    <dt className="font-medium">Good for</dt>
                    <dd className="text-muted-foreground">{t.goodFor}</dd>
                    <dt className="font-medium">Not for</dt>
                    <dd className="text-muted-foreground">{t.notFor}</dd>
                  </dl>
                </div>
                <Button
                  variant={theme === t.id ? 'soft' : 'outline'}
                  aria-pressed={theme === t.id}
                  onClick={() => setLook({ theme: t.id })}
                  className="justify-self-start"
                >
                  {theme === t.id ? 'On this page' : `Use ${t.title} here`}
                </Button>
              </div>
              <div
                data-theme={t.id}
                className={cn(
                  'mt-6 overflow-hidden rounded-xl bg-background font-sans text-base text-foreground shadow-[0_0_0_1px_var(--border-strong)]',
                  t.leads === 'dark' && 'dark',
                )}
              >
                {Screen && <Screen />}
              </div>
              <Command className="mt-4 w-fit">{`npx shadcn@latest add MehulKumars/kulfi-ui/theme-${t.id}`}</Command>
            </section>
          )
        })}
      </main>
      <Footer />
    </>
  )
}
