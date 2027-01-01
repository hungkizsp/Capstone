// Dữ liệu ban đầu của giao diện, chỉ lấy từ tài liệu và cấu hình của nhóm.
// Chưa có kết quả mô hình nên không khai báo chỉ số nào. Chỉ src/api/ được đọc file này.
import { configFields } from '../constants'
import type { Dataset, Experiment, Model } from '../types'

// Số ảnh: manifests/dataset_manifest.csv và split_id_manifest.csv (Protocol A). Vai trò, nhãn, ROI: sổ tay nhóm mục 3
export const datasets: Dataset[] = [
  { name: 'REFUGE', role: 'Miền nguồn', train: '400', validation: '400', test: '400', hasOc: true,
    roi: '800 × 800', usage: 'Training dùng để huấn luyện mô hình nguồn, validation chỉ dùng để chọn checkpoint.',
    protocolA: { train: '320 (80 ảnh giữ riêng)', validation: '80', test: '—' } },
  { name: 'Drishti-GS', role: 'Miền đích', train: '50 (không dùng nhãn)', validation: '—', test: '51', hasOc: true,
    roi: '800 × 800', usage: 'Tập adapt chỉ đọc ảnh, không đọc mask. Tập test chỉ dùng ở bước chấm điểm cuối.' },
  { name: 'RIM-ONE-r3', role: 'Miền đích', train: '99 (không dùng nhãn)', validation: '—', test: '60', hasOc: true,
    roi: '800 × 800', usage: 'Tập adapt chỉ đọc ảnh, không đọc mask. Tập test chỉ dùng ở bước chấm điểm cuối.',
    protocolA: { train: '90 (không dùng nhãn)', validation: '—', test: '60' } },
  { name: 'IDRiD', role: 'Mở rộng tùy chọn', train: '54 (không dùng nhãn)', validation: '—', test: '27', hasOc: false,
    roi: '1200 × 1200', usage: 'Chỉ có nhãn OD, không dùng để tính OC và vCDR.', protocolA: null },
]

// Sổ tay nhóm mục 4.3 và backend/src/main/resources/db/schema.sql
export const models: Model[] = [
  { name: 'DeepLabV3+_MobileNetV2', architecture: 'DeepLabV3+ / MobileNetV2', methodType: 'SOURCE_BASELINE' },
  { name: 'DUNet', architecture: 'DUNet', methodType: 'COMPARISON' },
]

const up2dConfig = Object.fromEntries(configFields.map((f) => [f.key, f.value]))

// Hai thí nghiệm khai báo trong configs/, chưa chạy nên ở trạng thái mặc định QUEUED
export const experiments: Experiment[] = [
  {
    // configs/up2d_adapt.yaml
    id: 1, name: 'up2d_adapt_drishti_gs', method: 'UP2D_FULL', dataset: 'Drishti-GS',
    model: 'DeepLabV3+_MobileNetV2', protocol: 'A', seed: 112316,
    status: 'QUEUED', currentEpoch: 0, totalEpochs: 20, logs: [], config: up2dConfig,
  },
  {
    // configs/source_refuge.yaml
    id: 2, name: 'source_refuge_deeplabv3_mobilenetv2', method: 'SOURCE_ONLY', dataset: 'REFUGE',
    model: 'DeepLabV3+_MobileNetV2', protocol: 'B', seed: 112316,
    status: 'QUEUED', currentEpoch: 0, totalEpochs: 200, logs: [], config: { batch_size: 8, lr: 0.001 },
  },
]
