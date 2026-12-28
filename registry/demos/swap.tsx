import { BellIcon, BellSlashIcon, CheckIcon, LinkIcon, PauseIcon, PlayIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { Swap } from '@/components/motion/swap'
import { Button } from '@/components/ui/button'

/** Icon and words change together, and the button keeps its width. */
export function CopyLink() {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const back = setTimeout(() => setCopied(false), 1800)
    return () => clearTimeout(back)
  }, [copied])
  return (
    <Button variant="outline" onClick={() => setCopied(true)}>
      <Swap
        value={copied ? 'copied' : 'copy'}
        states={{ copy: <LinkIcon />, copied: <CheckIcon weight="bold" /> }}
      />
      <Swap
        value={copied ? 'copied' : 'copy'}
        states={{ copy: 'Copy link', copied: 'Copied' }}
        align="start"
      />
    </Button>
  )
}

export function IconButtons() {
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  return (
    <div className="flex gap-2">
      <Button size="icon-lg" aria-label={playing ? 'Pause' : 'Play'} onClick={() => setPlaying(!playing)}>
        <Swap
          value={playing ? 'pause' : 'play'}
          states={{ play: <PlayIcon weight="fill" />, pause: <PauseIcon weight="fill" /> }}
        />
      </Button>
      <Button
        size="icon-lg"
        variant="ghost"
        aria-label={muted ? 'Turn reminders on' : 'Turn reminders off'}
        onClick={() => setMuted(!muted)}
      >
        <Swap value={muted ? 'off' : 'on'} states={{ on: <BellIcon />, off: <BellSlashIcon /> }} />
      </Button>
    </div>
  )
}
