import { useEffect } from 'react'

export function useTitle(title: string) {
  useEffect(() => {
    document.title = title === 'Keyline' ? title : `${title} | Keyline`
  }, [title])
}
