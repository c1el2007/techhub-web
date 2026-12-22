import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Hook gọi API tổng quát: quản lý trạng thái loading, data, error và nút tải lại.
 * Tự động bỏ qua phản hồi cũ nếu người dùng chuyển trang hoặc thay đổi bộ lọc nhanh.
 */
export default function useFetch(fetcher, deps = [], { enabled = true } = {}) {
  const [reloadKey, setReloadKey] = useState(0)
  const key = JSON.stringify([...deps, reloadKey])
  const [result, setResult] = useState({ key: null, data: null, error: null })
  const fetcherRef = useRef(fetcher)

  useEffect(() => {
    fetcherRef.current = fetcher
  })

  useEffect(() => {
    if (!enabled) return undefined
    let ignore = false

    fetcherRef
      .current()
      .then((data) => {
        if (!ignore) setResult({ key, data, error: null })
      })
      .catch((error) => {
        if (!ignore) setResult({ key, data: null, error })
      })

    return () => {
      ignore = true
    }
  }, [key, enabled])

  const reload = useCallback(() => setReloadKey((k) => k + 1), [])
  const loading = enabled && result.key !== key

  return {
    data: result.data,
    loading,
    error: loading ? null : result.error,
    reload,
  }
}
