import { averageColor, datasetColors } from '../datasetColors'
import { samplePhotos, sheet } from '../seed/samplePhotos'
import styles from './DatasetVisuals.module.css'

/** Ảnh mắt nhỏ của bộ dữ liệu. Chưa có ảnh mẫu thì dùng màu trung bình của bộ đó. */
export function DatasetThumb({ name }: { name: string }) {
  const photo = samplePhotos[name]
  if (!photo) return <span className={styles.thumb} style={{ background: averageColor(name) }} aria-hidden="true" />
  return (
    <svg className={styles.thumb} viewBox={`${sheet.left} ${photo.top} ${sheet.size} ${sheet.size}`} aria-hidden="true">
      <image href={sheet.url} width={sheet.width} height={sheet.height} />
    </svg>
  )
}

/** Dải màu của các ảnh trong bộ dữ liệu, xếp từ tối đến sáng */
export function ColorStrip({ name }: { name: string }) {
  const colors = datasetColors(name)
  if (!colors.length) return <>Chưa đo</>
  const stops = Array.from({ length: 24 }, (_, i) => `#${colors[Math.floor((i / 23) * (colors.length - 1))]}`)
  return <span className={styles.strip} style={{ background: `linear-gradient(90deg, ${stops.join(', ')})` }} role="img" aria-label={`Dải màu ảnh của ${name}, từ tối đến sáng`} />
}
