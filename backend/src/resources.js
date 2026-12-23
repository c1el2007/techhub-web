// Khai báo 4 bảng. Mỗi trường: [cột MySQL, kiểu, tùy chọn]
const text = (col, max, opt = {}) => [col, 'text', { max, ...opt }]
const int = (col, opt = {}) => [col, 'int', opt]
const oneOf = (col, values) => [col, 'enum', { values }]
const json = col => [col, 'json', {}]
const bool = col => [col, 'bool', {}]
const readonly = col => [col, 'readonly', {}]
const newest = 't.created_at DESC, t.id DESC'

export default {
  categories: {
    order: 't.id',
    search: ['t.name', 't.description'],
    fields: {
      name: text('name', 100, { required: true }),
      type: oneOf('type', ['product', 'news']),
      description: text('description', 255),
      icon: text('icon', 50),
    },
  },
  products: {
    categoryType: 'product', public: 'active', order: newest,
    search: ['t.name', 't.brand', 't.description', 'c.name'],
    sorts: { price_asc: 't.price', price_desc: 't.price DESC', rating: 't.rating DESC' },
    fields: {
      name: text('name', 200, { required: true }),
      categoryId: int('category_id', { required: true, min: 1 }),
      price: int('price', { required: true }),
      originalPrice: int('original_price', { nullable: true }),
      stock: int('stock'),
      status: oneOf('status', ['active', 'hidden']),
      image: text('image', 500),
      description: text('description', 10000),
      shortDesc: text('short_desc', 500),
      brand: text('brand', 80),
      badge: text('badge', 50),
      warranty: text('warranty', 255),
      featured: bool('featured'),
      rating: readonly('rating'),
      reviewCount: readonly('review_count'),
      specs: json('specs'), highlights: json('highlights'), tags: json('tags'),
    },
  },
  news: {
    categoryType: 'news', public: 'published', order: newest,
    search: ['t.title', 't.summary', 't.author', 'c.name'],
    sorts: { popular: 't.views DESC' },
    fields: {
      title: text('title', 255, { required: true }),
      categoryId: int('category_id', { required: true, min: 1 }),
      author: text('author', 100),
      summary: text('summary', 600),
      content: text('content', 100000),
      image: text('image', 500),
      status: oneOf('status', ['published', 'draft']),
      featured: bool('featured'),
      views: readonly('views'),
      readMinutes: int('read_minutes', { nullable: true }),
      tags: json('tags'), relatedProductIds: json('related_product_ids'),
    },
  },
  users: {
    order: 't.id DESC',
    search: ['t.full_name', 't.username', 't.email'],
    fields: {
      fullName: text('full_name', 100, { required: true }),
      username: text('username', 50, { required: true }),
      email: text('email', 150, { required: true, email: true }),
      role: oneOf('role', ['admin', 'editor', 'user']),
    },
  },
}
