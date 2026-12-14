# Backend Module (`backend/`)

Chịu trách nhiệm (Java 21 + Spring Boot 3.x + PostgreSQL):
- Quản lý metadata bộ dữ liệu, mô hình, cấu hình thí nghiệm.
- Điều phối vòng đời tác vụ bất đồng bộ (`QUEUED -> PREPARING -> RUNNING -> EVALUATING -> COMPLETED / FAILED`) thông qua AI Worker (FastAPI).
- Lưu chỉ số `Dice`, `IoU`, `vCDR MAE`, đường dẫn artifacts và log vào PostgreSQL.
- Cung cấp REST API so sánh thí nghiệm và xuất báo cáo.
