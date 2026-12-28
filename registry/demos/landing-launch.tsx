import { LandingLaunch } from '@/components/pages/landing-launch'

export function WholePage() {
  return <LandingLaunch onSubscribe={() => new Promise((done) => setTimeout(done, 800))} />
}
