import type { Dataset, Experiment, Model, NewExperiment } from '../types'

/** Mọi việc đọc và lưu dữ liệu của giao diện đều đi qua đây */
export interface Api {
  listDatasets(): Promise<Dataset[]>
  createDataset(input: Dataset): Promise<Dataset>
  listModels(): Promise<Model[]>
  createModel(input: Model): Promise<Model>
  listExperiments(): Promise<Experiment[]>
  createExperiment(input: NewExperiment): Promise<Experiment>
  cancelExperiment(id: number): Promise<Experiment>
}
