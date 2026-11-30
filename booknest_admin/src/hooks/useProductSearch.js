// Mục 4.3.4c – hook đã sửa.
// Khác bản AI ở chỗ: dùng AbortController để huỷ request cũ mỗi khi tham số đổi,
// nhờ vậy response chậm của từ khoá trước không thể ghi đè kết quả mới (race condition).
import { useCallback, useEffect, useState } from 'react';
import api from '../api/axiosClient.js';

export default function useProductSearch({ q = '', category = '', status = '', page = 1, limit = 8 }) {
  const [data, setData] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const refetch = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const query = { page: Math.max(1, Number(page) || 1), limit };
        if (q && q.trim()) query.q = q.trim();
        if (category) query.category = category;
        if (status) query.status = status;

        const res = await api.get('/products', { params: query, signal: controller.signal });
        if (!active) return;
        setData(res.data.data);
        setTotal(res.data.total);
      } catch (err) {
        if (!active || err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return;
        setError(err.response?.data?.message || err.message);
        setData([]);
        setTotal(0);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [q, category, status, page, limit, reloadKey]);

  return { data, total, loading, error, refetch };
}
