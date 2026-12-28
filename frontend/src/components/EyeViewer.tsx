import { useState, type CSSProperties } from 'react'
import { averageColor } from '../datasetColors'
import { samplePhotos, sheet, type SamplePhoto } from '../seed/samplePhotos'
import styles from './EyeViewer.module.css'

const photos = Object.entries(samplePhotos) as [string, SamplePhoto][]
const viewBox = (photo: SamplePhoto) => `${sheet.left} ${photo.top} ${sheet.size} ${sheet.size}`

/** Mép trên và mép dưới của một đường biên "M x yL x y...Z" */
function verticalRange(path: string) {
  const ys = (path.match(/\d+/g) ?? []).map(Number).filter((_, i) => i % 2 === 1)
  return { top: Math.min(...ys), bottom: Math.max(...ys) }
}

function Caliper({ path, x, className }: { path: string; x: number; className: string }) {
  const { top, bottom } = verticalRange(path)
  return <path className={className} d={`M${x - 8} ${top}h16M${x} ${top}V${bottom}M${x - 8} ${bottom}h16`} />
}

export default function EyeViewer() {
  const [name, setName] = useState('REFUGE')
  const photo = samplePhotos[name] ?? photos[0][1]

  return (
    <div className={styles.viewer}>
      <div className={styles.scope} style={{ '--glow': averageColor(name) } as CSSProperties}>
        <svg className={styles.dial} viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="95" pathLength={360} strokeWidth="2" strokeDasharray="0.5 4.5" />
          <circle cx="100" cy="100" r="94" pathLength={360} strokeWidth="4" strokeDasharray="0.7 29.3" />
        </svg>
        <svg key={name} className={styles.eye} viewBox={viewBox(photo)} role="img"
          aria-label={`Ảnh đáy mắt ${photo.imageId} của ${name}, có đường biên đĩa thị và lõm đĩa thị, vCDR ${photo.vcdr}`}>
          <image href={sheet.url} width={sheet.width} height={sheet.height} />
          <path className={`${styles.outline} ${styles.od}`} d={photo.od} pathLength={1} />
          <path className={`${styles.outline} ${styles.oc}`} d={photo.oc} pathLength={1} />
          <Caliper path={photo.od} x={sheet.left + 440} className={`${styles.caliper} ${styles.od}`} />
          <Caliper path={photo.oc} x={sheet.left + 468} className={`${styles.caliper} ${styles.oc}`} />
        </svg>
      </div>

      <dl className={styles.reading} aria-live="polite">
        <div><dt>vCDR theo nhãn bác sĩ</dt><dd>{photo.vcdr.toFixed(3)}</dd></div>
        <div><dt>Nguồn ảnh</dt><dd>{photo.origin}</dd></div>
      </dl>

      <div className={styles.picker} role="group" aria-label="Chọn bộ dữ liệu">
        {photos.map(([key, p]) => (
          <button key={key} aria-pressed={key === name} onClick={() => setName(key)}>
            <svg viewBox={viewBox(p)} aria-hidden="true">
              <image href={sheet.url} width={sheet.width} height={sheet.height} />
            </svg>
            {key}
          </button>
        ))}
      </div>
    </div>
  )
}
