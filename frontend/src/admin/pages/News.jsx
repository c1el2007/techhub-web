import { useEffect, useState } from 'react'
import { Badge, Button, Form, FormGroup, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader, Table } from 'reactstrap'
import categoryApi from '../../api/categoryApi'
import newsApi from '../../api/newsApi'
import Pagination from '../../components/Pagination'
import { useStore } from '../../context/StoreContext'
import { formatDate } from '../../utils/format'
import ImageUpload from '../components/ImageUpload'
import ListStatus from '../components/ListStatus'
import showError from '../showError'
import useAdminList from '../useAdminList'

const emptyForm = { title: '', categoryId: '', author: '', summary: '', content: '', imageUrl: '', status: 'draft' }

export default function News() {
  const { notify } = useStore()
  const [categories, setCategories] = useState([])
  const [uploading, setUploading] = useState(false)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const list = useAdminList(newsApi.getAll)
  const news = list.items

  useEffect(() => {
    categoryApi
      .getAll({ type: 'news' })
      .then(setCategories)
      .catch((err) => showError(err, notify))
  }, [notify])

  const openModal = (item = emptyForm) => {
    setForm({ ...emptyForm, ...item, categoryId: item.categoryId ?? '' })
    setModal(true)
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const data = {
      title: form.title,
      categoryId: Number(form.categoryId),
      author: form.author,
      summary: form.summary,
      content: form.content,
      image: form.imageUrl || '',
      status: form.status,
    }
    try {
      if (form.id) {
        await newsApi.update(form.id, data)
        notify('Đã cập nhật bài viết thành công.', 'success')
      } else {
        await newsApi.create(data)
        notify('Đã tạo bài viết mới thành công.', 'success')
      }
      setModal(false)
      list.reload()
    } catch (err) {
      showError(err, notify)
    }
  }

  const handleDelete = async (article) => {
    if (!window.confirm(`Bạn có chắc muốn xóa bài viết "${article.title}"?`)) return
    try {
      await newsApi.remove(article.id)
      notify('Đã xóa bài viết.', 'success')
      list.reload()
    } catch (err) {
      showError(err, notify)
    }
  }

  const getCategoryName = (id, fallback) => categories.find((c) => c.id === Number(id))?.name || fallback || '—'

  return (
    <>
      <div className="admin-page-header">
        <h3>Tin tức</h3>
        <Input
          className="search"
          placeholder="Tìm theo tiêu đề..."
          aria-label="Tìm kiếm tin tức"
          value={list.search}
          onChange={(e) => list.onSearch(e.target.value)}
        />
        <Button color="primary" onClick={() => openModal()}>
          <i className="ri-add-line" aria-hidden="true" /> Viết bài mới
        </Button>
      </div>

      <div className="box">
        <Table hover responsive>
          <thead>
            <tr>
              <th>Tiêu đề</th>
              <th>Danh mục</th>
              <th>Tác giả</th>
              <th>Trạng thái</th>
              <th>Ngày tạo</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {news.map((n) => (
              <tr key={n.id}>
                <td>
                  <div className="fw-medium">{n.title}</div>
                  <small className="text-muted">{n.summary}</small>
                </td>
                <td>{getCategoryName(n.categoryId, n.categoryName)}</td>
                <td>{n.author}</td>
                <td>
                  <Badge pill color={n.status === 'published' ? 'success' : 'warning'}>
                    {n.status === 'published' ? 'Đã đăng' : 'Bản nháp'}
                  </Badge>
                </td>
                <td>{formatDate(n.createdAt)}</td>
                <td className="actions">
                  <Button size="sm" outline color="primary" onClick={() => openModal(n)} title="Sửa">
                    <i className="ri-pencil-line" aria-hidden="true" />
                  </Button>{' '}
                  <Button size="sm" outline color="danger" onClick={() => handleDelete(n)} title="Xóa">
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

      <Modal isOpen={modal} toggle={() => setModal(false)} size="lg">
        <Form onSubmit={handleSubmit}>
          <ModalHeader toggle={() => setModal(false)}>{form.id ? 'Sửa bài viết' : 'Viết bài mới'}</ModalHeader>
          <ModalBody>
            <FormGroup>
              <Label for="title">Tiêu đề</Label>
              <Input id="title" name="title" value={form.title} onChange={handleChange} required />
            </FormGroup>
            <div className="d-flex gap-3">
              <FormGroup className="flex-fill">
                <Label for="categoryId">Danh mục</Label>
                <Input id="categoryId" name="categoryId" type="select" value={form.categoryId} onChange={handleChange} required>
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Input>
              </FormGroup>
              <FormGroup className="flex-fill">
                <Label for="author">Tác giả</Label>
                <Input id="author" name="author" value={form.author} onChange={handleChange} required />
              </FormGroup>
            </div>
            <ImageUpload value={form.imageUrl} onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))} onBusy={setUploading} />
            <FormGroup>
              <Label for="summary">Tóm tắt</Label>
              <Input id="summary" name="summary" value={form.summary} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="content">Nội dung</Label>
              <Input id="content" name="content" type="textarea" rows="6" value={form.content} onChange={handleChange} required />
            </FormGroup>
            <FormGroup>
              <Label for="status">Trạng thái</Label>
              <Input id="status" name="status" type="select" value={form.status} onChange={handleChange}>
                <option value="draft">Bản nháp</option>
                <option value="published">Đăng ngay</option>
              </Input>
            </FormGroup>
          </ModalBody>
          <ModalFooter>
            <Button color="secondary" type="button" onClick={() => setModal(false)}>
              Hủy
            </Button>
            <Button color="primary" type="submit" disabled={uploading}>
              Lưu
            </Button>
          </ModalFooter>
        </Form>
      </Modal>
    </>
  )
}
