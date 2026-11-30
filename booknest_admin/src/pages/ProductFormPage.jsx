import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/axiosClient.js';
import { useToast } from '../context/ToastContext.jsx';

const EMPTY_FORM = {
  name: '',
  sku: '',
  category: '',
  price: '',
  stock: '',
  status: 'active',
};

function validate(values) {
  const errors = {};
  const name = values.name.trim();
  if (name.length < 3 || name.length > 100) errors.name = 'Tên sản phẩm từ 3 đến 100 ký tự';

  if (!/^[A-Z]{2}-\d{5}$/.test(values.sku)) errors.sku = 'SKU có dạng AB-12345 (2 chữ in hoa, gạch ngang, 5 chữ số)';

  if (!values.category) errors.category = 'Vui lòng chọn danh mục';

  const price = Number(values.price);
  if (values.price === '' || !(price > 0)) errors.price = 'Giá phải lớn hơn 0';

  const stock = Number(values.stock);
  if (values.stock === '' || !Number.isInteger(stock) || stock < 0) errors.stock = 'Tồn kho là số nguyên không âm';

  return errors;
}

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [values, setValues] = useState(EMPTY_FORM);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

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

  useEffect(() => {
    if (!isEdit) return undefined;
    let active = true;
    setLoading(true);
    setLoadError(null);
    api
      .get(`/products/${id}`)
      .then((res) => {
        if (!active) return;
        const p = res.data;
        setValues({
          name: p.name,
          sku: p.sku,
          category: p.category,
          price: String(p.price),
          stock: String(p.stock),
          status: p.status || 'active',
        });
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 404) setLoadError('Không tìm thấy sản phẩm');
        else setLoadError(err.response?.data?.message || 'Không tải được sản phẩm');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEdit]);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined, general: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    const payload = {
      name: values.name.trim(),
      sku: values.sku,
      category: values.category,
      price: Number(values.price),
      stock: Number(values.stock),
      status: values.status,
    };

    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Đã cập nhật sản phẩm');
      } else {
        await api.post('/products', payload);
        showToast('Đã thêm sản phẩm');
      }
      navigate('/products');
    } catch (err) {
      const body = err.response?.data;
      if (body?.field) {
        setErrors((prev) => ({ ...prev, [body.field]: body.message }));
      } else if (err.response?.status === 404) {
        setErrors((prev) => ({ ...prev, general: 'Không tìm thấy sản phẩm' }));
      } else {
        setErrors((prev) => ({ ...prev, general: body?.message || 'Có lỗi xảy ra, vui lòng thử lại' }));
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="state" data-testid="loading">
        Đang tải…
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="state state-error">
        <p data-testid="error-message">{loadError}</p>
        <Link className="btn" to="/products">
          Về danh sách
        </Link>
      </div>
    );
  }

  return (
    <section>
      <div className="page-head">
        <h1>{isEdit ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
        <Link className="btn" to="/products">
          Quay lại
        </Link>
      </div>

      <form className="product-form" data-testid="product-form" onSubmit={handleSubmit} noValidate>
        {errors.general && (
          <p className="form-error" role="alert">
            {errors.general}
          </p>
        )}

        <div className="form-row">
          <label htmlFor="name">Tên sản phẩm</label>
          <input id="name" name="name" type="text" value={values.name} onChange={handleChange} />
          {errors.name && (
            <span className="field-error" data-testid="field-error-name">
              {errors.name}
            </span>
          )}
        </div>

        <div className="form-row">
          <label htmlFor="sku">SKU</label>
          <input id="sku" name="sku" type="text" value={values.sku} onChange={handleChange} placeholder="VD: VH-00001" />
          {errors.sku && (
            <span className="field-error" data-testid="field-error-sku">
              {errors.sku}
            </span>
          )}
        </div>

        <div className="form-row">
          <label htmlFor="category">Danh mục</label>
          <select id="category" name="category" value={values.category} onChange={handleChange}>
            <option value="">-- Chọn danh mục --</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.category && (
            <span className="field-error" data-testid="field-error-category">
              {errors.category}
            </span>
          )}
        </div>

        <div className="form-row">
          <label htmlFor="price">Giá</label>
          <input id="price" name="price" type="number" min="0" value={values.price} onChange={handleChange} />
          {errors.price && (
            <span className="field-error" data-testid="field-error-price">
              {errors.price}
            </span>
          )}
        </div>

        <div className="form-row">
          <label htmlFor="stock">Tồn kho</label>
          <input id="stock" name="stock" type="number" min="0" value={values.stock} onChange={handleChange} />
          {errors.stock && (
            <span className="field-error" data-testid="field-error-stock">
              {errors.stock}
            </span>
          )}
        </div>

        <div className="form-row">
          <label htmlFor="status">Trạng thái</label>
          <select id="status" name="status" value={values.status} onChange={handleChange}>
            <option value="active">Đang phát hành</option>
            <option value="inactive">Ngừng phát hành</option>
          </select>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" data-testid="submit-button" disabled={submitting}>
            Lưu
          </button>
        </div>
      </form>
    </section>
  );
}
