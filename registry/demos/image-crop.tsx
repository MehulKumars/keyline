import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { type CropArea, cutImage, ImageCrop } from '@/components/ui/image-crop'
import harbour from './media/harbour.svg'

/** Save cuts a real file and shows it at the size it will have. */
export function ProfilePicture() {
  const area = useRef<CropArea | null>(null)
  const [saved, setSaved] = useState('')
  useEffect(() => () => URL.revokeObjectURL(saved), [saved])
  return (
    <div className="grid w-full max-w-72 gap-3">
      <ImageCrop
        src={harbour}
        alt="A sailing boat with a red hull in front of hills"
        round
        defaultValue={{ x: 0.35, y: 0.52, zoom: 1.2 }}
        onValueChange={(next) => {
          area.current = next
        }}
      />
      <div className="flex items-center gap-3">
        <Button
          onClick={async () => {
            if (!area.current) return
            setSaved(URL.createObjectURL(await cutImage(harbour, area.current, { width: 160 })))
          }}
        >
          Save picture
        </Button>
        {saved && <img src={saved} alt="Your new profile" className="image-edge size-10 rounded-full" />}
      </div>
    </div>
  )
}

/** A wide cut for the top of a page. */
export function PageCover() {
  return (
    <div className="w-full max-w-lg">
      <ImageCrop
        src={harbour}
        alt="A sailing boat with a red hull in front of hills"
        ratio={3}
        defaultValue={{ x: 0.5, y: 0.45, zoom: 1 }}
      />
    </div>
  )
}
