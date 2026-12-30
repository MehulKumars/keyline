# Keyline in Next.js

For the App Router, with Next 16, React 19 and Tailwind 4.

## Set up

```bash
npx create-next-app@latest my-app --ts --tailwind --app
git clone https://github.com/MehulKumars/keyline
node keyline/packages/setup/dist/setup.mjs --theme primer --dir my-app
cd my-app && npm install
npx shadcn@latest add MehulKumars/keyline/button
```

Setup adds the theme to your stylesheet and changes `app/layout.tsx` (or `src/app/layout.tsx`):

- a small script in `<head>` that sets light or dark
- `suppressHydrationWarning` on `<html>`, because that script changes its class before React starts
- `isolate` on `<body>`, so popups always sit above the page
- `KeylineProvider` around the page, so links in the parts use the Next router

It prints what it could not do. It leaves out what is already there, so you can run it again. The starter of Next sets its own `--background` and `font-family` in `globals.css`. Remove them, or they win over the theme.

## Fonts

The fonts of the theme come as npm packages, and your stylesheet imports them. `next/font` is not needed. To use your own font, load it with `next/font` and set the variable below the Keyline block in `globals.css`.

## Dark mode without a flash

The script in `<head>` reads the saved choice before anything is drawn. `ThemeToggle` and `useTheme` change and save it.

```bash
npx shadcn@latest add MehulKumars/keyline/theme-toggle
```

With `next-themes`, setup leaves the script out. Give its provider `attribute="class"`.

## Server and client components

You can put every part in a server page. A file that starts with `'use client'` also runs in the browser, and Next takes care of that. Card, Badge, Table, Prose and Skeleton have no such line and send no JavaScript of their own.

The limit is what you pass. From a server page, pass text, numbers, lists and elements. Functions do not go across, such as `onClick`, `onPageChange` or `hrefFor`. Put those in a small client file and give it the data.

Parts that show dates are safe on a page that is made once and read for weeks. What is today, and at which hour an event begins, is filled in by the reader's own browser. If you write such a thing yourself, take `useNow` from `npx shadcn@latest add MehulKumars/keyline/use-now`.

```tsx
// app/orders/pages.tsx
'use client'

import { Pagination } from '@/components/ui/pagination'

export function Pages({ page, count }: { page: number; count: number }) {
  return <Pagination page={page} count={count} hrefFor={(n) => `/orders?page=${n}`} />
}
```

```tsx
// app/orders/page.tsx
import { Pages } from './pages'

export default async function Orders({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { page = '1' } = await searchParams
  return <Pages page={Number(page)} count={12} />
}
```

Icons from `@phosphor-icons/react` need the browser build too. In a server file import them from `@phosphor-icons/react/ssr`.

## Links

Inside `KeylineProvider`, the links in Breadcrumb, Link, Pagination, Sidebar, AppShell, SiteHeader and the other parts open pages without a reload. Links to other sites, `mailto:`, `#places` and downloads stay normal links.

In your own parts, use the same link:

```tsx
import { AppLink } from '@/lib/app-link'

export const Back = () => <AppLink href="/orders">All orders</AppLink>
```

By hand, `app/keyline-provider.tsx` is this, and goes around the page inside `<body>`:

```tsx
'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ReactNode } from 'react'
import { LinkProvider } from '@/lib/app-link'

export function KeylineProvider({ children }: { children: ReactNode }) {
  const router = useRouter()
  return (
    <LinkProvider component={Link} navigate={(href) => router.push(href)}>
      {children}
    </LinkProvider>
  )
}
```

## An app frame

`AppShell` needs to know the open page, so it goes in a client file. The pages inside stay server components.

```tsx
// app/shell.tsx
'use client'

import { HouseIcon, UsersIcon } from '@phosphor-icons/react'
import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'
import { AppShell } from '@/components/blocks/app-shell'

const pages = [
  { id: '/', label: 'Dashboard', href: '/', icon: <HouseIcon /> },
  { id: '/members', label: 'Members', href: '/members', icon: <UsersIcon /> },
]

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname()
  const page = pages.find((p) => p.id === path)
  return (
    <AppShell
      name="Shelf"
      current={path}
      nav={[{ items: pages }]}
      crumbs={[{ label: page?.label ?? 'Shelf', href: path }]}
    >
      {children}
    </AppShell>
  )
}
```

Use it in `app/layout.tsx`, inside `KeylineProvider`: `<Shell>{children}</Shell>`.
