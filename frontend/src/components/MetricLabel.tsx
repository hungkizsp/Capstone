import type { Metrics } from '../types'
import styles from './MetricLabel.module.css'

/** Tên chỉ số kèm vòng màu quy ước: xanh lá là OD, đỏ là OC */
export default function MetricLabel({ metric, label }: { metric: keyof Metrics; label: string }) {
  const ring = metric.startsWith('od') ? styles.od : metric.startsWith('oc') ? styles.oc : undefined
  return <span className={styles.label}>{ring && <span className={ring} />}{label}</span>
}
