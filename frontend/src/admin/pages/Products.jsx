import { useEffect, useState } from 'react'
import { Badge, Button, Form, FormGroup, Input, Label, Modal, ModalBody, ModalFooter, ModalHeader, Table } from 'reactstrap'
import categoryApi from '../../api/categoryApi'
import productApi from '../../api/productApi'
import Pagination from '../../components/Pagination'
import { useStore } from '../../context/StoreContext'
import { formatPrice } from '../../utils/format'
import ImageUpload from '../components/ImageUpload'
import ListStatus from '../components/ListStatus'
import showError from '../showError'
import useAdminList from '../useAdminList'

const emptyForm = {
  name: '',
  brand: 'TechHub',
  categoryId: '',
  price: '',
  stock: '0',
  imageUrl: '',
  shortDesc: '',
  description: '',
  status: 'active',
}

export default function Products() {
  const { notify } = useStore()
  const [categories, setCategories] = useState([])
  const [uploading, setUploading] = useState(false)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const list = useAdminList(productApi.getAll)
  const products = list.items

  useEffect(() => {
    categoryApi
      .getAll({ type: 'product' })
      .then(setCategories)
      .catch((err) => showError(err, notify))
  }, [notify])

  const openModal = (product = emptyForm) => {
    setForm({
      ...emptyForm,
      ...product,
      categoryId: product.categoryId ?? '',
      price: product.price ?? '',
      stock: product.stock ?? 0,
    })
    setModal(true)
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const data = {
      name: form.name,
      brand: form.brand || 'TechHub',
      categoryId: Number(form.categoryId),
      price: Number(form.price),
      stock: Number(form.stock),
      image: form.imageUrl || '',
      shortDesc: form.shortDesc || '',
      description: form.description || '',
      status: form.status,
    }
    try {
      if (form.id) {
        await productApi.update(form.id, data)
        notify('Đã cập nhật sản phẩm thành công.', 'success')
      } else {
        await productApi.create(data)
        notify('Đã thêm sản phẩm mới thành công.', 'success')
      }
      setModal(false)
      list.reload()
    } catch (err) {
      showError(err, notify)
    }
  }

  const handleDelete = async (product) => {
    if (!window.confirm(`Bạn có chắc muốn xóa sản phẩm "${product.name}"?`)) return
    try {
      await productApi.remove(product.id)
      notify('Đã xóa sản phẩm.', 'success')
      list.reload()
    } catch (err) {
      showError(err, notify)
    }
  }

  const getCategoryName = (id, fallback) => categories.find((c) => c.id === Number(id))?.name || fallback || '—'

  return (
    <>
      <div className="admin-page-header">
        <h3>Sản phẩm</h3>
        <Input
          className="search"
          placeholder="Tìm theo tên..."
          aria-label="Tìm kiếm sản phẩm"
          value={list.search}
          onChange={(e) => list.onSearch(e.target.value)}
        />
        <Button color="primary" onClick={() => openModal()}>
          <i className="ri-add-line" aria-hidden="true" /> Thêm sản phẩm
        </Button>
      </div>

      <div className="box">
        <Table hover responsive>
          <thead>
            <tr>
              <th>Ảnh</th>
              <th>Tên sản phẩm</th>
              <th>Danh mục</th>
              <th>Giá</th>
              <th>Tồn kho</th>
              <th>Trạng thái</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="thumb" />
                  ) : (
                    <div className="thumb">
                      <i className="ri-image-line" aria-hidden="true" />
                    </div>
                  )}
                </td>
                <td className="fw-medium">{p.name}</td>
                <td>{getCategoryName(p.categoryId, p.categoryName)}</td>
                <td>{formatPrice(p.price)}</td>
                <td>{p.stock > 0 ? p.stock : <span className="text-danger">Hết hàng</span>}</td>
                <td>
                  <Badge pill color={p.status === 'active' ? 'success' : 'secondary'}>
                    {p.status === 'active' ? 'Hiển thị' : 'Đã ẩn'}
                  </Badge>
                </td>
                <td className="actions">
                  <Button size="sm" outline color="primary" onClick={() => openModal(p)} title="Sửa">
                    <i className="ri-pencil-line" aria-hidden="true" />
                  </Button>{' '}
                  <Button size="sm" outline color="danger" onClick={() => handleDelete(p)} title="Xóa">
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
          <ModalHeader toggle={() => setModal(false)}>{form.id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</ModalHeader>
          <ModalBody>
            <FormGroup>
              <Label for="name">Tên sản phẩm</Label>
              <Input id="name" name="name" value={form.name} onChange={handleChange} required />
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
                <Label for="brand">Thương hiệu</Label>
                <Input id="brand" name="brand" value={form.brand} onChange={handleChange} placeholder="Apple, Samsung..." />
              </FormGroup>
            </div>
            <div className="d-flex gap-3">
              <FormGroup className="flex-fill">
                <Label for="price">Giá (đ)</Label>
                <Input id="price" name="price" type="number" min="0" value={form.price} onChange={handleChange} required />
              </FormGroup>
              <FormGroup className="flex-fill">
                <Label for="stock">Tồn kho</Label>
                <Input id="stock" name="stock" type="number" min="0" value={form.stock} onChange={handleChange} required />
              </FormGroup>
            </div>
            <ImageUpload value={form.imageUrl} onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))} onBusy={setUploading} />
            <FormGroup>
              <Label for="shortDesc">Mô tả ngắn</Label>
              <Input id="shortDesc" name="shortDesc" value={form.shortDesc} onChange={handleChange} />
            </FormGroup>
            <FormGroup>
              <Label for="description">Mô tả chi tiết</Label>
              <Input id="description" name="description" type="textarea" rows="3" value={form.description} onChange={handleChange} />
            </FormGroup>
            <FormGroup>
              <Label for="status">Trạng thái</Label>
              <Input id="status" name="status" type="select" value={form.status} onChange={handleChange}>
                <option value="active">Hiển thị</option>
                <option value="hidden">Ẩn</option>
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
