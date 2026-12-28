import { CropMarks } from '@/components/backgrounds/crop-marks'
import { Button } from '@/components/ui/button'

export function PrintProof() {
  return (
    <div className="grid justify-items-start gap-6 bg-sunken p-6 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-10 sm:p-10">
      <figure className="relative isolate w-72 p-7">
        <CropMarks tone="ink" />
        <svg
          viewBox="0 0 210 297"
          className="block w-full bg-card"
          role="img"
          aria-label="Poster: Open studio, 9 May"
        >
          <circle cx="105" cy="120" r="70" className="fill-brand" />
          <rect x="105" y="50" width="70" height="140" className="fill-brand-line" />
          <text x="18" y="252" className="fill-foreground font-bold text-2xl">
            Open studio
          </text>
          <text x="18" y="274" className="fill-muted-foreground text-sm">
            9 May, 10 to 18
          </text>
        </svg>
      </figure>
      <div className="grid justify-items-start gap-4">
        <div className="grid gap-1.5">
          <h3 className="font-semibold text-lg">Your proof is ready</h3>
          <p className="max-w-[36ch] text-muted-foreground text-sm">
            A3, 250 copies, uncoated. We cut 3 mm from each side, so keep text away from the edge.
          </p>
        </div>
        <Button>Approve for printing</Button>
      </div>
    </div>
  )
}
