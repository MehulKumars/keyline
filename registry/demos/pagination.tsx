import { useState } from 'react'
import { Pagination } from '@/components/ui/pagination'

export function Orders() {
  const [page, setPage] = useState(6)
  return <Pagination page={page} count={24} onPageChange={setPage} />
}

export function FewPages() {
  return <Pagination page={1} count={3} hrefFor={(page) => `#page-${page}`} />
}
