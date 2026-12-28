import { createCssVariablesTheme, createHighlighterCore } from 'shiki/core'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'

/** Colours come from --shiki-* in index.css, which point at the tokens, so code follows the theme. */
const theme = createCssVariablesTheme({ name: 'keyline', variablePrefix: '--shiki-' })

const highlighter = createHighlighterCore({
  themes: [theme],
  langs: [import('shiki/langs/tsx.mjs'), import('shiki/langs/css.mjs'), import('shiki/langs/json.mjs')],
  engine: createJavaScriptRegexEngine({ forgiving: true }),
})

export type Lang = 'tsx' | 'css' | 'json'
export type Line = { content: string; color?: string }[]

export async function highlight(code: string, lang: Lang): Promise<Line[]> {
  const { tokens } = (await highlighter).codeToTokens(code, { lang, theme: 'keyline' })
  return tokens.map((line) => line.map(({ content, color }) => ({ content, color })))
}
