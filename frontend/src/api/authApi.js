import axiosClient from './axiosClient'

const authApi = {
  // Backend trả { user: { ..., token } } -> chuẩn hóa thành { token, user }
  login(data) {
    return axiosClient.post('/auth/login', data).then((res) => {
      const { token, ...user } = res.data.user
      return { token, user }
    })
  },
}

export default authApi
