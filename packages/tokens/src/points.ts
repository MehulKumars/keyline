import type { ThemeSpec } from './themes.ts'

/** See packages/tokens/fonts/README.md. One kilobyte, so it travels inside the CSS. */
export const pointsFont = {
  'font-family': '"Kulfi UI Points"',
  'font-weight': '400 900',
  'font-display': 'block',
  src: 'url(data:font/woff2;base64,d09GMgABAAAAAAPkABMAAAAAB8wAAAN4AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGyAcKj9IVkFSNz9NVkFSPgZgP1NUQVSBDicmAEQvVBEICoEkgTIwgUABNgIkAxQLDAAEIAWDcgcgG4QGyC4GnLKJB+cS0WWvxNmOhuBU/tU+ukM8/P9aet+fmc1suuVtSgjHVzF6UkCujSofXyNCqmUVqANylQTrQ/u5d3+4pfExnZgi7jdMklsiEalWSWKN0Ek0MQTZ7XTVF/HBCuTAUvnv/FXB6P//vdP37P/GBKyLjXW8lObkgLNvtW2BBdzGaOHYAxNJNDLJ3CUfLzV5LIlL69SSPK0t0GwMLrLF6i6FnxwaAEswTTqmvJAzTbQfcQRWWYA64B1qAi2IYAM9FAjs6Mp2EFBKxhw6PACg2YwAYpefxH/wgkt5/ii2FBSL80fcB/Aw7QEAAgA27VKgyxyqfPn3TvVxkoOAfEVxigk4Qigl1PliCuZsRycl4ORt6iW+wgDjZJIyyleNgyRFK6kNAZHiKwIiSzsAAZHbUGQTgFvJrqpmQoqSTwsQmrp0gdqr6vXIkxav1GNJr4tFwnw99EBChjqOQJ2XBaBUSpgjl+prSLl0o6/R3XgmAAQGYYQ6H+W7vi2q4SqqEAGun4ivREbaAUROaiMKsgkQFf6SIRoMBAVoRsJEsBCMAXWA1MqEtWEHV/rIwuvA1V5c7KkqVz2/DjJ31mPxUm6svqJCX3eNs3WqMt9xSaGYN6ItL9EbKsq1yfYkfrGtvvOmxw1mGoImQbbCwGY0HQFwozEu8kL0PHpighCYwBtMAoykZlFQmA+UxkG1jEhFOv/98uF3/cLaKFFfSX5nmbChTZubKfMvuspaMGB+/t8SLhzeX1/AP16jCUta47BZmRGt0/yxVmYS5XCDg1ecNONYZwh6mPfXxn7+ueKAqyGX7ZiLxQ64n195yTFEXkWMvP/59kZfoepvZVaCN7fC3QDvpp/3/kv/R8e9VacAFQkEf+Ed2QbxU88gSOMiR1pnMcXrUZTyBgSFI3zt5ScAQEWg5rZM5FU8p0OY5E6YDPBFJKj5nRgrlJhRgcygiIBcGZOgMCQyoaI51kCTWmzD5fO3w2TAoAnDunToRLGE+IREWKU6tWGVaNGpS7MRVJtWOWyGDWTqiB6swoS7uS1ocwMPqtOAYSNY6c7NqEEjlHh4OnSZ3/ZolqvFgD48I2csGH9avSNdxn2a2O7F2nTw6NVkWIW2dx157HRdPPqUaNOni9GAXq0abTGOGtYEDqPLj2rRw4Fq0qtLi2ID+jTpxwEae0gAAAAA) format("woff2")',
  'unicode-range': 'U+2C, U+2E, U+3A-3B',
}

export const needsPoints = (spec: ThemeSpec) => spec.type.sans.includes('Schibsted')

export const pointsCss = `@font-face {\n${Object.entries(pointsFont)
  .map(([k, v]) => `  ${k}: ${v};`)
  .join('\n')}\n}`
