# Kết quả kiểm thử Lab 9

Ngày 04/12/2026, cả tám firmware được build bằng PlatformIO và cả tám sơ đồ qua Wokwi CLI lint với `--warnings-as-errors`. Wokwi CLI báo thông tin về mã board ESP32 DevKitC, ở mức info. Bộ `npm.cmd test` qua 13/13 kiểm tra.

| Bài | Kết quả trên ThingsBoard CE 4.3.1.9 |
| --- | --- |
| `bai1` | Root chuyển mẫu 27 °C sang `Smart_Environment_Alert`. Có log nhận telemetry. |
| `bai2` | 29 và 35 °C vào nhánh thường, 40 °C vào nhánh vượt ngưỡng. |
| `bai3` | 40 °C mở alarm Critical. 41 °C cập nhật alarm đang mở. |
| `bai4` | Mailpit nhận thư SMTP cho mẫu 40 °C. |
| `bai5` | Chuỗi nhận 27 → 40 → 41 °C và Mailpit nhận một thư Critical. |
| `bai1_vn` | 30 và 35 °C ghi Warning. 40 °C ghi Critical và gửi thư. |
| `bai2_vn` | Node REST gửi bản tin cho Telegram demo có tên thiết bị, nhiệt độ và thời gian. |
| `bai3_vn` | Alarm giữ mở ở 28 °C và đóng ở 27 °C. Hộp thư chỉ nhận một thư phục hồi khi gửi tiếp 26 °C. |

Tám lệnh `npm.cmd run <tên_bài>` trong README được chạy trên các thiết bị riêng. ThingsBoard trả HTTP 2xx cho 22/22 mẫu và **Latest telemetry** khớp mẫu cuối của từng bài. Lượt `npm.cmd run test:platform` kiểm tra lại alarm, Mailpit và Telegram demo, đạt 8/8 bài. Cả tám sơ đồ qua Wokwi lint và đều có đủ `firmware.bin` cùng `firmware.elf`.

Bài tích hợp dùng SMTP cục bộ và bộ nhận HTTP thử. Mô phỏng ESP32 trực tiếp trong Wokwi, hộp thư ngoài Mailpit và nhóm Telegram thật chưa được kiểm thử.
