# Lab 7 – Bài tập về nhà 3: phân quyền Dashboard

Đề yêu cầu tạo Device, Customer, User, gán Device cho Customer, tạo Dashboard trong Group, chia sẻ Group với quyền **Read**, rồi kiểm tra User chỉ xem được dữ liệu và không chỉnh sửa hay điều khiển thiết bị. Quy trình dưới đây dành cho giao diện ThingsBoard; tên menu có thể khác theo phiên bản.

## Thiết lập trên ThingsBoard

1. Đăng nhập bằng Tenant Administrator. Vào **Devices**, tạo `Lab7-ESP32`. Tạo telemetry `temperature`, `humidity` bằng thiết bị thật hoặc nhập dữ liệu giả lập.
2. Vào **Customers**, tạo `Lab7-Customer`. Trong Device, gán `Lab7-ESP32` cho Customer này.
3. Tạo Dashboard `Smart Environment`, thêm các widget nhiệt độ, độ ẩm và nút điều khiển. Đưa Dashboard và Device vào nhóm `Lab7` tương ứng.
4. Chia sẻ Dashboard/nhóm với `Lab7-Customer` ở quyền **Read**. Nếu hệ thống cho cấu hình quyền từng tài nguyên, chỉ cấp **Read** cho Dashboard và Device; không cấp quyền ghi telemetry, RPC hoặc thao tác điều khiển.
5. Trong Customer, tạo Customer User riêng, ví dụ `lab7-viewer`, với email của người kiểm thử. Gửi lời mời hoặc đặt mật khẩu qua luồng chính thức. Không lưu mật khẩu hay token vào Git.
6. Đăng nhập bằng tài khoản phụ trong cửa sổ ẩn danh. Xác nhận thấy Dashboard và số liệu; thử sửa Dashboard, gửi lệnh qua Switch và truy cập Device của Customer khác. Cả ba thao tác phải bị từ chối. Nếu Switch vẫn gửi được lệnh, bỏ widget điều khiển khỏi Dashboard chia sẻ hoặc siết quyền RPC của Device rồi kiểm tra lại.

## Kiểm thử cục bộ

`permissions.py` mô hình hóa đúng ma trận quyền mong đợi, giúp kiểm tra logic trước khi cấu hình cloud. Chạy:

```sh
cd lab7/bai3
python permissions.py
python -m unittest -v
```

Kiểm thử cục bộ không xác nhận cấu hình ThingsBoard thật. Cần tài khoản Tenant Administrator và tài khoản phụ để hoàn tất bước xác nhận trên cloud. Không có bằng chứng đăng nhập tài khoản phụ trong gói bài đã cung cấp.
