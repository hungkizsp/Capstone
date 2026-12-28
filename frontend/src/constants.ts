import type { Dataset, Metrics, Protocol } from './types'

export const SOURCE_ROLE = 'Miền nguồn'

/** Số ảnh theo protocol, null nếu bộ dữ liệu không dùng trong protocol đó */
export const splitCounts = (d: Dataset, protocol: Protocol) =>
  protocol === 'A' && d.protocolA !== undefined ? d.protocolA : d

// Giá trị mặc định lấy từ configs/up2d_adapt.yaml
export const configFields = [
  { key: 'batch_size', label: 'Batch size', value: 4, advanced: false },
  { key: 'lr', label: 'Learning rate', value: 0.0005, advanced: false },
  { key: 'gamma', label: 'Gamma', value: 0.75, advanced: true },
  { key: 'ug_ema_alpha', label: 'UG-EMA alpha', value: 0.95, advanced: true },
  { key: 'rpf_eta1', label: 'RPF eta1', value: 0.05, advanced: true },
  { key: 'mc_dropout_k', label: 'MC Dropout K', value: 10, advanced: true },
  { key: 'quantile_beta', label: 'Quantile beta', value: 0.1, advanced: true },
  { key: 'gaussian_scale_s', label: 'Gaussian scale s', value: 0.25, advanced: true },
]

export const metricRows: { key: keyof Metrics; label: string }[] = [
  { key: 'odDice', label: 'OD Dice' },
  { key: 'ocDice', label: 'OC Dice' },
  { key: 'odIou', label: 'OD IoU' },
  { key: 'ocIou', label: 'OC IoU' },
  { key: 'vcdrMae', label: 'vCDR MAE' },
]

export const methodLabels = { SOURCE_ONLY: 'Baseline (Source-only)', UP2D_FULL: 'UP2D' }

/** undefined = chưa có kết quả, null = không áp dụng */
export const formatMetric = (value: number | null | undefined) =>
  value === undefined ? 'Chưa có' : value === null ? 'Không áp dụng' : value.toFixed(2)
