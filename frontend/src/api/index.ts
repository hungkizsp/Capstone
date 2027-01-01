import { localApi } from './localApi'
import type { Api } from './types'

// Khi backend có API: viết httpApi theo cùng interface Api rồi đổi dòng dưới
export const api: Api = localApi
