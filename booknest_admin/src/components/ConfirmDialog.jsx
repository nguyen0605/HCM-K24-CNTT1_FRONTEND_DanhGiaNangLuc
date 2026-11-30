export default function ConfirmDialog({ message, busy, onConfirm, onCancel }) {
  return (
    <div className="dialog-backdrop">
      <div
        className="dialog"
        data-testid="confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Xác nhận xoá"
      >
        <p className="dialog-message">{message}</p>
        <div className="dialog-actions">
          <button type="button" className="btn" data-testid="confirm-no" onClick={onCancel} disabled={busy}>
            Huỷ
          </button>
          <button
            type="button"
            className="btn btn-danger"
            data-testid="confirm-yes"
            onClick={onConfirm}
            disabled={busy}
          >
            Đồng ý
          </button>
        </div>
      </div>
    </div>
  );
}
