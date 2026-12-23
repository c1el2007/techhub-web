import axiosClient from './axiosClient'
import { cleanParams, normalizeList, normalizeUser, unwrapItem } from './normalize'

const userApi = {
  getAll(params = {}) {
    const query = cleanParams(params)
    return axiosClient.get('/users', { params: query }).then((res) => normalizeList(res.data, normalizeUser, query))
  },

  create(data) {
    return axiosClient.post('/users', data).then((res) => normalizeUser(unwrapItem(res.data)))
  },

  update(id, data) {
    return axiosClient.put(`/users/${id}`, data).then((res) => normalizeUser(unwrapItem(res.data)))
  },

  remove(id) {
    return axiosClient.delete(`/users/${id}`).then((res) => res.data)
  },
}

export default userApi
