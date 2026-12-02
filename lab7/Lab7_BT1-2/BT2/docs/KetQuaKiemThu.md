# Kết quả kiểm thử Lab 7

Chỉ ghi `PASS` sau khi quan sát được kết quả thực tế. Các mục dưới đây được cập nhật theo log thật của môi trường.

## Trạng thái Blynk Cloud

- Template: `Smart Environment` — Template ID `TMPL6-p2eQf_U`; mô tả đã lưu là `Lab 7 – No-code IoT Dashboard`.
- Datastreams đã tạo và kiểm tra trên giao diện: `Temperature V0`, `Humidity V1`, `LED Status V2`.
- Device: `ESP32_Lab7` đã tạo và được quan sát ở trạng thái `Online` khi Wokwi chạy firmware có cấu hình cục bộ.
- Web Dashboard đã lưu 2 Gauge (V0/V1) và 2 widget Label hiển thị giá trị (V0/V1). Giao diện Blynk hiện tại không cung cấp widget tên `Value Display`; Label là widget hiển thị giá trị tương đương.
- Dashboard Device đã nhận các giá trị thực tế `28 °C/65 %`, `35 °C/80 %` và `20 °C/45 %`.
- Sau khi kiểm thử lỗi cảm biến, mã nguồn đã được khôi phục về GPIO15 và build lại thành công; Wokwi khởi động lại, WiFi và Blynk kết nối lại bình thường.

## Kiểm tra hoàn thành Bài 1

| Hạng mục | Kết quả xác minh | Trạng thái |
|---|---|---|
| Đăng nhập Blynk Cloud | Giao diện Console mở bằng tài khoản người dùng | PASS |
| Template | `Smart Environment`, ESP32, WiFi; ID `TMPL6-p2eQf_U`; mô tả `Lab 7 – No-code IoT Dashboard` | PASS |
| Data Stream V0 | Temperature, Integer, 0–60, °C, mặc định 0 | PASS |
| Data Stream V1 | Humidity, Integer, 0–100, %, mặc định 0 | PASS |
| Data Stream V2 | LED Status, Integer, 0–1, không đơn vị, mặc định 0 | PASS |
| Device | `ESP32_Lab7`, tạo từ đúng Template | PASS |
| Cấu hình xác thực | Token lưu trong `include/secrets.h`, mẫu nằm ở `include/secrets.example.h` | PASS |

| Test ID | Nội dung | Kết quả thực tế | Trạng thái | Minh chứng |
|---|---|---|---|---|
| TC01 | Biên dịch chương trình | PlatformIO `[SUCCESS]`; firmware.bin và firmware.elf đã tạo | PASS | Hinh_2_3 |
| TC02 | Khởi động Wokwi | Wokwi Simulator chạy được trong VS Code; hiển thị Pause/Restart/Stop | PASS | Hinh_2_2 |
| TC03 | Kết nối WiFi | Serial: `WiFi connected: 10.13.37.2`; Wokwi báo Connected to Wokwi-GUEST | PASS | Hinh_2_4 |
| TC04 | Xác thực Blynk | Serial: `Blynk connected`; Device Blynk: `Online` | PASS | Hinh_2_5 |
| TC05 | Đọc DHT22 | Serial nhận dữ liệu hợp lệ từ DHT22 | PASS | Hinh_2_4 |
| TC06 | Gửi V0 | Dashboard nhận nhiệt độ 28, 35 và 20 °C | PASS | Hinh_2_7 |
| TC07 | Gửi V1 | Dashboard nhận độ ẩm 65, 80 và 45 % | PASS | Hinh_2_7 |
| TC08 | Gửi V2 = 0 | Serial lặp lại `LED: 0` | PASS | Hinh_2_4 |
| TC09 | Gauge nhiệt độ | Gauge V0 cấu hình 0–60; Dashboard nhận giá trị thực tế | PASS | Hinh_2_6 |
| TC10 | Gauge độ ẩm | Gauge V1 cấu hình 0–100; Dashboard nhận giá trị thực tế | PASS | Hinh_2_6 |
| TC11 | Value Display | Label tương đương hiển thị giá trị V0/V1 | PASS | Hinh_2_6 |
| TC12 | Đơn vị °C và % | Dashboard hiển thị đúng `°C` và `%` | PASS | Hinh_2_6 |
| TC13 | Thay đổi nhiệt độ | DHT22 28 → 35 → 20; Serial và Dashboard cập nhật | PASS | Hinh_2_8 |
| TC14 | Thay đổi độ ẩm | DHT22 65 → 80 → 45; Serial và Dashboard cập nhật | PASS | Hinh_2_8 |
| TC15 | Gửi định kỳ 3 giây | Quan sát nhiều dòng Serial lặp lại theo chu kỳ | PASS | Hinh_2_4 |
| TC16 | Dữ liệu cảm biến lỗi | Tạm đổi mã sang GPIO16 không nối; Serial lặp `Loi: khong doc duoc DHT22, bo qua lan gui nay.`; sau đó khôi phục GPIO15 | PASS | Log Serial |
| TC17 | Mất kết nối/kết nối lại | Dừng/chạy lại Wokwi; Serial ghi nhận lại `WiFi connected`, `Blynk connected` và dữ liệu cảm biến | PASS | Log Serial |

## Dữ liệu kiểm thử

| Trường hợp | Nhiệt độ | Độ ẩm | Trạng thái |
|---|---:|---:|---|
| Ban đầu | 28 °C | 65 % | PASS |
| Tăng | 35 °C | 80 % | PASS |
| Giảm | 20 °C | 45 % | PASS |
| Thấp | 0 °C | 0 % | PASS |
| Cao | 60 °C | 100 % | PASS |

## Vấn đề chưa giải quyết

- Không còn lỗi chức năng chưa xử lý trong phạm vi Bài 1–2. Mã nguồn cuối cùng đang dùng GPIO15, token vẫn nằm cục bộ trong `include/secrets.h`.
- Các ảnh minh chứng đã được quan sát trực tiếp trong phiên thực hành; nếu giảng viên yêu cầu file ảnh vật lý, lưu ảnh màn hình vào `evidence/Bai_1` và `evidence/Bai_2`.

