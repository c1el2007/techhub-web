// Lưu phiên đăng nhập quản trị { token, user } trong localStorage
const KEY = 'techhub_session'
export const SESSION_EXPIRED = 'techhub:session-expired'

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY))
  } catch {
    return null
  }
}

export function saveSession(session) {
  try {
    localStorage.setItem(KEY, JSON.stringify(session))
  } catch {
    // trình duyệt chặn localStorage: bỏ qua
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // bỏ qua
  }
}
