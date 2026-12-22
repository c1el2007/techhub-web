import axios from 'axios'
import { API_BASE_URL, USE_MOCK } from '../config'
import mockAdapter from '../mock/mockAdapter'

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
  ...(USE_MOCK ? { adapter: mockAdapter } : {}),
})

function getErrorMessage(error) {
  if (error.code === 'ECONNABORTED') {
    return 'Máy chủ phản hồi quá lâu. Vui lòng thử lại sau giây lát.'
  }
  if (!error.response) {
    return 'Không thể kết nối đến máy chủ Backend. Hãy kiểm tra dịch vụ API đã khởi chạy chưa.'
  }
  const { status, data } = error.response
  if (data?.message) return data.message
  if (status === 404) return 'Không tìm thấy dữ liệu yêu cầu.'
  if (status === 401 || status === 403) return 'Bạn không có quyền thực hiện thao tác này.'
  if (status >= 500) return 'Máy chủ đang gặp sự cố nội bộ. Vui lòng thử lại sau.'
  return 'Đã có lỗi xảy ra. Vui lòng thử lại.'
}

axiosClient.interceptors.response.use(
  (response) => response,
  (error) => {
    error.userMessage = getErrorMessage(error)
    error.status = error.response?.status
    return Promise.reject(error)
  },
)

export default axiosClient
