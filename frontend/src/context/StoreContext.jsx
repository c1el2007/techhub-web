import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const StoreContext = createContext(null)

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function StoreProvider({ children }) {
  const [theme, setTheme] = useState(() => readStorage('techhub_theme', 'light'))
  const [savedProductIds, setSavedProductIds] = useState(() => readStorage('techhub_saved_products', []))
  const [savedNewsIds, setSavedNewsIds] = useState(() => readStorage('techhub_saved_news', []))
  const [compareIds, setCompareIds] = useState(() => readStorage('techhub_compare', []))
  const [recentProductIds, setRecentProductIds] = useState(() => readStorage('techhub_recent', []))
  const [quickViewProduct, setQuickViewProduct] = useState(null)
  const [advisorOpen, setAdvisorOpen] = useState(false)
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    document.documentElement.setAttribute('data-bs-theme', theme)
    try {
      localStorage.setItem('techhub_theme', JSON.stringify(theme))
    } catch {
      // ignore storage errors
    }
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem('techhub_saved_products', JSON.stringify(savedProductIds))
    } catch {
      // ignore
    }
  }, [savedProductIds])

  useEffect(() => {
    try {
      localStorage.setItem('techhub_saved_news', JSON.stringify(savedNewsIds))
    } catch {
      // ignore
    }
  }, [savedNewsIds])

  useEffect(() => {
    try {
      localStorage.setItem('techhub_compare', JSON.stringify(compareIds))
    } catch {
      // ignore
    }
  }, [compareIds])

  useEffect(() => {
    try {
      localStorage.setItem('techhub_recent', JSON.stringify(recentProductIds))
    } catch {
      // ignore
    }
  }, [recentProductIds])

  const notify = useCallback((message, variant = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    setToasts((prev) => [...prev.slice(-2), { id, message, variant }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3200)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }, [])

  const toggleSavedProduct = useCallback(
    (id, name = '') => {
      const numId = Number(id)
      setSavedProductIds((prev) => {
        const exists = prev.includes(numId)
        notify(
          exists ? `Đã bỏ lưu ${name || 'sản phẩm'}` : `Đã lưu ${name || 'sản phẩm'} vào danh sách yêu thích`,
          exists ? 'info' : 'success',
        )
        return exists ? prev.filter((x) => x !== numId) : [numId, ...prev]
      })
    },
    [notify],
  )

  const toggleSavedNews = useCallback(
    (id, title = '') => {
      const numId = Number(id)
      setSavedNewsIds((prev) => {
        const exists = prev.includes(numId)
        notify(
          exists ? 'Đã bỏ lưu bài viết' : `Đã lưu bài viết${title ? `: ${title.slice(0, 36)}…` : ''}`,
          exists ? 'info' : 'success',
        )
        return exists ? prev.filter((x) => x !== numId) : [numId, ...prev]
      })
    },
    [notify],
  )

  const toggleCompare = useCallback(
    (id, name = '') => {
      const numId = Number(id)
      setCompareIds((prev) => {
        if (prev.includes(numId)) {
          notify(`Đã gỡ ${name || 'sản phẩm'} khỏi bảng so sánh`, 'info')
          return prev.filter((x) => x !== numId)
        }
        if (prev.length >= 3) {
          notify('Chỉ có thể so sánh tối đa 3 sản phẩm cùng lúc', 'warning')
          return prev
        }
        notify(`Đã thêm ${name || 'sản phẩm'} vào so sánh (${prev.length + 1}/3)`, 'success')
        return [...prev, numId]
      })
    },
    [notify],
  )

  const clearCompare = useCallback(() => {
    setCompareIds([])
    notify('Đã xóa danh sách so sánh', 'info')
  }, [notify])

  const recordViewedProduct = useCallback((id) => {
    const numId = Number(id)
    if (!numId) return
    setRecentProductIds((prev) => [numId, ...prev.filter((x) => x !== numId)].slice(0, 6))
  }, [])

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      savedProductIds,
      savedNewsIds,
      toggleSavedProduct,
      toggleSavedNews,
      compareIds,
      toggleCompare,
      clearCompare,
      recentProductIds,
      recordViewedProduct,
      quickViewProduct,
      setQuickViewProduct,
      advisorOpen,
      setAdvisorOpen,
      toasts,
      notify,
      dismissToast,
    }),
    [
      theme,
      toggleTheme,
      savedProductIds,
      savedNewsIds,
      toggleSavedProduct,
      toggleSavedNews,
      compareIds,
      toggleCompare,
      clearCompare,
      recentProductIds,
      recordViewedProduct,
      quickViewProduct,
      advisorOpen,
      toasts,
      notify,
      dismissToast,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore phải được dùng bên trong StoreProvider')
  return ctx
}
