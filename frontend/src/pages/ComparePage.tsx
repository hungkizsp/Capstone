import { useState } from 'react'
import MetricLabel from '../components/MetricLabel'
import { downloadFile } from '../download'
import { formatMetric, metricRows } from '../constants'
import type { Experiment } from '../types'
import ui from '../styles/ui.module.css'
import styles from './ComparePage.module.css'

export default function ComparePage({ experiments }: { experiments: Experiment[] }) {
  const completed = experiments.filter((e) => e.status === 'COMPLETED' && e.metrics)
  const baselines = completed.filter((e) => e.method === 'SOURCE_ONLY')
  const [baselineId, setBaselineId] = useState<number>()
  const [up2dId, setUp2dId] = useState<number>()
  const baseline = baselines.find((e) => e.id === baselineId) ?? baselines[0]
  // Chỉ so sánh thí nghiệm cùng bộ dữ liệu và cùng protocol
  const candidates = completed.filter(
    (e) => e.method === 'UP2D_FULL' && e.dataset === baseline?.dataset && e.protocol === baseline?.protocol,
  )
  const up2d = candidates.find((e) => e.id === up2dId) ?? candidates[0]
  const a = baseline?.metrics
  const b = up2d?.metrics

  function csvCell(value: string | number | null | undefined) {
    const text = String(value ?? 'N/A')
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
  }

  function exportCsv() {
    const rows = metricRows.map(({ key, label }) => `${csvCell(label)},${csvCell(a?.[key])},${csvCell(b?.[key])}`)
    downloadFile('so-sanh.csv', ['metric,baseline,up2d', ...rows].join('\n'), 'text/csv')
  }

  const picker = (label: string, options: Experiment[], selected: Experiment | undefined, onPick: (id: number) => void) => (
    <label>{label}
      <select value={selected?.id ?? ''} disabled={!selected} onChange={(e) => onPick(Number(e.target.value))}>
        {!selected && <option value="">Chưa có thí nghiệm hoàn tất</option>}
        {options.map((e) => <option key={e.id} value={e.id}>#{e.id} {e.name}</option>)}
      </select>
    </label>
  )

  return (
    <>
      <div className={ui.toolbar}>
        {picker('Baseline', baselines, baseline, setBaselineId)}
        {picker('UP2D', candidates, up2d, setUp2dId)}
        {a && b && <button onClick={exportCsv}>Xuất CSV</button>}
      </div>
      <p className={ui.note}>
        Cần một Baseline và một UP2D đã COMPLETED, cùng bộ dữ liệu và cùng protocol.
        {!(a && b) && ' Hiện chưa có cặp nào đủ điều kiện.'}
      </p>
      <div className={ui.columns}>
        <section className={ui.panel}>
          <h2>Bảng chỉ số</h2>
          <div className={`${ui.tableWrap} ${styles.table}`}>
            <table>
              <thead><tr><th>Chỉ số</th><th>Baseline</th><th>UP2D</th><th>Chênh lệch</th></tr></thead>
              <tbody>
                {metricRows.map(({ key, label }) => {
                  const x = a?.[key], y = b?.[key]
                  const diff = x == null || y == null ? null : y - x
                  return (
                    <tr key={key}>
                      <th scope="row"><MetricLabel metric={key} label={label} />{key === 'vcdrMae' && <small> (càng thấp càng tốt)</small>}</th>
                      <td>{formatMetric(x)}</td><td>{formatMetric(y)}</td>
                      <td>{diff === null ? '—' : `${diff > 0 ? '+' : ''}${diff.toFixed(2)}`}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className={ui.hint}><strong>Bảng 1.</strong> Chỉ số trên tập kiểm thử. Chênh lệch bằng UP2D trừ Baseline.</p>
        </section>
        <section className={ui.panel}>
          <h2>Dice và IoU</h2>
          <p className={styles.legend}><span className={`${styles.key} ${styles.baseline}`} /> Baseline <span className={`${styles.key} ${styles.up2d}`} /> UP2D</p>
          <div className={styles.chart}>
            {metricRows.filter((m) => m.key !== 'vcdrMae').map(({ key, label }) => (
              <div key={key} className={styles.group}>
                <MetricLabel metric={key} label={label} />
                <div>
                  {([['baseline', a?.[key]], ['up2d', b?.[key]]] as const).map(([name, value]) => (
                    <div key={name} className={styles.line}>
                      <div className={styles.track}><div className={`${styles.bar} ${styles[name]}`} style={{ width: `${(value ?? 0) * 100}%` }} /></div>
                      <span>{formatMetric(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className={ui.hint}><strong>Hình 1.</strong> Dice và IoU của OD, OC trên thang từ 0 đến 1.</p>
        </section>
      </div>
    </>
  )
}
