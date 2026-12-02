# Lab 7 – Tổng hợp bài hiện có

| Phần | Nội dung trong thư mục |
| --- | --- |
| Bài trên lớp 1–2 | `Lab7_BT1-2/`: mã ESP32 PlatformIO, Wokwi, tài liệu và ảnh trong DOCX |
| Bài trên lớp 4 | `Lab7_B4/`: Arduino sketch điều khiển LED qua Blynk |
| Bài trên lớp 5 | `lab7_b5/`: dashboard HTML và cấu hình JSON |
| Bài tập về nhà 1 | `BTVN1_Lab7/run_station.py`: script trạm môi trường |
| Bài tập về nhà 2 | `BTVN2_Lab7/`: tài liệu ảnh minh chứng Dashboard, cảnh báo và thông báo Blynk |
| Bài tập về nhà 3 | `bai3/`: hướng dẫn phân quyền và kiểm thử cục bộ |

Bài trên lớp 3 chưa có trong tài liệu được cung cấp. Bài tập về nhà 2 có tài liệu ảnh minh chứng, chưa có mã nguồn riêng. Video của bài tập về nhà 1 lớn nên không đưa vào kho mã; bản gốc vẫn nằm trong `BTVN1_Lab7.rar` ở máy cục bộ.

**Lưu ý:** Bài 1–2 và bài 4 dùng Blynk, trong khi tài liệu bài tập về nhà 3 mô tả Customer/Group/Read theo ThingsBoard. Để thực hiện bài 3 trên cloud, dùng quy trình trong `bai3/README.md` và một tài khoản ThingsBoard hợp lệ. Không dùng mã Blynk để tự nhận là đã kiểm thử phân quyền ThingsBoard.

Để chạy script bài tập về nhà 1, đặt biến môi trường `BLYNK_AUTH_TOKEN` bằng token của thiết bị riêng; token cũ trong gói nguồn đã được loại khỏi bản tổng hợp.
