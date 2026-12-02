# Hướng dẫn thực hành Lab 7

## Phạm vi

Tài liệu này chỉ bao gồm Bài 1 và Bài 2 trên lớp theo `Lab 7.docx`. Không triển khai Bài 3–5 hoặc phần bài tập về nhà.

## Bài 1 – Blynk Cloud

1. Mở `https://blynk.cloud` và đăng nhập.
2. Tạo hoặc dùng lại Template `Smart Environment`, phần cứng ESP32, kết nối WiFi, mô tả `Lab 7 – No-code IoT Dashboard`.
3. Tạo các Data Stream: V0 Temperature, Integer, 0–60 °C; V1 Humidity, Integer, 0–100 %; V2 LED Status, Integer, 0–1, không đơn vị.
4. Tạo Device `ESP32_Lab7` từ Template.
5. Ghi Template ID, Template Name và Auth Token vào `include/secrets.h` trên máy cục bộ. Không chia sẻ Auth Token.

## Bài 2 – Dự án PlatformIO

- Board: `esp32dev`; framework Arduino; monitor 115200.
- DHT22 nối VCC–3V3, SDA–GPIO15, GND–GND; chân NC để hở.
- Mô hình Wokwi nằm trong `diagram.json`; dữ liệu khởi tạo 28 °C và 65 %.
- Chương trình đọc DHT22 mỗi 3 giây, làm tròn thành số nguyên, gửi V0/V1 và gửi V2 = 0.
- `Blynk.run()` và `BlynkTimer` được gọi không chặn trong `loop()`.

## Biên dịch và mô phỏng

Từ thư mục dự án chạy `pio run`. Chỉ chạy Wokwi sau khi build tạo được `.pio/build/esp32dev/firmware.bin` và `.elf`. Trong VS Code chọn Wokwi Simulator, chạy `diagram.json`, mở Serial Monitor và đối chiếu với Blynk Device Dashboard.

## Dashboard

Trong Web Dashboard Editor của Template tạo bốn widget: Gauge Temperature → V0 (0–60 °C), Gauge Humidity → V1 (0–100 %), và hai widget hiển thị giá trị V0/V1. Ở giao diện Blynk hiện tại không có mục tên `Value Display`, vì vậy dùng `Label` gắn lần lượt với V0 và V1 là phương án tương đương. Lưu Template, mở Dashboard của Device và kiểm tra dữ liệu ở đó.

## Vị trí chụp minh chứng

- Bài 1: đăng nhập, Template, ba Data Streams và Device đã che Auth Token.
- Bài 2: cây thư mục VS Code, sơ đồ Wokwi, log Build SUCCESS, Serial Monitor, Device Online, cấu hình widget, Dashboard ban đầu và Dashboard sau khi thay đổi DHT22.

## Lỗi thường gặp

- `pio` không nhận: dùng PlatformIO Core trong `C:\Users\tayb1\.platformio\penv\Scripts\pio.exe`.
- Build lỗi thiếu thư viện: xóa `.pio` rồi chạy lại `pio run` để PlatformIO cài dependency.
- DHT22 lỗi: kiểm tra đúng chân `SDA` và GPIO15 trong cả sơ đồ lẫn mã nguồn.
- Device Offline: kiểm tra Template ID, Auth Token, WiFi `Wokwi-GUEST` và kết nối Internet của Wokwi.
- Widget không có dữ liệu: kiểm tra đúng Device Dashboard và đúng V0/V1.

