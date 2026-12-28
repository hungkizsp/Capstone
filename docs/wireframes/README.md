# Wireframe 5 màn hình (UP2D-5)

Wireframe tương tác: mở [`wireframe.html`](./wireframe.html) bằng trình duyệt. Ảnh tĩnh ở cuối trang.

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

## Ảnh màn hình

### Home

![Giao diện Home](./ui-00-home.png)

### Bộ dữ liệu

| Wireframe | Giao diện |
| :---: | :---: |
| ![Wireframe Bộ dữ liệu](./01-bo-du-lieu.png) | ![Giao diện Bộ dữ liệu](./ui-01-bo-du-lieu.png) |

### Tạo thí nghiệm

| Wireframe | Giao diện |
| :---: | :---: |
| ![Wireframe Tạo thí nghiệm](./02-tao-thi-nghiem.png) | ![Giao diện Tạo thí nghiệm](./ui-02-tao-thi-nghiem.png) |

### Theo dõi chạy

| Wireframe | Giao diện |
| :---: | :---: |
| ![Wireframe Theo dõi chạy](./03-theo-doi-chay.png) | ![Giao diện Theo dõi chạy](./ui-03-theo-doi-chay.png) |

### Kết quả & Ảnh

| Wireframe | Giao diện |
| :---: | :---: |
| ![Wireframe Kết quả & Ảnh](./04-ket-qua-anh.png) | ![Giao diện Kết quả & Ảnh](./ui-04-ket-qua-anh.png) |

### So sánh

| Wireframe | Giao diện |
| :---: | :---: |
| ![Wireframe So sánh](./05-so-sanh.png) | ![Giao diện So sánh](./ui-05-so-sanh.png) |
