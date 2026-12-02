# Lab 7 – Bài 4. Điều khiển LED bằng Switch và Slider

Dùng Blynk IoT để bật, tắt và chỉnh độ sáng LED trên ESP32. ESP32 gửi ngược mức độ sáng đã áp dụng để quan sát trên Dashboard.

## 1. Chuẩn bị và đấu nối

- ESP32 Dev Module, 1 LED, 1 điện trở 220–330 Ω và Wi-Fi 2,4 GHz.
- Nối GPIO 25 → điện trở → chân dài LED (anode). Nối chân ngắn LED (cathode) → GND.
- Trong Arduino IDE, cài gói board **esp32 by Espressif Systems** (phiên bản 3.x) và thư viện **Blynk**. Chọn board **ESP32 Dev Module** và cổng COM của ESP32.

## 2. Tạo Datastream và gán widget Blynk

Trong Blynk Console, mở **Developer Zone → My Templates**. Tạo hoặc mở template **Smart Environment** với phần cứng ESP32 và kiểu kết nối Wi-Fi. Trong **Datastreams**, tạo ba luồng loại **Virtual Pin**.

| Pin | Tên Datastream | Kiểu dữ liệu | Min–Max | Mặc định | Widget trên Web Dashboard |
| --- | --- | --- | --- | --- | --- |
| V3 | Công tắc LED | Integer | 0–1 | 0 | Switch, 0 là OFF và 1 là ON |
| V4 | Độ sáng cài đặt | Integer | 0–100 | 50 | Slider, bước 1, đơn vị % |
| V5 | Độ sáng phản hồi | Integer | 0–100 | 0 | Gauge, đơn vị % |

Vào **Web Dashboard → Edit** của template, thêm ba widget, liên kết từng widget với pin trong bảng rồi lưu bố cục. Nếu đã có thiết bị dùng template này, mở thiết bị đó trong **Devices**. Nếu chưa có, tạo **New Device → From Template** và chọn **Smart Environment**.

## 3. Nạp chương trình

1. Mở `Lab7_B4.ino` trong Arduino IDE.
2. Điền `BLYNK_TEMPLATE_ID`, `BLYNK_TEMPLATE_NAME` và `BLYNK_AUTH_TOKEN` theo mục **Device Info** của thiết bị. Thay `WIFI_SSID` và `WIFI_PASSWORD` bằng thông tin Wi-Fi của bạn.
3. Nạp chương trình, mở **Serial Monitor** ở 115200 baud và chờ thiết bị báo **Online** trên Blynk.
4. Mở Dashboard của thiết bị trong **Devices** để thử Switch và Slider.

## 4. Kiểm tra

| Thao tác | Kết quả dự kiến trên LED và Blynk |
| --- | --- |
| Khởi động ESP32 | Switch OFF, Slider 50%, Gauge 0%, LED tắt |
| Gạt Switch sang ON | LED sáng theo mức 50%, Gauge hiển thị 50% |
| Kéo Slider về 0%, rồi lên 100% khi Switch đang ON | LED lần lượt tắt rồi sáng tối đa. Gauge lần lượt hiển thị 0% và 100% |
| Gạt Switch sang OFF, rồi kéo Slider về 30% | Slider hiển thị 30%, LED tắt và Gauge giữ 0% |
| Bật Switch trở lại | LED hoạt động theo mức 30% và Gauge hiển thị 30% |

Gauge V5 hiển thị mức PWM mà chương trình áp dụng dưới dạng phần trăm. Khi mất kết nối rồi kết nối lại, ESP32 gửi lại trạng thái đang giữ tới Dashboard. Khởi động lại ESP32 sẽ đưa Switch về OFF và Slider về 50%.
