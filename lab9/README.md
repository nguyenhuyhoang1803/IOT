# IOT Lab 9: Giám sát và Cảnh báo Nhiệt độ trên ThingsBoard

Thư mục này chứa toàn bộ mã nguồn, cấu hình Rule Chain (`flows.json`), dữ liệu kiểm thử (`samples.json`) và mô phỏng ESP32 trên Wokwi cho bài thực hành **Lab 9** (5 bài thực hành trên lớp và 3 bài tập về nhà).

## Cấu trúc thư mục

- `ex1_rule_chain/` – Bài 1: Tạo Rule Chain cơ bản và ghi log telemetry.
- `ex2_threshold_filter/` – Bài 2: Lọc dữ liệu nhiệt độ theo ngưỡng (`> 35 °C`).
- `ex3_create_alarm/` – Bài 3: Khởi tạo và cập nhật cảnh báo (`HighTemperatureAlert`).
- `ex4_email_alert/` – Bài 4: Chuyển đổi bản tin và gửi email cảnh báo qua SMTP.
- `ex5_full_pipeline/` – Bài 5: Kiểm thử toàn bộ luồng xử lý và debug các node.
- `hw1_severity_levels/` – BTVN 1: Phân cấp cảnh báo (`Warning` 30–35 °C, `Critical` > 35 °C kèm email).
- `hw2_telegram_alert/` – BTVN 2: Gửi cảnh báo tức thời qua Telegram Bot API.
- `hw3_auto_clear/` – BTVN 3: Tự động đóng cảnh báo khi nhiệt độ phục hồi (`< 28 °C`) và gửi thông báo ổn định.
- `esp32_template/` – Mẫu firmware ESP32 dùng chung cho Wokwi.
- `scripts/` – Script gửi dữ liệu mẫu, kiểm thử logic Rule Chain và kiểm thử tích hợp.

## 1. Khởi chạy môi trường Docker

Yêu cầu: Docker Desktop (Linux containers) và Node.js >= 18.

Khởi tạo cơ sở dữ liệu ThingsBoard lần đầu:

```powershell
docker compose run --rm -e INSTALL_TB=true -e LOAD_DEMO=true thingsboard-ce
```

Chạy các dịch vụ nền (ThingsBoard CE, Mailpit, Telegram mock):

```powershell
docker compose up -d
```

- **ThingsBoard UI:** `http://localhost:8080` (`tenant@thingsboard.org` / `tenant`)
- **Mailpit (xem email SMTP):** `http://localhost:8025`
- **Telegram Mock Server:** `http://localhost:8091/messages`

## 2. Hướng dẫn nạp Rule Chain và chạy thử

1. Vào **Rule chains → Add rule chain → Import rule chain**, chọn file `flows.json` của bài tương ứng.
2. Mở **Root Rule Chain**, thêm node **Rule Chain** nối từ đầu ra `Success` của **Save Timeseries** sang chuỗi vừa import rồi lưu lại.
3. Vào **Entities → Devices**, tạo thiết bị theo đúng tên trong bảng dưới đây và sao chép **Access token**.
4. Đặt biến môi trường token và chạy script gửi mẫu:

```powershell
$env:TB_DEVICE_TOKEN = "ACCESS_TOKEN_CUA_BAN"
npm.cmd run ex1
```

## 3. Danh sách bài thực hành & bài tập về nhà

| Thư mục | Tên thiết bị | Lệnh chạy | Kịch bản nhiệt độ (°C) |
| --- | --- | --- | --- |
| `ex1_rule_chain` | `Lab9-bai1` | `npm.cmd run ex1` | `27` |
| `ex2_threshold_filter` | `Lab9-bai2` | `npm.cmd run ex2` | `29 → 35 → 40` |
| `ex3_create_alarm` | `Lab9-bai3` | `npm.cmd run ex3` | `29 → 40 → 41` |
| `ex4_email_alert` | `Lab9-bai4` | `npm.cmd run ex4` | `29 → 40` |
| `ex5_full_pipeline` | `Lab9-bai5` | `npm.cmd run ex5` | `27 → 40 → 41` |
| `hw1_severity_levels` | `Lab9-bai1_vn` | `npm.cmd run hw1` | `29 → 30 → 35 → 40` |
| `hw2_telegram_alert` | `Lab9-bai2_vn` | `npm.cmd run hw2` | `29 → 40` |
| `hw3_auto_clear` | `Lab9-bai3_vn` | `npm.cmd run hw3` | `40 → 28 → 27 → 26` |

## 4. Mô phỏng ESP32 trên Wokwi

1. Tạo file `<thu_muc_bai>/wokwi/wokwi-secrets.h` với nội dung:
   ```cpp
   #define TB_DEVICE_TOKEN "ACCESS_TOKEN_CUA_BAN"
   ```
2. Build firmware bằng PlatformIO, ví dụ: `npm.cmd run build:ex1`.
3. Mở `diagram.json` trong VS Code, chọn `wokwi.toml` tương ứng và bấm chạy mô phỏng.

## 5. Kiểm thử tự động

Chạy bộ test kiểm tra toàn bộ cấu trúc và logic Rule Chain:

```powershell
npm.cmd test
```
