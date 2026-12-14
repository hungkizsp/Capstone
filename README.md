# UP2D-RA — Reproduction and Evaluation of UP2D for Optic Disc & Optic Cup Segmentation

Đồ án tốt nghiệp nhóm 5 thành viên (**UP2D-RA**): nghiên cứu, tái lập và đánh giá phương pháp **UP2D** (*Uncertainty-aware Progressive Pseudo-label Denoising for Source-Free Domain Adaptive Medical Image Segmentation*, arXiv:2510.26826 / *Neurocomputing* 2026) cho bài toán phân đoạn **Đĩa thị (OD)** và **Lõm đĩa thị (OC)** trên ảnh đáy mắt võng mạc, tích hợp nền tảng web quản lý thực nghiệm cục bộ.

> **Lưu ý:** Hệ thống phục vụ nghiên cứu học thuật và trình diễn thí nghiệm, **không dùng cho chẩn đoán lâm sàng**.

---

## 1. Cấu trúc Monorepo

```text
Capstone/
├── README.md                  # Tài liệu tổng quan & hướng dẫn cài đặt
├── .gitignore                 # Chặn dataset, checkpoint nặng (.pth), .venv, node_modules, target
├── .env.example               # Mẫu biến môi trường (đường dẫn dataset, DB, cổng dịch vụ)
├── docs/                      # Đề cương, từ điển thuật ngữ, ảnh minh họa trực quan, đặc tả API/DB
│   ├── UP2D_RA_Tu_Dien_Thuat_Ngu_Va_Huong_Dan_Doc_Hieu.md
│   └── visual_guides/         # Ảnh minh họa dữ liệu thật (không cần tải toàn bộ Dataset vẫn xem được)
├── configs/                   # File cấu hình YAML/JSON cho từng thí nghiệm (Baseline, UP2D, Ablation)
├── manifests/                 # File CSV chia nguồn/đích chống rò rỉ dữ liệu (không chứa file ảnh)
├── ai/                        # Python 3.11 + PyTorch + FastAPI AI Worker (Người 2 & Người 3)
├── backend/                   # Java 21 + Spring Boot 3.x + PostgreSQL (Người 4)
└── frontend/                  # React + TypeScript + Vite (Người 5)
```

---

## 2. Tài liệu đọc trước khi code (cho cả 5 thành viên)

Các bạn **chưa tải bộ dữ liệu về máy** hãy đọc trước:
1. [Từ điển Thuật ngữ & Hướng dẫn Đọc hiểu Trực quan](./docs/UP2D_RA_Tu_Dien_Thuat_Ngu_Va_Huong_Dan_Doc_Hieu.md)
2. Ảnh minh họa dữ liệu thật: [`docs/visual_guides/dataset_visual_comparison.png`](./docs/visual_guides/dataset_visual_comparison.png)
3. Ảnh minh họa thuật toán: [`docs/visual_guides/up2d_concepts_diagram.png`](./docs/visual_guides/up2d_concepts_diagram.png)
4. Đề cương & Kế hoạch triển khai: [`docs/`](./docs)

---

## 3. Phân công thành viên & Quy tắc Git

| Vai trò | Thư mục phụ trách chính | Tiền tố nhánh Git |
| :--- | :--- | :--- |
| **Người 1 — Research Lead** | `docs/`, `configs/` | `feat/docs-*` |
| **Người 2 — AI Core** | `ai/`, `configs/` | `feat/ai-*` |
| **Người 3 — Data, Eval & AI Worker** | `manifests/`, `ai/` | `feat/ai-*` |
| **Người 4 — Backend Java** | `backend/`, `docs/` | `feat/be-*` |
| **Người 5 — Frontend & QA** | `frontend/`, `docs/` | `feat/fe-*` |

**Quy tắc Git bắt buộc:**
- Không push trực tiếp vào `main`. Làm việc trên nhánh riêng rồi tạo Pull Request vào `dev` / `main`.
- Tuyệt đối không commit ảnh dataset, file `.pth`, `.env`, `node_modules/`, `target/`, `.venv/`.

---

## 4. Dữ liệu & Trọng số (Lưu cục bộ, không đưa lên Git)

Bộ dữ liệu (`REFUGE`, `Drishti-GS`, `RIM-ONE-r3`, `IDRID`) và trọng số khởi tạo (`mobilenet_v2-6a65762b.pth`) được chia sẻ qua kho lưu trữ nội bộ của nhóm.
1. Sao chép `.env.example` thành `.env` (file `.env` đã nằm trong `.gitignore`).
2. Trỏ `DATA_ROOT` và `CHECKPOINT_ROOT` tới thư mục chứa dữ liệu cục bộ trên máy của bạn.

---

## 5. Tài liệu tham khảo chính

- **UP2D:** Nguyen, T.-H., Bui-Tran, Q.-K., Ho, M. D., Lam, T. B., Vu, V., Nguyen, H.-T., Huynh, P., & Bagci, U. (2026). *UP2D: Uncertainty-aware Progressive Pseudo-label Denoising for Source-Free Domain Adaptive Medical Image Segmentation*. Neurocomputing / [arXiv:2510.26826](https://arxiv.org/abs/2510.26826).
- **FunduSegmenter (Baseline & Processed Datasets):** Zhao, Z., Mookiah, M. R. K., & Trucco, E. (2026). *FunduSegmenter: Leveraging the RETFound Foundation Model for Joint Optic Disc and Optic Cup Segmentation in Retinal Fundus Images*. TVST.
- **TT-SFUDA:** Tài liệu tham khảo kiến trúc phân pha Source-Free Unsupervised Domain Adaptation.
