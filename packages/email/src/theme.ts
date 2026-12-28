import { buildTheme } from '../../tokens/src/build-theme.ts'
import { nativeTokens } from '../../tokens/src/export.ts'
import { type ThemeSpec, themes } from '../../tokens/src/themes.ts'

type Colors = Record<string, string>

export interface EmailTheme {
  id: string
  light: Colors
  dark: Colors
  radius: { control: number; panel: number }
  font: { sans: string; display: string; mono: string }
}

/** Mail programs do not load our fonts, so each stack ends in what the computer has. */
const FALLBACK = {
  sans: "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  mono: 'ui-monospace, Menlo, Consolas, monospace',
}

export function emailTheme(spec: ThemeSpec): EmailTheme {
  const t = nativeTokens(spec) as {
    theme: string
    light: Colors
    dark: Colors
    px: Record<string, number>
    font: Record<string, string>
  }
  const { shape } = buildTheme(spec)
  const stack = (role: 'sans' | 'display') => {
    const serif = /(^|[ ,])serif/.test(shape[`font-${role}`] ?? '')
    return `'${t.font[role]}', ${serif ? FALLBACK.serif : FALLBACK.sans}`
  }
  return {
    id: t.theme,
    light: t.light,
    dark: t.dark,
    radius: { control: Math.round(t.px['radius-md'] ?? 6), panel: Math.round(t.px['radius-xl'] ?? 12) },
    font: { sans: stack('sans'), display: stack('display'), mono: `'${t.font.mono}', ${FALLBACK.mono}` },
  }
}

export function themeById(id: string): EmailTheme {
  const spec = themes.find((t) => t.id === id)
  if (!spec)
    throw new Error(`There is no theme "${id}". Choose one of ${themes.map((t) => t.id).join(', ')}.`)
  return emailTheme(spec)
}
