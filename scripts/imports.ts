/**
 * Reads what a file imports and exports, without the text around it.
 * "from" also stands in sentences, comments and code samples, and a name taken from there
 * would be sent to npm as a package.
 */
const IMPORT =
  /^(?:import|export)\b[^'"`;]*?\bfrom\s*['"]([^'"]+)['"]|^import\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/gm
const EXPORT = /^export (?:default )?(?:async )?(?:function|const|class) (\w+)/gm

/** Empties template strings, because a code sample inside one can start a line with "import" too. */
const withoutSamples = (code: string) => code.replace(/`(?:\\[\s\S]|[^\\`])*`/g, '``')

export const importsOf = (code: string): string[] =>
  [...withoutSamples(code).matchAll(IMPORT)].map(([, from, bare, lazy]) => (from ?? bare ?? lazy) as string)

export const exportsOf = (code: string): string[] =>
  [...withoutSamples(code).matchAll(EXPORT)].map((m) => m[1] as string)

/** "@base-ui/react/dialog" belongs to the package "@base-ui/react". */
export const packageOf = (spec: string) =>
  spec
    .split('/')
    .slice(0, spec.startsWith('@') ? 2 : 1)
    .join('/')
