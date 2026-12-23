"""Kiểm thử giao diện người dùng tự động bằng Playwright (Desktop + Mobile).

Chuẩn bị một lần:
    pip install playwright
    python -m playwright install chromium

Chạy thử (khi đang chạy "npm run dev" với VITE_USE_MOCK=true):
    python e2e/ui_test.py http://localhost:5173 e2e/screenshots
"""
import json
import os
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
BASE = (sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:5173').rstrip('/')
OUT = Path(sys.argv[2] if len(sys.argv) > 2 else 'e2e/screenshots')
OUT.mkdir(parents=True, exist_ok=True)

results = []
console_errors = []


def record(case, ok, detail=''):
    results.append({'case': case, 'ok': bool(ok), 'detail': detail})


def watch(page, label):
    page.on('console', lambda m: m.type == 'error' and console_errors.append(f'[{label}] {m.text}'))
    page.on('pageerror', lambda e: console_errors.append(f'[{label}] pageerror: {e}'))
    page.on('requestfailed', lambda r: console_errors.append(f'[{label}] requestfailed: {r.url}'))


def wait_ready(page):
    page.wait_for_timeout(180)
    page.wait_for_load_state('networkidle')
    page.wait_for_function("() => !document.querySelector('.placeholder-glow, .spinner-border')", timeout=8000)
    page.wait_for_timeout(200)


def prices(page):
    texts = page.locator('.product-card .price').all_inner_texts()
    return [int(''.join(ch for ch in t if ch.isdigit())) for t in texts]


with sync_playwright() as p:
    chrome = os.environ.get('CHROME_PATH')
    browser = p.chromium.launch(executable_path=chrome) if chrome else p.chromium.launch()

    # ---------- 1. Kiểm thử Desktop ----------
    ctx = browser.new_context(viewport={'width': 1366, 'height': 900}, device_scale_factor=1)
    page = ctx.new_page()
    watch(page, 'desktop')

    page.goto(BASE + '/')
    wait_ready(page)
    record('Trang chủ hiển thị Hero Banner', page.locator('.hero-title').is_visible())
    record('Trang chủ có 5 danh mục sản phẩm', page.locator('.category-card').count() == 5)
    record('Trang chủ hiển thị 8 sản phẩm nổi bật', page.locator('.product-card').count() == 8)
    record('Trang chủ hiển thị cụm tin tức', page.locator('.news-card').count() >= 4)
    record('Tiêu đề tab có TechHub', 'TechHub' in page.title(), page.title())
    page.screenshot(path=str(OUT / 'desktop-home.png'), full_page=True)

    # Danh sách sản phẩm + phân trang + lọc
    page.click('nav[aria-label="Menu chính"] >> text=Sản phẩm')
    wait_ready(page)
    record('Menu Sản phẩm mở /products', page.url.endswith('/products'), page.url)
    record('Trang 1 có 8 sản phẩm', page.locator('.product-card').count() == 8)
    record('Tổng 16 sản phẩm công khai (lọc bản hidden)', '16 thiết bị' in page.locator('.page-subtitle').inner_text())
    page.click('.pagination >> text=2')
    wait_ready(page)
    record('Trang 2 có 8 sản phẩm', 'page=2' in page.url and page.locator('.product-card').count() == 8)

    # Sắp xếp giá
    page.select_option('select[aria-label="Sắp xếp"]', 'price_asc')
    wait_ready(page)
    ps = prices(page)
    record('Sắp xếp giá tăng dần', ps == sorted(ps) and len(ps) == 8, str(ps))

    # Lọc còn hàng
    page.check('#inStockSwitch')
    wait_ready(page)
    record('Lọc chỉ hiện còn hàng (15 sp)', '15 thiết bị' in page.locator('.page-subtitle').inner_text())
    page.uncheck('#inStockSwitch')
    wait_ready(page)

    # Tìm kiếm không dấu
    page.fill('input[name="q"]', 'ban phim')
    page.press('input[name="q"]', 'Enter')
    wait_ready(page)
    found = page.locator('.product-card .product-name').all_inner_texts()
    record('Tìm không dấu "ban phim"', len(found) == 1 and 'KeyMaster' in found[0], str(found))

    # Chi tiết sản phẩm
    page.goto(BASE + '/products/1')
    wait_ready(page)
    record('Chi tiết sản phẩm iPhone 16 Pro', 'iPhone 16 Pro' in page.locator('.detail-title').inner_text())
    page.click('text=Thông số kỹ thuật')
    record('Tab Thông số hiển thị bảng cấu hình', page.locator('.specs-table tr').count() >= 4)

    # So sánh sản phẩm
    page.goto(BASE + '/compare')
    wait_ready(page)
    page.click('text=Thử so sánh 2 mẫu nổi bật')
    wait_ready(page)
    record('Bảng so sánh hiển thị 2 sản phẩm', page.locator('.compare-table thead th').count() == 3)

    # Tin tức & chi tiết bài viết
    page.goto(BASE + '/news')
    wait_ready(page)
    record('Trang tin tức hiển thị bài tiêu điểm + danh sách', page.locator('.news-card').count() == 6)
    page.locator('.news-card .news-title a').first.click()
    wait_ready(page)
    record('Mở chi tiết tin tức', page.locator('.article-title').is_visible() and page.locator('.sidebar-item').count() == 4)

    # Giới thiệu & Liên hệ, Admin, 404
    page.goto(BASE + '/contact')
    wait_ready(page)
    record('Trang Giới thiệu & Liên hệ', page.locator('form button[type="submit"]').is_visible())
    page.goto(BASE + '/admin')
    wait_ready(page)
    record('Route /admin hiển thị form đăng nhập quản trị', page.get_by_role('button', name='Đăng nhập').is_visible())
    page.fill('#email', 'admin@techhub.vn')
    page.fill('#password', 'admin123')
    page.click('button:has-text("Đăng nhập")')
    wait_ready(page)
    record('Đăng nhập Admin mở Dashboard thành công', '/admin/dashboard' in page.url and page.locator('.stat-card').count() == 4)
    page.click('a[href="/admin/products"]')
    wait_ready(page)
    record('Trang Quản lý Sản phẩm tải bảng + tìm kiếm', page.locator('table tbody tr').count() >= 1)
    page.goto(BASE + '/duong-dan-sai')
    wait_ready(page)
    record('Trang 404 hiển thị đúng', page.locator('.not-found-code').is_visible())
    ctx.close()

    # ---------- 2. Kiểm thử Mobile (390x844) ----------
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    watch(page, 'mobile')
    for path in ['/', '/products', '/products/1', '/news', '/news/1', '/compare', '/contact']:
        page.goto(BASE + path)
        wait_ready(page)
        overflow = page.evaluate('() => document.documentElement.scrollWidth - document.documentElement.clientWidth')
        record(f'Mobile không tràn ngang ({path})', overflow <= 0, f'overflow={overflow}px')
    ctx.close()
    browser.close()

passed = sum(r['ok'] for r in results)
for r in results:
    print(('PASS ' if r['ok'] else 'FAIL ') + r['case'] + ('' if r['ok'] else f"  -> {r['detail']}"))
print(f'\n{passed}/{len(results)} ca đạt')
print('Lỗi console:', json.dumps(console_errors, ensure_ascii=False, indent=1) if console_errors else 'không có')
(OUT / 'results.json').write_text(json.dumps({'results': results, 'console_errors': console_errors}, ensure_ascii=False, indent=1))
