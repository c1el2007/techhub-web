import axiosClient from './axiosClient'
import {
  cleanParams,
  clientFilterProducts,
  normalizeList,
  normalizeProduct,
  unwrapItem,
} from './normalize'

const productApi = {
  // params: { search, categoryId, sort, minPrice, maxPrice, inStock, page, limit }
  getAll(params = {}) {
    const query = cleanParams(params)
    return axiosClient
      .get('/products', { params: query })
      .then((res) => normalizeList(res.data, normalizeProduct, query, clientFilterProducts))
  },

  getById(id) {
    return axiosClient.get(`/products/${id}`).then((res) => normalizeProduct(unwrapItem(res.data)))
  },

  // Dành cho module Admin (Chương 4)
  create(data) {
    return axiosClient.post('/products', data).then((res) => normalizeProduct(unwrapItem(res.data)))
  },

  update(id, data) {
    return axiosClient.put(`/products/${id}`, data).then((res) => normalizeProduct(unwrapItem(res.data)))
  },

  remove(id) {
    return axiosClient.delete(`/products/${id}`).then((res) => res.data)
  },
}

export default productApi
