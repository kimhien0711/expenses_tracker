# Ví Của Tôi — Quản lý chi tiêu cá nhân

Ứng dụng web quản lý chi tiêu cá nhân bằng tiếng Việt, đơn vị tiền tệ **VND (₫)**. Theo dõi thu chi, lập ngân sách và phân tích chi tiêu — tất cả dữ liệu được lưu ngay trên trình duyệt của bạn, không cần đăng nhập.

## Tính năng

- **Tổng quan (Dashboard)** — Tổng thu, tổng chi, số dư và biểu đồ xu hướng theo thời gian.
- **Giao dịch** — Thêm, sửa, xóa giao dịch; tìm kiếm và lọc theo loại, danh mục.
- **Ngân sách** — Đặt hạn mức chi cho từng danh mục và theo dõi tiến độ trực quan.
- **Báo cáo & biểu đồ** — Phân tích chi tiêu theo danh mục và theo tháng bằng biểu đồ.

## Công nghệ

- **Next.js (App Router)** + **React**
- **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui**
- **Recharts** cho biểu đồ
- **localStorage** để lưu dữ liệu trên trình duyệt

## Cấu trúc thư mục

```
app/
  page.tsx              # Trang Tổng quan (Dashboard)
  transactions/page.tsx # Trang Giao dịch
  budget/page.tsx       # Trang Ngân sách
  reports/page.tsx      # Trang Báo cáo
  layout.tsx            # Layout gốc + Provider + Toaster
components/
  app-shell.tsx         # Khung điều hướng (sidebar)
  transaction-dialog.tsx# Hộp thoại thêm/sửa giao dịch
  transaction-list.tsx  # Danh sách giao dịch
  dashboard/            # Các thành phần của trang tổng quan
lib/
  store.tsx             # Quản lý state + localStorage
  types.ts              # Định nghĩa kiểu dữ liệu
  format.ts             # Định dạng tiền tệ, ngày tháng
  selectors.ts          # Hàm tính toán thống kê
```

## Chạy dự án

```bash
pnpm install
pnpm dev
```

Mở [http://localhost:3000](http://localhost:3000) để xem ứng dụng.

## Lưu ý về dữ liệu

Toàn bộ dữ liệu được lưu trong `localStorage` của trình duyệt. Dữ liệu chỉ tồn tại trên thiết bị này và sẽ mất nếu bạn xóa dữ liệu trình duyệt. Lần đầu mở ứng dụng, một vài giao dịch và danh mục mẫu sẽ được tạo sẵn để bạn dùng thử.
