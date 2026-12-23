import axiosClient from './axiosClient'
import { cleanParams, normalizeCategory, normalizeList, unwrapItem } from './normalize'

const categoryApi = {
  // type?: 'product' | 'news' (tương thích cả Backend có hoặc chưa có cột type)
  getAll(params = {}) {
    const query = cleanParams(params)
    return axiosClient.get('/categories', { params: query }).then((res) => {
      const list = Array.isArray(res.data) ? res.data : res.data?.data ?? []
      const normalized = list.map(normalizeCategory).filter(Boolean)
      if (query.type) {
        const hasTypeField = list.some((item) => item && item.type)
        if (hasTypeField) return normalized.filter((c) => c.type === query.type)
      }
      return normalized
    })
  },

  // Danh sách có tìm kiếm + phân trang cho trang Quản trị
  getPage(params = {}) {
    const query = cleanParams(params)
    return axiosClient
      .get('/categories', { params: query })
      .then((res) => normalizeList(res.data, normalizeCategory, query))
  },

  create(data) {
    return axiosClient.post('/categories', data).then((res) => normalizeCategory(unwrapItem(res.data)))
  },

  update(id, data) {
    return axiosClient.put(`/categories/${id}`, data).then((res) => normalizeCategory(unwrapItem(res.data)))
  },

  remove(id) {
    return axiosClient.delete(`/categories/${id}`).then((res) => res.data)
  },
}

export default categoryApi
