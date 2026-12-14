# Từ điển Thuật ngữ & Hướng dẫn Đọc hiểu Trực quan Dự án UP2D-RA

> **Mục đích tài liệu:** Giúp toàn bộ 5 thành viên trong nhóm (kể cả các bạn chưa tải bộ dữ liệu về máy và chưa từng làm AI y khoa) hiểu thống nhất **100% các thuật ngữ, hình ảnh dữ liệu và cơ chế thuật toán** trước khi bước vào viết code.
>
> **Cách chia sẻ cho các bạn chưa cài Dataset:** Chỉ cần gửi thư mục `docx/` (gồm file `.md` này và thư mục `visual_guides/` chứa 2 ảnh PNG đi kèm). Không cần tải hàng GB dữ liệu gốc vẫn review và đối chiếu được đầy đủ.

---

## Phần A — Hướng dẫn các bạn chưa cài Dataset xem và đối chiếu hình ảnh

### Bước 1: Mở ảnh minh họa dữ liệu thật
Mở ảnh: [`./visual_guides/dataset_visual_comparison.png`](./visual_guides/dataset_visual_comparison.png)

![Minh hoa du lieu thuc te](./visual_guides/dataset_visual_comparison.png)

Hãy đọc bức ảnh này theo **3 hàng (3 bệnh viện/nguồn máy chụp)** và **4 cột (4 bước nhìn dữ liệu)**:

1. **Quan sát theo chiều dọc (Cột 1 — Hiểu thế nào là *Domain Shift*):**
   - **Hàng 1 (`REFUGE - g0001.png`)**: Ảnh chụp bằng máy Zeiss Visucam 500, nền tối rõ mép tròn bên trái, vùng đĩa thị sáng cam rực, mạch máu nét.
   - **Hàng 2 (`Drishti-GS - drishtiGS_002.png`)**: Ảnh tối hơn, màu đỏ sậm, ranh giới giữa đĩa thị và lõm đĩa thị khá mờ.
   - **Hàng 3 (`RIM-ONE-r3 - G-1-L.png`)**: Đĩa thị rất sáng, ngả vàng nhạt, độ tương phản khác hẳn 2 hàng trên.
   - **Kết luận rút ra:** Cùng là mắt người, nhưng chụp ở 3 bệnh viện/máy khác nhau nên màu sắc, độ sáng, độ nét khác nhau → đó chính là **Domain Shift** (sự dịch chuyển miền dữ liệu).

2. **Quan sát từ trái qua phải (Cột 1 → Cột 4 — Hiểu *Mask*, *OD*, *OC* và *vCDR*):**
   - **Cột 1:** Ảnh màu cắt quanh vùng đĩa thị kích thước `800 × 800` (gọi là **ROI**).
   - **Cột 2 (Mask gốc):** Tấm nhãn do bác sĩ vẽ sẵn.
     - Vùng **trắng (`255`)** = Nền (Background).
     - Vùng **xám (`128`)** = Viền đĩa thị (**OD rim**).
     - Vùng **đen (`0`)** = Lõm đĩa thị (**OC - Cup**).
   - **Cột 3 (Overlay):** Chồng Cột 2 lên Cột 1 để nhìn bằng mắt thật:
     - Vùng **Xanh lá** là viền đĩa thị, vùng **Đỏ** ở giữa là lõm đĩa thị.
     - **Lưu ý sống còn:** Toàn bộ **Đĩa thị (OD)** = **Xanh lá + Đỏ** (`Class 1 + Class 2`), không phải chỉ mỗi phần xanh lá!
   - **Cột 4 (Đo đường kính dọc `vCDR`):**
     - Vạch xanh lá là chiều cao toàn bộ **OD**; vạch đỏ là chiều cao **OC**.
     - Lấy $\text{vCDR} = \frac{\text{Chiều cao OC}}{\text{Chiều cao OD}}$: trên 3 ảnh mẫu ta thấy `0.624` (REFUGE), `0.748` (Drishti-GS), `0.685` (RIM-ONE-r3). Chỉ số này giúp bác sĩ sàng lọc bệnh tăng nhãn áp (**Glaucoma**).

---

### Bước 2: Mở ảnh minh họa thuật toán (Dice/IoU, Entropy, Prototype)
Mở ảnh: [`./visual_guides/up2d_concepts_diagram.png`](./visual_guides/up2d_concepts_diagram.png)

![Minh hoa cac thuat ngu cot loi](./visual_guides/up2d_concepts_diagram.png)

Hãy đối chiếu **3 biểu đồ từ trái sang phải**:
1. **Hình 1 (Dice & IoU):** Trên lưới `8×8` ô vuông, vùng đúng là `16` ô, vùng mô hình đoán là `16` ô, phần trùng nhau màu xanh lá là `12` ô (thiếu `4` ô xanh dương, dư `4` ô đỏ). Kết quả ra `Dice = 0.75`, `IoU = 0.60`.
2. **Hình 2 (Entropy / Độ bất định):**
   - Cột xanh lá: mô hình đoán `[Nền: 0.97, Viền OD: 0.02, OC: 0.01]` → cực kỳ chắc chắn → Entropy $H = 0.15$ (thấp).
   - Cột cam: mô hình đoán `[Nền: 0.04, Viền OD: 0.49, OC: 0.47]` → đang phân vân 50/50 giữa OD và OC ở ranh giới mờ → Entropy $H = 0.83$ (cao).
3. **Hình 3 (Refined Prototype Filtering - RPF):** Các chấm xanh lá là đặc trưng của `OD`, các chấm xanh dương là đặc trưng của `OC`, hai ngôi sao là **Prototype** (tâm đại diện của từng lớp). Dấu **`X` màu đỏ** là một pixel nhiễu: xác suất đầu ra bảo nó là `OC`, nhưng tọa độ đặc trưng của nó lại nằm sát ngôi sao `OD` → RPF phát hiện mâu thuẫn và **lọc bỏ nhãn giả sai này**.

---

## Phần B — Từ điển Thuật ngữ Chi tiết (5 Nhóm)

### Nhóm 1: Thuật ngữ Y khoa & Dữ liệu

| Thuật ngữ | Nghĩa dễ hiểu | Đối chiếu thực tế trong dự án |
| :--- | :--- | :--- |
| **Fundus Image** | Ảnh chụp đáy mắt (võng mạc) bằng máy chuyên dụng. | Các ảnh trong `Datasets/REFUGE`, `Drishti-GS`, `RIM-ONE-r3`, `IDRID`. |
| **Optic Disc (OD)** | **Đĩa thị** — vùng hình tròn/oval sáng nơi dây thần kinh thị giác đi vào mắt. | Trong mask và metric của ta, **OD = Viền OD (`128`) + Lõm OC (`0`)**. |
| **Optic Cup (OC)** | **Lõm đĩa thị** — phần hõm sáng hơn nằm lọt thỏm bên trong đĩa thị. | Phần màu đen (`0`) trên Mask gốc, màu đỏ trên ảnh Overlay. |
| **OD Rim (Neuroretinal Rim)** | Phần vành mô thần kinh nằm giữa mép ngoài OD và mép của OC. | Phần màu xám (`128`) trên Mask gốc, màu xanh lá trên ảnh Overlay. |
| **vCDR (Vertical Cup-to-Disc Ratio)** | Tỉ lệ giữa chiều cao dọc của OC và chiều cao dọc của OD. Người bình thường thường nhỏ; bệnh Glaucoma làm OC rộng ra nên vCDR tăng cao. | Xem Cột 4 của `dataset_visual_comparison.png` (ví dụ `0.624`, `0.748`, `0.685`). |
| **ROI (Region of Interest)** | Vùng ảnh quan tâm đã được cắt gọn quanh đĩa thị thay vì giữ cả bức ảnh đáy mắt rất lớn (vốn toàn nền đen xung quanh). | Ảnh gốc `REFUGE` là `2124×2056`, đã cắt sẵn thành ROI `800×800` trong thư mục `ROIs/images`. |
| **Ground Truth (GT)** | Nhãn chuẩn (mặt nạ đúng) do bác sĩ nhãn khoa khoanh vùng sẵn để làm đáp án chấm điểm mô hình. | Các file trong thư mục `ROIs/masks`. |
| **Source Domain (Miền nguồn)** | Bộ dữ liệu **có đầy đủ nhãn chuẩn** dùng để huấn luyện mô hình ban đầu. | **`REFUGE`** (`400` train + `400` val, test `400`). |
| **Target Domain (Miền đích)** | Bộ dữ liệu từ bệnh viện/máy chụp khác mà ta muốn mô hình thích nghi để chạy tốt trên đó. | **`Drishti-GS`** (`50` adapt / `51` test) và **`RIM-ONE-r3`** (`99` adapt / `60` test). |
| **IDRiD (OD-only)** | Bộ dữ liệu bổ sung chỉ có nhãn chuẩn **OD** (`0` và `255`), **không có nhãn OC**. | Dùng cho thí nghiệm mở rộng đánh giá riêng OD, không trộn vào bảng OC. |
| **Data Leakage (Rò rỉ dữ liệu)** | Lỗi nghiêm trọng khi mô hình "nhìn trộm" đáp án (mask) của tập Test hoặc tập Target trong lúc huấn luyện/thích nghi, làm điểm cao ảo. | Cấm tuyệt đối code thích nghi đọc thư mục `masks` của `Drishti-GS/training`, `RIM-ONE-r3/training` và toàn bộ tập `testing`. |

---

### Nhóm 2: Thuật ngữ Kiến trúc Mô hình & Huấn luyện AI

| Thuật ngữ | Nghĩa dễ hiểu | Liên hệ với dự án |
| :--- | :--- | :--- |
| **Semantic Segmentation** | Bài toán phân loại **từng pixel** một trong ảnh thuộc lớp nào (`0=Nền`, `1=Viền OD`, `2=OC`). | Đầu vào là 1 ảnh `3×512×512`, đầu ra là 1 bản đồ nhãn `512×512`. |
| **Backbone / Encoder** | Phần mạng nơ-ron đứng đầu, làm nhiệm vụ đọc ảnh thô và trích xuất các đặc trưng (cạnh, hình khối, độ sáng, mạch máu). | Dự án dùng **`MobileNetV2`** (nhẹ, chạy vừa GPU laptop 4GB VRAM, đã có sẵn trọng số `mobilenet_v2-6a65762b.pth`). |
| **DeepLabV3+** | Kiến trúc mạng Segmentation nổi tiếng: dùng **ASPP** (nhìn vật thể ở nhiều kích thước phóng to/thu nhỏ khác nhau) kết hợp nhánh Decoder để vẽ lại đường biên sắc nét. | Là kiến trúc chính mà bài báo **UP2D** sử dụng (kết hợp với backbone MobileNetV2). |
| **Feature Map** | Tập hợp các ma trận đặc trưng nằm ở tầng giữa bên trong mạng (trước khi ra kết quả phân lớp cuối cùng). | Dùng để trích vector đặc trưng cho bước **Refined Prototype Filtering (RPF)**. |
| **Logits** | Điểm số thô (chưa quy về 0..1) mà mô hình xuất ra cho 3 lớp tại mỗi pixel. | Tensor kích thước `(Batch, 3, 512, 512)`. |
| **Softmax & Argmax** | `Softmax` biến 3 điểm số `Logits` thành 3 **xác suất** cộng lại bằng `1.0` (ví dụ `[0.05, 0.80, 0.15]`). `Argmax` chọn **chỉ số lớp có xác suất lớn nhất** (`1`). | Dùng `Softmax` để tính Entropy/Loss; dùng `Argmax` để vẽ ra mặt nạ dự đoán cuối cùng. |
| **Loss Function (Hàm mất mát)** | Thước đo mức độ "đoán sai" của mô hình so với đáp án. Mô hình học bằng cách chỉnh trọng số để giảm Loss này xuống nhỏ nhất. | Pha Source dùng `CrossEntropyLoss + DiceLoss`. |
| **Epoch & Batch Size** | `1 Epoch` = mô hình học hết toàn bộ tập dữ liệu 1 lượt. `Batch Size` = số ảnh đưa vào GPU xử lý cùng một lúc (ví dụ `4` ảnh/lần). | Source train trong UP2D là `200 epochs`; Target adapt là `20 epochs`. |
| **AMP (Mixed Precision)** | Kỹ thuật tính toán kết hợp số thực 16-bit và 32-bit trên GPU để **tiết kiệm gần một nửa VRAM** và chạy nhanh hơn. | Bắt buộc bật trên GPU `RTX 3050 Ti 4.29 GB` của máy nhóm để tránh lỗi hết bộ nhớ (OOM). |
| **Checkpoint (`.pth`)** | Tệp lưu lại toàn bộ trọng số đã học của mô hình tại một thời điểm (thường lưu bản tốt nhất trên tập Validation). | Ví dụ `best_source.pth` (sau khi train xong REFUGE). |
| **Baseline (Source-only)** | Mô hình chỉ train trên Source (`REFUGE`), **không** chạy thích nghi trên Target, đem chấm thẳng lên Target để làm mốc so sánh. | Nếu UP2D không thắng được Baseline này thì coi như thích nghi chưa hiệu quả. |
| **Oracle (Upper Bound)** | Thí nghiệm giả định có đầy đủ nhãn của Target để train trực tiếp có giám sát — dùng làm "trần lý thuyết" để biết UP2D tiệm cận mức hoàn hảo được bao nhiêu %. | Là mốc tham chiếu phụ ở Giai đoạn 4. |

---

### Nhóm 3: Thuật ngữ Chỉ số Đánh giá (Metrics)

| Thuật ngữ | Công thức / Ý nghĩa | Ghi nhớ quan trọng |
| :--- | :--- | :--- |
| **Dice Coefficient (DSC)** | $\text{Dice} = \frac{2\|P \cap G\|}{\|P\| + \|G\|}$ — đo độ trùng khớp giữa vùng dự đoán $P$ và nhãn chuẩn $G$ (`0` là trượt hoàn toàn, `1` là trùng 100%). | Luôn báo cáo **riêng** `OD Dice` và `OC Dice` (không gộp chung một số rồi giấu điểm OC). |
| **IoU (Intersection over Union / Jaccard)** | $\text{IoU} = \frac{\|P \cap G\|}{\|P \cup G\|}$ — tỉ lệ giữa phần giao và phần hợp của dự đoán và nhãn chuẩn. | Luôn thấp hơn hoặc bằng Dice (ví dụ Hình 1: `Dice = 0.75`, `IoU = 0.60`). |
| **95% Bootstrap CI** | Khoảng tin cậy 95% tính bằng cách lấy mẫu lặp lại nhiều lần trên tập kết quả test, giúp biết điểm trung bình có ổn định không hay bị may rủi. | Đã có hàm mẫu trong `FunduSegmenter/utils/metrics.py`. |
| **Empty Mask** | Trường hợp ảnh không có nhãn OC thật hoặc mô hình đoán sai đến mức không ra pixel OC nào. | Cần quy ước rõ trong báo cáo (ví dụ: nếu cả GT và Pred đều rỗng thì tính `1.0`, nếu chỉ 1 bên rỗng thì tính `0.0`). |
| **CDR MAE** | Sai số tuyệt đối trung bình giữa vCDR dự đoán và vCDR thật: $\|\text{vCDR}_{pred} - \text{vCDR}_{gt}\|$. | Càng nhỏ càng tốt (cho thấy mô hình phục vụ tốt cho bài toán đo lường lâm sàng). |

---

### Nhóm 4: Thuật ngữ Thích nghi miền & Phương pháp UP2D

| Thuật ngữ | Nghĩa dễ hiểu | Vai trò trong UP2D |
| :--- | :--- | :--- |
| **UDA vs SFUDA** | **UDA**: thích nghi khi được cầm cả ảnh nguồn + ảnh đích. **SFUDA** (*Source-Free UDA*): chỉ được cầm **file checkpoint từ nguồn** + **ảnh đích chưa gán nhãn**, không được đụng lại ảnh nguồn. | Đề tài của nhóm là **SFUDA** (bảo mật dữ liệu bệnh nhân nguồn). |
| **Student–Teacher Framework** | Kiến trúc 2 mạng song song: **Teacher** tạo nhãn giả ổn định để dạy; **Student** nhận nhãn giả để học và cập nhật trọng số bằng gradient. | Cả hai đều khởi tạo từ cùng một `best_source.pth`. |
| **Pseudo-label (Nhãn giả)** | Mặt nạ do chính mô hình Teacher tự dự đoán ra trên ảnh Target chưa có nhãn, rồi dùng tạm làm đáp án cho Student học. | Vì không có bác sĩ vẽ mask cho Target lúc adapt nên phải dùng nhãn giả. |
| **Confirmation Bias (Lỗi tích tụ)** | Hiện tượng Teacher đoán sai vài chỗ, Student học theo chỗ sai đó, rồi lại truyền ngược lên Teacher khiến mô hình càng lúc càng tự tin... sai! | Lý do chính khiến Self-training ngây thơ bị sập mô hình, và là vấn đề UP2D sinh ra để giải quyết. |
| **Entropy / Uncertainty** | Thước đo "độ phân vân" của mô hình tại mỗi pixel (tính từ phân phối xác suất Softmax). Xác suất dồn vào 1 lớp → Entropy thấp; chia đều nhiều lớp → Entropy cao. | Xem Hình 2 của `up2d_concepts_diagram.png`. Vùng ranh giới mờ OD/OC thường có Entropy cao nhất. |
| **Stochastic Forward Passes / MC Dropout** | Cho cùng 1 ảnh đi qua mạng nhiều lần (có bật Dropout hoặc biến đổi nhẹ) để xem các lần đoán có giống nhau không. Nếu mỗi lần đoán một kiểu → độ bất định cao. | Dùng để ước lượng Uncertainty đáng tin cậy hơn 1 lần đoán đơn lẻ. |
| **Quantile-based Entropy Filtering / Minimization** | Lọc/tối ưu các pixel dựa trên **ngưỡng phân vị (quantile)** của Entropy thay vì một con số ngưỡng cố định (hard threshold), kết hợp điều chỉnh dần theo tiến độ học (**Progressive**). | Giúp tập trung xử lý đúng vùng ranh giới khó mà không làm mô hình bị quá tự tin vào pixel nhiễu. |
| **EMA & UG-EMA** | **EMA** (*Exponential Moving Average*): cập nhật Teacher chậm rãi theo trung bình trượt: $\theta_T = \alpha\theta_T + (1-\alpha)\theta_S$ (trong UP2D $\alpha = 0.95$). **UG-EMA** (*Uncertainty-Guided EMA*) đưa thêm trọng số độ bất định vùng biên để tránh Teacher học theo cập nhật nhiễu. | Giữ cho Teacher ổn định xuyên suốt 20 epoch adaptation. |
| **Prototype & Refined Prototype Filtering (RPF)** | **Prototype** là vector đặc trưng trung tâm đại diện cho một lớp (1 vector cho `BG`, 1 cho `OD_rim`, 1 cho `OC`). **RPF** loại bỏ các vùng ít thông tin, dựng Prototype sạch rồi dùng nó kiểm tra chéo để lọc bỏ nhãn giả nhiễu. | Xem Hình 3 của `up2d_concepts_diagram.png`. |
| **Ablation Study** | Thí nghiệm **bóc tách từng thành phần** (chỉ Baseline → thêm Teacher-Student → thêm Quantile/UG-EMA → thêm RPF) để chứng minh mỗi mô-đun đều thực sự có đóng góp. | Rất quan trọng khi bảo vệ trước hội đồng. |

---

### Nhóm 5: Thuật ngữ Hệ thống Phần mềm (Cho nhóm Web + AI)

| Thuật ngữ | Nghĩa dễ hiểu | Cách dùng trong đồ án |
| :--- | :--- | :--- |
| **AI Worker (FastAPI)** | Dịch vụ Python tách riêng khỏi Spring Boot, chỉ làm nhiệm vụ nhận lệnh chạy PyTorch (train/adapt/eval), ghi log và trả file kết quả. | Giao tiếp nội bộ với Spring Boot qua HTTP/JSON trên localhost. |
| **Async Job Lifecycle** | Vì chạy AI mất vài phút đến vài chục phút, HTTP request không được chờ đợi liên tục mà phải trả ngay `job_id` với trạng thái `QUEUED → PREPARING → RUNNING → EVALUATING → COMPLETED / FAILED`. | Giao diện React hỏi lại (`Polling`) mỗi 2–3 giây để cập nhật tiến độ và log. |
| **Manifest (`manifest.csv`)** | Bảng danh sách liệt kê toàn bộ đường dẫn ảnh, mask và vai trò (`source_train`, `target_adapt`, `target_test`) của từng file. | Giúp kiểm soát 100% chống rò rỉ dữ liệu và tái lập thí nghiệm. |
| **Artifact** | Mọi tệp sản phẩm sinh ra sau khi chạy 1 thí nghiệm: file checkpoint `.pth`, file `.log`, bảng `metrics.json`, ảnh overlay `.png`, ảnh `uncertainty_map.png`. | Lưu trên ổ đĩa cục bộ, chỉ lưu đường dẫn + metadata vào PostgreSQL. |

---

## Phần C — Bài tập Tự kiểm tra của Nhóm (5 Câu trước khi vào Code)

Trong buổi họp nhóm sắp tới, hãy thử để **mỗi thành viên trả lời 1 câu** dưới đây (không nhìn tài liệu) — nếu cả nhóm trả lời trôi chảy thì mọi người đã sẵn sàng bước vào **Giai đoạn 1**:

1. *(Dữ liệu)* Nhìn vào `dataset_visual_comparison.png`, tại sao khi tính `OD Dice`, ta không chỉ lấy mỗi vùng màu xanh lá (xám `128`) mà phải lấy **Xanh lá + Đỏ** (`128 + 0`)?
2. *(Bài toán)* Tại sao không lấy ảnh `REFUGE` trộn chung với `Drishti-GS` để train cho nhanh mà phải làm **Source-Free (SFUDA)**?
3. *(Thuật toán)* Nếu Teacher đoán một pixel ở tập `Drishti-GS` là `OC`, dựa vào **2 cơ chế nào** mà UP2D biết nhãn giả đó có đáng tin hay đang bị nhiễu?
4. *(Chống rò rỉ)* Tập `Drishti-GS/training/ROIs` (50 ảnh) và `Drishti-GS/testing/ROIs` (51 ảnh) khác nhau thế nào về **quyền đọc file `masks`**?
5. *(Phần mềm)* Khi người dùng bấm **Run Experiment** trên React, Spring Boot và Python FastAPI phối hợp với nhau như thế nào để trình duyệt không bị đứng chờ timeout?
