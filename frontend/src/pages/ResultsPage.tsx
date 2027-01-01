import { useState } from 'react'
import FundusPhoto from '../components/FundusPhoto'
import MetricDefinitions from '../components/MetricDefinitions'
import MetricLabel from '../components/MetricLabel'
import { downloadFile } from '../download'
import { formatMetric, methodLabels, metricRows } from '../constants'
import { samplePhotos } from '../seed/samplePhotos'
import type { Dataset, Experiment } from '../types'
import ui from '../styles/ui.module.css'
import styles from './ResultsPage.module.css'

export default function ResultsPage({ experiments, datasets }: { experiments: Experiment[]; datasets: Dataset[] }) {
  const [id, setId] = useState(experiments[0]?.id)
  const [showOd, setShowOd] = useState(true)
  const [showOc, setShowOc] = useState(true)
  const current: Experiment | undefined = experiments.find((e) => e.id === id) ?? experiments[0]
  if (!current) return <p>Chưa có thí nghiệm nào. <a href="#new-experiment">Tạo thí nghiệm</a></p>

  const { metrics, ciHalfWidth } = current
  const hasOc = datasets.find((d) => d.name === current.dataset)?.hasOc ?? false
  const photo = samplePhotos[current.dataset]
  const missing = (caption: string, text: string) => (
    <figure key={caption}><div className={styles.missing}><span>{text}</span></div><figcaption>{caption}</figcaption></figure>
  )

  const exportReport = () => {
    const report = { ...current, metrics: metrics ?? 'Chưa có kết quả mô hình' }
    downloadFile(`bao-cao-${current.id}.json`, JSON.stringify(report, null, 2), 'application/json')
  }

  return (
    <>
      <div className={ui.toolbar}>
        <label>Thí nghiệm
          <select value={current.id} onChange={(e) => setId(Number(e.target.value))}>
            {experiments.map((e) => <option key={e.id} value={e.id}>#{e.id} {e.name}</option>)}
          </select>
        </label>
        <button onClick={exportReport}>Xuất báo cáo</button>
      </div>
      <p>{methodLabels[current.method]} · {current.dataset} · Protocol {current.protocol} · {current.status}</p>
      <dl className={styles.metrics}>
        {metricRows.map(({ key, label }) => {
          const value = !hasOc && (key.startsWith('oc') || key === 'vcdrMae') ? null : metrics?.[key]
          return (
            <div key={key}>
              <dt><MetricLabel metric={key} label={label} /></dt>
              <dd className={value == null ? styles.empty : styles.value}>{formatMetric(value)}</dd>
              {value != null && ciHalfWidth !== undefined && (
                <dd className={styles.interval}>
                  CI 95%: {Math.max(0, value - ciHalfWidth).toFixed(2)} –{' '}
                  {(key === 'vcdrMae' ? value + ciHalfWidth : Math.min(1, value + ciHalfWidth)).toFixed(2)}
                </dd>
              )}
            </div>
          )
        })}
      </dl>
      <section>
        <div className={ui.sectionHead}>
          <h2>Ảnh kết quả</h2>
          <div className={styles.layers}>
            <label><input type="checkbox" checked={showOd} onChange={(e) => setShowOd(e.target.checked)} /> Đường biên OD (xanh lá)</label>
            <label><input type="checkbox" checked={showOc && hasOc} disabled={!hasOc} onChange={(e) => setShowOc(e.target.checked)} /> Đường biên OC (đỏ)</label>
          </div>
        </div>
        <div className={styles.figures}>
          {photo ? (
            <>
              <FundusPhoto caption="Gốc" photo={photo} />
              <FundusPhoto caption="GT" photo={photo} showOd={showOd} showOc={showOc && hasOc} />
            </>
          ) : ['Gốc', 'GT'].map((caption) => missing(caption, 'Chưa có ảnh mẫu'))}
          {['Baseline', 'UP2D', 'Uncertainty Map'].map((caption) => missing(caption, 'Chờ kết quả mô hình'))}
        </div>
        <p className={ui.hint}>
          <strong>Hình 1.</strong>{' '}
          {photo && `Ảnh ${photo.imageId} của ${current.dataset}, đường biên lấy từ nhãn bác sĩ (GT), vCDR của nhãn = ${photo.vcdr}. `}
          {!photo && `Chưa có ảnh mẫu của ${current.dataset}. `}
          {!hasOc && 'Bộ dữ liệu này chỉ có nhãn OD.'}
        </p>
      </section>
      <MetricDefinitions />
    </>
  )
}
