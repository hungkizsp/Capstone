import { useState } from 'react'
import { DatasetThumb } from '../components/DatasetVisuals'
import StatusBadge from '../components/StatusBadge'
import { configFields, methodLabels } from '../constants'
import type { Experiment, ExperimentStatus } from '../types'
import ui from '../styles/ui.module.css'
import styles from './MonitorPage.module.css'

const steps: ExperimentStatus[] = ['QUEUED', 'PREPARING', 'RUNNING', 'EVALUATING', 'COMPLETED']

interface Props {
  experiments: Experiment[]
  selectedId?: number
  onSelect: (id: number) => void
  onCancel: (id: number) => void
}

export default function MonitorPage({ experiments, selectedId, onSelect, onCancel }: Props) {
  const current: Experiment | undefined = experiments.find((e) => e.id === selectedId) ?? experiments[0]
  const [filter, setFilter] = useState<ExperimentStatus | ''>('')
  const statuses = [...new Set(experiments.map((e) => e.status))]
  const visible = experiments.filter((e) => !filter || e.status === filter)

  if (!current) return <p>Chưa có thí nghiệm nào. <a href="#new-experiment">Tạo thí nghiệm</a></p>

  const active = ['QUEUED', 'PREPARING', 'RUNNING', 'EVALUATING'].includes(current.status)
  const percent = current.totalEpochs ? Math.round((current.currentEpoch / current.totalEpochs) * 100) : 0

  return (
    <div className={styles.layout}>
      <div className={styles.sidebar}>
        <label className={ui.field}>Lọc theo trạng thái
          <select value={filter} onChange={(e) => setFilter(e.target.value as ExperimentStatus | '')}>
            <option value="">Tất cả ({experiments.length})</option>
            {statuses.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        {visible.length === 0 && <p>Không có thí nghiệm ở trạng thái này.</p>}
        <ul className={styles.list} aria-label="Danh sách thí nghiệm">
          {visible.map((e) => (
            <li key={e.id}>
              <button aria-pressed={e.id === current.id} onClick={() => onSelect(e.id)}>
                <DatasetThumb name={e.dataset} />
                <span className={styles.itemText}>#{e.id} {e.name}<StatusBadge status={e.status} /></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <section className={ui.panel}>
        <div className={ui.sectionHead}>
          <h2>#{current.id} {current.name}</h2>
          {active && <button onClick={() => onCancel(current.id)}>Hủy thí nghiệm</button>}
        </div>
        <p>{methodLabels[current.method]} · {current.dataset} · {current.model} · Protocol {current.protocol} · Seed {current.seed}</p>
        {steps.includes(current.status) ? (
          <ol className={styles.steps}>
            {steps.map((s, i) => (
              <li key={s} className={i < steps.indexOf(current.status) ? styles.done : undefined} aria-current={s === current.status ? 'step' : undefined}>{s}</li>
            ))}
          </ol>
        ) : <p><StatusBadge status={current.status} /></p>}
        {current.error && <p className={ui.error} role="alert"><strong>Lỗi:</strong> {current.error}</p>}
        {current.totalEpochs > 0 && (
          <label className={styles.progress}>Epoch {current.currentEpoch} / {current.totalEpochs} ({percent}%)
            <progress value={current.currentEpoch} max={current.totalEpochs} />
          </label>
        )}
        {Object.keys(current.config).length > 0 && (
          <details>
            <summary>Cấu hình</summary>
            <dl className={ui.specs}>
              {configFields.filter((f) => f.key in current.config).map((f) => (
                <div key={f.key}><dt>{f.label}</dt><dd>{current.config[f.key]}</dd></div>
              ))}
            </dl>
          </details>
        )}
        <h3>Nhật ký</h3>
        <pre className={styles.log} tabIndex={0}>{current.logs.length ? current.logs.join('\n') : 'Chưa có nhật ký.'}</pre>
      </section>
    </div>
  )
}
