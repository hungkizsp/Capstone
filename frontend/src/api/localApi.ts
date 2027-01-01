import * as seed from '../seed/teamData'
import type { Experiment } from '../types'
import type { Api } from './types'

// Dùng tạm khi backend chưa có API: dữ liệu nằm trong bộ nhớ, tải lại trang là về ban đầu
const datasets = [...seed.datasets]
const models = [...seed.models]
let experiments = [...seed.experiments]

export const localApi: Api = {
  listDatasets: async () => [...datasets],
  createDataset: async (input) => {
    datasets.push(input)
    return input
  },
  listModels: async () => [...models],
  createModel: async (input) => {
    models.push(input)
    return input
  },
  listExperiments: async () => [...experiments],
  createExperiment: async (input) => {
    const id = Math.max(0, ...experiments.map((e) => e.id)) + 1
    const created: Experiment = { ...input, id, status: 'QUEUED', currentEpoch: 0, logs: [] }
    experiments = [created, ...experiments]
    return created
  },
  cancelExperiment: async (id) => {
    const found = experiments.find((e) => e.id === id)
    if (!found) throw new Error(`Không có thí nghiệm ${id}`)
    const cancelled: Experiment = { ...found, status: 'CANCELLED' }
    experiments = experiments.map((e) => (e.id === id ? cancelled : e))
    return cancelled
  },
}
