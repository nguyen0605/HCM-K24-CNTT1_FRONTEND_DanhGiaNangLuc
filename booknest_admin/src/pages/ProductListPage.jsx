import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import Pagination from '../components/Pagination.jsx';
import ProductTable from '../components/ProductTable.jsx';
import { useToast } from '../context/ToastContext.jsx';
import useProductSearch from '../hooks/useProductSearch.js';

const LIMIT = 8;

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showToast } = useToast();

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const rawPage = Number(searchParams.get('page'));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;

  const updateParams = useCallback(
    (patch) => {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(patch).forEach(([key, value]) => {
          if (value === null || value === undefined || value === '') next.delete(key);
          else next.set(key, String(value));
        });
        return next;
      });
    },
    [setSearchParams],
  );

  const [keyword, setKeyword] = useState(q);
  useEffect(() => {
    setKeyword((prev) => (prev === q ? prev : q));
  }, [q]);

  useEffect(() => {
    const trimmed = keyword.trim();
    if (trimmed === q) return undefined;
    const timer = setTimeout(() => {
      updateParams({ q: trimmed || null, page: 1 });
    }, 500);
    return () => clearTimeout(timer);
  }, [keyword, q, updateParams]);

  const [categories, setCategories] = useState([]);
  useEffect(() => {
    let active = true;
    api
      .get('/categories')
      .then((res) => {
        if (active) setCategories(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const { data, total, loading, error, refetch } = useProductSearch({
    q,
    category,
    status,
    page,
    limit: LIMIT,
  });

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  useEffect(() => {
    if (loading || error) return;
    const normalized = Math.min(page, totalPages);
    if (rawPage !== normalized) updateParams({ page: normalized });
  }, [loading, error, page, totalPages, rawPage, updateParams]);

  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function handleConfirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api.delete(`/products/${pendingDelete.id}`);
      setPendingDelete(null);
      showToast('Đã xoá sản phẩm');
      refetch();
    } catch (err) {
      setPendingDelete(null);
      showToast(err.response?.data?.message || 'Xoá thất bại, vui lòng thử lại');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section>
      <div className="page-head">
        <h1>Sản phẩm</h1>
        <Link to="/products/new" className="btn btn-primary" data-testid="add-button">
          Thêm sản phẩm
        </Link>
      </div>

      <div className="toolbar">
        <input
          type="search"
          data-testid="search-input"
          placeholder="Tìm theo tên hoặc SKU"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
        <select
          data-testid="category-filter"
          value={category}
          onChange={(e) => updateParams({ category: e.target.value || null, page: 1 })}
        >
          <option value="">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          data-testid="status-filter"
          value={status}
          onChange={(e) => updateParams({ status: e.target.value || null, page: 1 })}
        >
          <option value="">Tất cả trạng thái</option>
          <option value="active">Đang phát hành</option>
          <option value="inactive">Ngừng phát hành</option>
        </select>
      </div>

      {loading && (
        <div className="state" data-testid="loading">
          Đang tải…
        </div>
      )}

      {!loading && error && (
        <div className="state state-error">
          <p data-testid="error-message">{error}</p>
          <button type="button" className="btn" data-testid="retry-button" onClick={refetch}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && data.length === 0 && (
        <div className="state" data-testid="empty-state">
          Không có sản phẩm nào
        </div>
      )}

      {!loading && !error && data.length > 0 && (
        <>
          <ProductTable products={data} onDelete={setPendingDelete} />
          <Pagination page={page} totalPages={totalPages} onChange={(next) => updateParams({ page: next })} />
        </>
      )}

      {pendingDelete && (
        <ConfirmDialog
          message={`Bạn có chắc muốn xoá sản phẩm "${pendingDelete.name}"?`}
          busy={deleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setPendingDelete(null)}
        />
      )}
    </section>
  );
}
