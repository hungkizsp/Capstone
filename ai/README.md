# AI Module (`ai/`)

Chịu trách nhiệm:
- Data loader & `manifest.csv` chống rò rỉ dữ liệu.
- Mô hình `DeepLabV3+ (MobileNetV2)` (Source Baseline).
- Các thành phần `UP2D` (`UG-EMA`, `Quantile-based Entropy Filtering`, `Refined Prototype Filtering`).
- Bộ đánh giá độc lập (`OD/OC Dice`, `OD/OC IoU`, `95% Bootstrap CI`, `vCDR MAE`, ảnh overlay & uncertainty map).
- FastAPI Worker nhận job bất đồng bộ từ Spring Boot.
