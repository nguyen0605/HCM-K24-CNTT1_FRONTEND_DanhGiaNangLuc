import { Link } from 'react-router-dom';
import { categoryNames } from '../data/sample.js';

function formatPrice(price) {
  return `${Number(price).toLocaleString('vi-VN')} ₫`;
}

export default function ProductRow({ product, onDelete }) {
  const isActive = product.status === 'active';

  return (
    <tr data-testid="product-row">
      <td data-label="Tên">{product.name}</td>
      <td data-label="SKU">{product.sku}</td>
      <td data-label="Danh mục">{categoryNames[product.category] || product.category}</td>
      <td data-label="Giá">{formatPrice(product.price)}</td>
      <td data-label="Tồn kho">
        {product.stock === 0 ? <span className="out-of-stock">Hết sách</span> : product.stock}
      </td>
      <td data-label="Trạng thái">
        <span
          data-testid="product-status"
          className={`badge ${isActive ? 'badge-active' : 'badge-inactive'}`}
        >
          {isActive ? 'Đang phát hành' : 'Ngừng phát hành'}
        </span>
      </td>
      <td data-label="Thao tác" className="actions">
        <Link className="btn btn-outline" data-testid="edit-button" to={`/products/${product.id}/edit`}>
          Sửa
        </Link>
        <button
          type="button"
          className="btn btn-danger"
          data-testid="delete-button"
          onClick={() => onDelete && onDelete(product)}
        >
          Xoá
        </button>
      </td>
    </tr>
  );
}
