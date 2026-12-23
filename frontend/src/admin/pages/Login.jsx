import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Form, FormGroup, Input, Label } from 'reactstrap'
import authApi from '../../api/authApi'
import { USE_MOCK } from '../../config'

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const session = await authApi.login(form)
      if (session.user.role === 'user') setError('Tài khoản không có quyền quản trị.')
      else onLogin(session)
    } catch (err) {
      setError(err.userMessage || 'Đăng nhập thất bại.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="login">
      <Form onSubmit={handleSubmit}>
        <div className="logo text-dark mb-4">
          <span>T</span> TechHub Admin
        </div>
        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        <FormGroup>
          <Label for="email">Email</Label>
          <Input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
        </FormGroup>
        <FormGroup>
          <Label for="password">Mật khẩu</Label>
          <Input id="password" name="password" type="password" value={form.password} onChange={handleChange} required />
        </FormGroup>
        <Button color="primary" className="w-100" disabled={submitting}>
          {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </Button>

        {USE_MOCK && (
          <p className="hint">
            <strong>Chế độ Mock:</strong> admin@techhub.vn / admin123 (Admin) hoặc khoa.tm@techhub.vn / editor123 (Biên
            tập)
          </p>
        )}

        <div className="text-center mt-3">
          <Link to="/" className="small text-decoration-none text-secondary">
            <i className="ri-arrow-left-line" aria-hidden="true" /> Quay lại trang người dùng
          </Link>
        </div>
      </Form>
    </div>
  )
}
