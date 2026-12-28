declare module 'virtual:parts' {
  import type { PartLine } from './lib/catalog'

  /** Every part with only what the index needs, so the full catalog is not in the first load. */
  export const parts: PartLine[]
}
