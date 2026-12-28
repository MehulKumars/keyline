import { Avatar, AvatarGroup } from '@/components/ui/avatar'

export function Team() {
  return (
    <AvatarGroup aria-label="People on this board" max={4} total={23}>
      <Avatar name="Priya Raman" />
      <Avatar name="Tomás Ibarra" />
      <Avatar name="Aiko Sato" />
      <Avatar name="Samuel Okafor" />
      <Avatar name="Lena Fischer" />
    </AvatarGroup>
  )
}

/** Without a picture the initials and their tint come from the name. */
export function Sizes() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Avatar size="xs" name="Noor Haddad" />
      <Avatar size="sm" name="Kabir Mehta" />
      <Avatar name="Freya Lind" />
      <Avatar size="lg" name="Harbour Bakery" src="/missing.png" />
    </div>
  )
}
