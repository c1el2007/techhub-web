import axiosClient from './axiosClient'

const uploadApi = {
  // Gửi 1 file ảnh lên Backend (/api/upload), nhận về đường dẫn ảnh (/uploads/...)
  image(file) {
    const form = new FormData()
    form.append('image', file)
    return axiosClient
      .post('/upload', form, { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 30000 })
      .then((res) => res.data.url)
  },
}

export default uploadApi
