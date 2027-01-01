# Frontend Module (`frontend/`)

Chịu trách nhiệm (React + TypeScript + Vite):
- Màn hình danh sách bộ dữ liệu & mô hình.
- Màn hình tạo & theo dõi tiến độ/log thí nghiệm theo thời gian thực (polling).
- Màn hình so sánh Baseline vs UP2D (biểu đồ `Dice`/`IoU`/`vCDR`) và xem ảnh **Gốc | GT | Baseline | UP2D | Uncertainty Map**.
- Xuất báo cáo kết quả thí nghiệm.

## Nối với backend

Các trang không gọi backend trực tiếp mà đi qua `src/api/`. Hiện `src/api/index.ts` dùng `localApi` (dữ liệu trong bộ nhớ, lấy từ `src/seed/`). Khi backend có API, viết `src/api/httpApi.ts` theo interface `Api` trong `src/api/types.ts`, rồi đổi một dòng trong `src/api/index.ts`. Đường dẫn `/api` đã được Vite chuyển tới `http://localhost:8080`.

| Hàm | Endpoint |
| :--- | :--- |
| `listDatasets`, `createDataset` | `GET`, `POST /api/v1/datasets` |
| `listModels`, `createModel` | `GET` (cần thống nhất), `POST /api/v1/models` |
| `listExperiments` | `GET /api/v1/experiments` (cần thống nhất) |
| `createExperiment` | `POST /api/v1/experiments` |
| `cancelExperiment` | `POST /api/v1/experiments/{id}/cancel` |

Các endpoint lấy theo đề cương mục 7. Dòng ghi "cần thống nhất" là endpoint đề cương chưa có.

Cần thống nhất với backend trước khi viết `httpApi`:

- Bảng `datasets` lưu một `image_count` cho mỗi dòng, còn giao diện cần số ảnh train, validation, test theo từng protocol.
- Bảng `experiments` lưu `dataset_id` và `model_id`, còn giao diện hiển thị theo tên.
- Bảng `experiment_metrics` lưu mỗi chỉ số một dòng (`metric_name`, `structure`), giao diện gộp thành một đối tượng.
- Đường dẫn ảnh kết quả (Baseline, UP2D, Uncertainty Map) lấy từ bảng `artifacts`.
