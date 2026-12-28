import type { ExperimentStatus } from '../types'
import styles from './StatusBadge.module.css'

export default function StatusBadge({ status }: { status: ExperimentStatus }) {
  return <span className={`${styles.badge} ${styles[status.toLowerCase()] ?? ''}`}>{status}</span>
}
