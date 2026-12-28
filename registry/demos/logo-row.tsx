import { LogoRow } from '@/components/blocks/logo-row'

export function FileFormats() {
  return (
    <LogoRow
      label="Opens and saves"
      items={[
        { name: 'Universal VTT' },
        { name: 'Tiled JSON' },
        { name: 'SVG' },
        { name: 'PNG' },
        { name: 'PDF to scale' },
      ]}
    />
  )
}
