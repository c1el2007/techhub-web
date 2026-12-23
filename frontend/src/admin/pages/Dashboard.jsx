import { Link } from 'react-router-dom'
import { Badge, Col, Row, Table } from 'reactstrap'
import axiosClient from '../../api/axiosClient'
import categoryApi from '../../api/categoryApi'
import newsApi from '../../api/newsApi'
import productApi from '../../api/productApi'
import userApi from '../../api/userApi'
import { USE_MOCK } from '../../config'
import useFetch from '../../hooks/useFetch'
import { formatDate, formatPrice } from '../../utils/format'

export default function Dashboard({ isAdmin }) {
  const healthQuery = useFetch(() => axiosClient.get('/health').then((res) => res.data), [])
  const { data } = useFetch(
    () =>
      Promise.all([
        productApi.getAll({ page: 1, limit: 5, all: 1 }),
        newsApi.getAll({ page: 1, limit: 1, all: 1 }),
        categoryApi.getPage({ page: 1, limit: 1 }),
        isAdmin ? userApi.getAll({ page: 1, limit: 1 }) : null,
      ]),
    [isAdmin],
  )
  const [products, news, categories, users] = data ?? []
  const backendOk = healthQuery.data?.status === 'ok'

  const cards = [
    { label: 'Sản phẩm', result: products, icon: 'ri-shopping-bag-3-line', path: '/admin/products' },
    { label: 'Tin tức', result: news, icon: 'ri-article-line', path: '/admin/news' },
    { label: 'Danh mục', result: categories, icon: 'ri-folder-3-line', path: '/admin/categories' },
    ...(isAdmin ? [{ label: 'Người dùng', result: users, icon: 'ri-group-line', path: '/admin/users' }] : []),
  ]

  return (
    <>
      <div className="admin-page-header">
        <h3>Tổng quan</h3>
        <Badge color={USE_MOCK ? 'warning' : backendOk ? 'success' : 'secondary'} pill className="px-3 py-2">
          {USE_MOCK ? 'Chế độ Mock nội bộ' : backendOk ? 'Backend + MySQL: Kết nối tốt' : 'Đang kiểm tra API...'}
        </Badge>
      </div>

      <Row className="g-3 mb-4">
        {cards.map((card) => (
          <Col sm="6" xl="3" key={card.label}>
            <Link to={card.path} className="stat-card">
              <i className={card.icon} aria-hidden="true" />
              <h2>{card.result?.pagination?.total ?? '…'}</h2>
              <p>{card.label}</p>
            </Link>
          </Col>
        ))}
      </Row>

      <div className="box">
        <h5 className="box__title">Sản phẩm mới thêm</h5>
        <Table hover responsive>
          <thead>
            <tr>
              <th>Tên sản phẩm</th>
              <th>Giá</th>
              <th>Tồn kho</th>
              <th>Trạng thái</th>
              <th>Ngày thêm</th>
            </tr>
          </thead>
          <tbody>
            {(products?.items ?? []).map((p) => (
              <tr key={p.id}>
                <td className="fw-medium">{p.name}</td>
                <td>{formatPrice(p.price)}</td>
                <td>{p.stock > 0 ? p.stock : <span className="text-danger">Hết hàng</span>}</td>
                <td>
                  <Badge pill color={p.status === 'active' ? 'success' : 'secondary'}>
                    {p.status === 'active' ? 'Hiển thị' : 'Đã ẩn'}
                  </Badge>
                </td>
                <td>{formatDate(p.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </div>
    </>
  )
}
