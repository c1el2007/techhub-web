// Chạy trên CSDL vừa nạp schema.sql + seed.sql
import { test, after } from 'node:test'
import assert from 'node:assert/strict'
process.env.AUTH_REQUIRED = 'false'
const { default: app } = await import('../src/app.js')
const { default: db } = await import('../src/db.js')
const server = app.listen(0)
const base = `http://localhost:${server.address().port}/api`
after(async () => { server.close(); await db.end() })

const call = async (method, path, body) => {
  const r = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) })
  return [r.status, await r.json()]
}

test('CRUD 4 bảng', async () => {
  for (const [path, body] of [
    ['/products', { name: 'SP thử', categoryId: 1, price: 1000 }],
    ['/news', { title: 'Tin thử', categoryId: 6 }],
    ['/categories', { name: 'DM thử', type: 'news' }],
    ['/users', { fullName: 'Thử', username: 'thu', email: 'thu@x.vn', password: '123456' }],
  ]) {
    const [s, item] = await call('POST', path, body)
    assert.equal(s, 201)
    assert.equal(item.password_hash, undefined)
    assert.equal((await call('PUT', `${path}/${item.id}`, item))[0], 200)
    assert.equal((await call('DELETE', `${path}/${item.id}`))[0], 200)
    assert.equal((await call('GET', `${path}/${item.id}`))[0], 404)
  }
})
test('Lỗi, đăng nhập, phân trang', async () => {
  assert.equal((await call('POST', '/products', { name: '' }))[0], 400)
  assert.equal((await call('POST', '/products', { name: 'a', categoryId: 6, price: 1 }))[0], 400)
  assert.equal((await call('DELETE', '/categories/1'))[0], 409)
  assert.equal((await call('POST', '/auth/login', { email: 'admin@techhub.vn', password: 'sai' }))[0], 401)
  assert.equal((await call('POST', '/auth/login', { email: 'admin@techhub.vn', password: 'admin123' }))[0], 200)
  const [, page] = await call('GET', '/products?page=1&limit=5&sort=price_asc&search=a')
  assert.ok(page.data.length && page.data.every(p => p.status === 'active'))
})
