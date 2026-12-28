import { VideoPlayer } from '@/components/ui/video-player'
import clip from './media/pendulums.mp4'

const captions = `data:text/vtt,${encodeURIComponent(`WEBVTT

00:00.000 --> 00:03.500
Thirteen pendulums, each a little shorter than the last.

00:03.500 --> 00:08.000
They fall out of step, and then they find each other again.`)}`

/** Click the picture, then try Space, the arrows, M, C and F. */
export function WithCaptions() {
  return (
    <div className="w-full max-w-2xl">
      <VideoPlayer
        src={clip}
        title="Thirteen pendulums, one swing"
        ratio="3 / 2"
        captions={{ src: captions, lang: 'en', label: 'English' }}
      />
    </div>
  )
}
