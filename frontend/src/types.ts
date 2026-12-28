export type Page = 'home' | 'datasets' | 'new-experiment' | 'monitor' | 'results' | 'compare'

export type Protocol = 'A' | 'B'
export type Method = 'SOURCE_ONLY' | 'UP2D_FULL'
export type ExperimentStatus =
  | 'QUEUED'
  | 'PREPARING'
  | 'RUNNING'
  | 'EVALUATING'
  | 'COMPLETED'
  | 'FAILED'
  | 'CANCELLED'

export interface SplitCounts {
  train: string
  validation: string
  test: string
}

/** Số ảnh train, validation, test khai báo trực tiếp là của Protocol B */
export interface Dataset extends SplitCounts {
  name: string
  role: string
  /** Số ảnh theo Protocol A. null = không dùng trong Protocol A, undefined = giống Protocol B */
  protocolA?: SplitCounts | null
  hasOc: boolean
  /** Kích thước ảnh ROI, ví dụ 800 × 800 */
  roi: string
  usage: string
}

export interface Model {
  name: string
  architecture: string
  methodType: string
}

/** null = không áp dụng (ví dụ IDRiD không có nhãn OC). */
export interface Metrics {
  odDice: number
  ocDice: number | null
  odIou: number
  ocIou: number | null
  vcdrMae: number | null
}

export interface Experiment {
  id: number
  name: string
  method: Method
  dataset: string
  model: string
  protocol: Protocol
  seed: number
  status: ExperimentStatus
  currentEpoch: number
  totalEpochs: number
  logs: string[]
  config: Record<string, number>
  error?: string
  metrics?: Metrics
  /** Nửa độ rộng khoảng tin cậy 95% */
  ciHalfWidth?: number
}

export type NewExperiment = Pick<
  Experiment,
  'name' | 'method' | 'dataset' | 'model' | 'protocol' | 'seed' | 'totalEpochs' | 'config'
>
