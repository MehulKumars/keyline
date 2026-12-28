import { ArtToCome } from '@/components/blocks/art-to-come'
import type { Picture } from '../content'

/** The picture, or a drawing that says which picture belongs here and how large it should be. */
export function Art({ of: picture }: { of: Picture }) {
  return picture.src ? (
    <img src={picture.src} alt={picture.alt} className="size-full object-cover" />
  ) : (
    <ArtToCome label={picture.wanted} note={picture.size} seed={picture.seed} />
  )
}
