import { useState } from 'react'
import { Badge, Button, Form, FormGroup, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader, Table } from 'reactstrap'
import categoryApi from '../../api/categoryApi'
import Pagination from '../../components/Pagination'
import { useStore } from '../../context/StoreContext'
import ListStatus from '../components/ListStatus'
import showError from '../showError'
import useAdminList from '../useAdminList'

const emptyForm = { name: '', type: 'product', description: '' }

export default function Categories() {
  const { notify } = useStore()
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const list = useAdminList(categoryApi.getPage)
  const categories = list.items

  const openModal = (category = emptyForm) => {
    setForm({ ...emptyForm, ...category })
    setModal(true)
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const data = { name: form.name, type: form.type, description: form.description || '' }
    try {
      if (form.id) {
        await categoryApi.update(form.id, data)
        notify('Đã cập nhật danh mục thành công.', 'success')
      } else {
        await categoryApi.create(data)
        notify('Đã thêm danh mục mới thành công.', 'success')
      }
      setModal(false)
      list.reload()
    } catch (err) {
      showError(err, notify)
    }
  }

  const handleDelete = async (category) => {
    if (!window.confirm(`Bạn có chắc muốn xóa danh mục "${category.name}"?`)) return
    try {
      await categoryApi.remove(category.id)
      notify('Đã xóa danh mục.', 'success')
      list.reload()
    } catch (err) {
      showError(err, notify)
    }
  }

  return (
    <>
      <div className="admin-page-header">
        <h3>Danh mục</h3>
        <Input
          className="search"
          placeholder="Tìm danh mục..."
          aria-label="Tìm kiếm danh mục"
          value={list.search}
          onChange={(e) => list.onSearch(e.target.value)}
        />
        <Button color="primary" onClick={() => openModal()}>
          <i className="ri-add-line" aria-hidden="true" /> Thêm danh mục
        </Button>
      </div>

      <div className="box">
        <Table hover responsive>
          <thead>
            <tr>
              <th>Tên danh mục</th>
              <th>Loại</th>
              <th>Mô tả</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {categories.map((c) => (
              <tr key={c.id}>
                <td className="fw-medium">{c.name}</td>
                <td>
                  <Badge pill color={c.type === 'product' ? 'primary' : 'info'}>
                    {c.type === 'product' ? 'Sản phẩm' : 'Tin tức'}
                  </Badge>
                </td>
                <td className="text-muted">{c.description}</td>
                <td className="actions">
                  <Button size="sm" outline color="primary" onClick={() => openModal(c)} title="Sửa">
                    <i className="ri-pencil-line" aria-hidden="true" />
                  </Button>{' '}
                  <Button size="sm" outline color="danger" onClick={() => handleDelete(c)} title="Xóa">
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
          <ModalHeader toggle={() => setModal(false)}>{form.id ? 'Sửa danh mục' : 'Thêm danh mục'}</ModalHeader>
          <ModalBody>
            <FormGroup>
              <Label for="name">Tên danh mục</Label>
              <Input id="name" name="name" value={form.name} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="type">Dùng cho</Label>
              <Input id="type" name="type" type="select" value={form.type} onChange={handleChange}>
                <option value="product">Sản phẩm</option>
                <option value="news">Tin tức</option>
              </Input>
            </FormGroup>
            <FormGroup>
              <Label for="description">Mô tả</Label>
              <Input id="description" name="description" type="textarea" value={form.description} onChange={handleChange} />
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
