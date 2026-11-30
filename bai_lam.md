# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:**02 
- **Họ tên:** Vũ Đăng Nguyên
- **Lớp:**K24-HCM-CNTT1
- **Link repository:**https://github.com/nguyen0605/HCM-K24-CNTT1_FRONTEND_DanhGiaNangLuc.git
- **Hệ điều hành (Windows/macOS):**Window
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):**fc4584022e302a961565d34b764a78649027ba86
- **Phiên bản Node.js (gõ `node -v`):**v24.14.1

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục booknest_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API ở chế độ chậm: npm run api:cham (cùng lúc chạy npm run dev).
2. Mở http://localhost:5173/products.
3. Gõ vào ô tìm kiếm "tieu" rồi đợi hơn 500ms để hook gọi request (request này trễ 2,5 giây).
4. Trong lúc request "tieu" còn đang chờ, sửa ô tìm kiếm thành "comic" và đợi hơn 500ms (request "comic" chỉ trễ ~0,1 giây).
```

Kết quả hiển thị:

```text
Bảng lúc đầu hiện kết quả của "comic" (các "Truyện tranh ..."), sau đó khoảng 2 giây bị thay bằng kết quả của "tieu" (các "Tiểu thuyết ..."),
dù ô tìm kiếm vẫn đang hiển thị "comic". Danh sách không khớp với từ khoá hiện tại.
```

Kết quả đúng:

```text
Danh sách phải giữ kết quả của từ khoá mới nhất "comic" (các "Truyện tranh ..."); response chậm của "tieu" phải bị huỷ/bỏ qua.
```

#### b) Vì sao hook hiển thị sai

Hook gọi API trong `useEffect` nhưng không huỷ (abort) request cũ khi tham số đổi, nên các request chạy song song. Request của từ khoá cũ (chậm 2,5 giây) về sau vẫn gọi `setData`/`setTotal`, ghi đè kết quả mới hơn — hiện tượng race condition. Ngoài ra `setLoading(false)` của request cũ cũng có thể tắt trạng thái tải sai thời điểm.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

Hook mới tạo `AbortController` trong mỗi `useEffect` và gọi `controller.abort()` ở hàm cleanup, nên khi `q`/`category`/`status`/`page` đổi thì request cũ bị huỷ. Response đến muộn của request cũ bị bỏ qua (kiểm tra `active` và lỗi `CanceledError`), nhờ đó danh sách luôn khớp tham số hiện tại. Ô tìm kiếm ở trang danh sách còn được debounce 500ms trước khi ghi `q` lên URL để giảm số request.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook `useProductSearch` tải `/api/products` theo q, category, status, page; trang danh sách có tìm kiếm debounce 500ms, lọc, phân trang, đồng bộ URL. | `useProductSearch` + `ProductListPage.jsx` (bản AI đầu tiên chưa có AbortController) | Sửa | AI không huỷ request cũ khi đổi từ khoá nên response chậm về sau ghi đè kết quả mới (race condition). | Chạy `npm run api:cham`, gõ "tieu" rồi "comic": trước khi sửa thấy kết quả "tieu" đè lên "comic"; sau khi thêm AbortController danh sách giữ đúng kết quả "comic". |
| 2 | Viết form thêm/sửa sản phẩm React, validate tên 3–100 ký tự, SKU dạng AB-12345, giá > 0, tồn kho nguyên không âm; hiện lỗi dưới từng trường. | `ProductFormPage.jsx` | Giữ (chỉnh nhỏ `name` của input cho khớp `field-error-<field>`) | Logic validate khớp quy tắc đề và tái dùng cho cả thêm lẫn sửa. | Bấm Lưu với SKU sai: hiện lỗi `field-error-sku` và không gọi API; submit hợp lệ tạo sản phẩm, quay về danh sách kèm toast "Đã thêm sản phẩm". |

## Ghi chú (không tính điểm)

- Từ khoá chỉ có khoảng trắng: `keyword.trim()` rỗng nên không gửi tham số `q`, danh sách quay về không lọc.
- `page=-3` hoặc `page` không phải số nguyên: coi như `page=1` trước khi gọi API.
- `page=999` vượt quá tổng số trang: sau khi có `total`, tự chuẩn hoá về trang cuối và cập nhật lại URL, tránh màn hình trống.
- Khi xoá sản phẩm cuối của trang cuối, danh sách tự lùi về trang còn dữ liệu.
- Debounce 500ms cho ô tìm kiếm, và mỗi lần đổi từ khoá/bộ lọc đều đưa `page` về 1.
