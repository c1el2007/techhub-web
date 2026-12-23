// Các nút chuyển trang: 1 2 3 ...
// total: tổng số mục, pageSize: số mục mỗi trang, page: trang đang xem
function Pagination({ total, pageSize, page, setPage }) {
  const pageCount = Math.ceil(total / pageSize);
  if (pageCount <= 1) return null; // chỉ có 1 trang thì không cần nút

  const pages = [];
  for (let i = 1; i <= pageCount; i++) {
    pages.push(i);
  }

  function goToPage(number) {
    setPage(number);
    window.scrollTo(0, 0);
  }

  return (
    <ul className="pagination justify-content-center mt-4">
      {pages.map((number) => (
        <li key={number} className={number === page ? "page-item active" : "page-item"}>
          <button className="page-link" onClick={() => goToPage(number)}>
            {number}
          </button>
        </li>
      ))}
    </ul>
  );
}

export default Pagination;
