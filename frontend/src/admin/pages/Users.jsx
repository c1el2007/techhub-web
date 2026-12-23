import { useState } from 'react'
import { Badge, Button, Form, FormGroup, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader, Table } from 'reactstrap'
import userApi from '../../api/userApi'
import Pagination from '../../components/Pagination'
import { useStore } from '../../context/StoreContext'
import ListStatus from '../components/ListStatus'
import showError from '../showError'
import useAdminList from '../useAdminList'

const emptyForm = { fullName: '', username: '', email: '', password: '', role: 'user' }
const roles = { admin: 'Quản trị', editor: 'Biên tập', user: 'Thành viên' }

export default function Users({ currentUserId }) {
  const { notify } = useStore()
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const list = useAdminList(userApi.getAll)
  const users = list.items

  const openModal = (user = emptyForm) => {
    setForm({ ...emptyForm, ...user, password: '' })
    setModal(true)
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const data = {
      fullName: form.fullName,
      username: form.username,
      email: form.email,
      password: form.password,
      role: form.role,
    }
    if (form.id && !form.password) delete data.password
    try {
      if (form.id) {
        await userApi.update(form.id, data)
        notify('Đã cập nhật người dùng thành công.', 'success')
      } else {
        await userApi.create(data)
        notify('Đã thêm người dùng mới thành công.', 'success')
      }
      setModal(false)
      list.reload()
    } catch (err) {
      showError(err, notify)
    }
  }

  const handleDelete = async (user) => {
    if (Number(user.id) === Number(currentUserId)) {
      notify('Không thể tự xóa tài khoản đang đăng nhập.', 'warning')
      return
    }
    if (!window.confirm(`Bạn có chắc muốn xóa tài khoản "${user.email}"?`)) return
    try {
      await userApi.remove(user.id)
      notify('Đã xóa người dùng.', 'success')
      list.reload()
    } catch (err) {
      showError(err, notify)
    }
  }

  return (
    <>
      <div className="admin-page-header">
        <h3>Người dùng</h3>
        <Input
          className="search"
          placeholder="Tìm người dùng..."
          aria-label="Tìm kiếm người dùng"
          value={list.search}
          onChange={(e) => list.onSearch(e.target.value)}
        />
        <Button color="primary" onClick={() => openModal()}>
          <i className="ri-user-add-line" aria-hidden="true" /> Thêm người dùng
        </Button>
      </div>

      <div className="box">
        <Table hover responsive>
          <thead>
            <tr>
              <th>Họ tên</th>
              <th>Tên đăng nhập</th>
              <th>Email</th>
              <th>Vai trò</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="fw-medium">{u.fullName}</td>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>
                  <Badge pill color={u.role === 'admin' ? 'dark' : u.role === 'editor' ? 'primary' : 'secondary'}>
                    {roles[u.role] || u.role}
                  </Badge>
                </td>
                <td className="actions">
                  <Button size="sm" outline color="primary" onClick={() => openModal(u)} title="Sửa">
                    <i className="ri-pencil-line" aria-hidden="true" />
                  </Button>{' '}
                  <Button
                    size="sm"
                    outline
                    color="danger"
                    disabled={Number(u.id) === Number(currentUserId)}
                    onClick={() => handleDelete(u)}
                    title="Xóa"
                  >
                    <i className="ri-delete-bin-6-line" aria-hidden="true" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
        <ListStatus list={list} />
      </div>
      <Pagination page={list.page} totalPages={list.totalPages} total={list.total} limit={list.limit} onChange={list.setPage} />

      <Modal isOpen={modal} toggle={() => setModal(false)}>
        <Form onSubmit={handleSubmit}>
          <ModalHeader toggle={() => setModal(false)}>{form.id ? 'Sửa người dùng' : 'Thêm người dùng'}</ModalHeader>
          <ModalBody>
            <FormGroup>
              <Label for="fullName">Họ tên</Label>
              <Input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="username">Tên đăng nhập</Label>
              <Input id="username" name="username" value={form.username} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="email">Email</Label>
              <Input id="email" name="email" type="email" value={form.email} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="password">Mật khẩu</Label>
              <Input
                id="password"
                name="password"
                type="password"
                minLength={6}
                value={form.password}
                onChange={handleChange}
                required={!form.id}
                placeholder={form.id ? 'Để trống nếu không đổi' : 'Tối thiểu 6 ký tự'}
              />
            </FormGroup>
            <FormGroup>
              <Label for="role">Vai trò</Label>
              <Input id="role" name="role" type="select" value={form.role} onChange={handleChange}>
                <option value="admin">Quản trị</option>
                <option value="editor">Biên tập</option>
                <option value="user">Thành viên</option>
              </Input>
            </FormGroup>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" type="button" onClick={() => setModal(false)}>
              Hủy
            </Button>
            <Button color="primary" type="submit">
              Lưu
            </Button>
          </ModalFooter>
        </Form>
      </Modal>
    </>
  )
}
