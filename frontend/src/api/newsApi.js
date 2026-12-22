import axiosClient from './axiosClient'
import { cleanParams, clientFilterNews, normalizeList, normalizeNews, unwrapItem } from './normalize'

const newsApi = {
  // params: { search, categoryId, sort, page, limit }
  getAll(params = {}) {
    const query = cleanParams(params)
    return axiosClient
      .get('/news', { params: query })
      .then((res) => normalizeList(res.data, normalizeNews, query, clientFilterNews))
  },

  getById(id) {
    return axiosClient.get(`/news/${id}`).then((res) => normalizeNews(unwrapItem(res.data)))
  },

  // Dành cho module Admin (Chương 4)
  create(data) {
    return axiosClient.post('/news', data).then((res) => normalizeNews(unwrapItem(res.data)))
  },

  update(id, data) {
    return axiosClient.put(`/news/${id}`, data).then((res) => normalizeNews(unwrapItem(res.data)))
  },

  remove(id) {
    return axiosClient.delete(`/news/${id}`).then((res) => res.data)
  },
}

export default newsApi
