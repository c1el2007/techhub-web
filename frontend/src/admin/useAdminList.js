import { useState } from 'react'
import useFetch from '../hooks/useFetch'

export const ADMIN_PAGE_SIZE = 6

// Dùng chung cho mọi bảng quản trị: tìm kiếm + phân trang + tải lại
export default function useAdminList(fetchPage) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const { data, loading, error, reload } = useFetch(
    () => fetchPage({ search: search.trim(), page, limit: ADMIN_PAGE_SIZE, all: 1 }),
    [search, page],
  )

  const totalPages = data?.pagination?.totalPages ?? 1
  const total = data?.pagination?.total ?? 0
  const currentPage = data?.pagination?.page ?? page

  const onSearch = (value) => {
    setSearch(value)
    setPage(1)
  }

  return {
    items: data?.items ?? [],
    loading,
    error,
    reload,
    search,
    onSearch,
    page: currentPage,
    setPage,
    totalPages,
    total,
    limit: ADMIN_PAGE_SIZE,
  }
}
