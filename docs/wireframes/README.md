# Wireframe 5 màn hình (UP2D-5)

Mở [`wireframe.html`](./wireframe.html) bằng trình duyệt để xem cả 5 màn hình. Bản PNG được đính kèm trên Jira vì `.gitignore` chặn `*.png` ngoài `docs/visual_guides/`.

| Màn hình | URL khi chạy `npm run dev` | Nội dung chính |
| :--- | :--- | :--- |
| Bộ dữ liệu | `/#datasets` | Vai trò miền, số ảnh từng tập, loại nhãn; danh sách mô hình |
| Tạo thí nghiệm | `/#new-experiment` | Phương pháp, bộ dữ liệu đích, mô hình, protocol A/B, tham số |
| Theo dõi chạy | `/#monitor` | Trạng thái, tiến độ epoch, nhật ký, lỗi, hủy thí nghiệm |
| Kết quả & Ảnh | `/#results` | Dice/IoU riêng OD và OC, vCDR MAE; Gốc, GT, Baseline, UP2D, Uncertainty Map |
| So sánh | `/#compare` | Baseline và UP2D trên cùng bộ dữ liệu, cùng protocol |

- Ngoài 5 màn hình trên có thêm trang Home (`/#home`, mở khi vào web hoặc bấm logo): giới thiệu OD, OC, vCDR trên ảnh mẫu, so sánh màu và độ sáng của 1.541 ảnh trong dataset, minh họa cách UP2D lọc nhãn giả. Trang này không có trong wireframe.
- Dữ liệu ban đầu trong `frontend/src/seed/` lấy từ tài liệu, manifest và `configs/` của nhóm. Chỉ số hiển thị "Chưa có" cho tới khi có kết quả mô hình.
- IDRiD chỉ có nhãn OD nên OC và vCDR hiển thị "Không áp dụng".
