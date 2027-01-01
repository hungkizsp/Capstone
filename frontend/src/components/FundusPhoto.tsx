import { sheet, type SamplePhoto } from '../seed/samplePhotos'
import styles from './FundusPhoto.module.css'

interface Props {
  caption: string
  photo: SamplePhoto
  showOd?: boolean
  showOc?: boolean
}

export default function FundusPhoto({ caption, photo, showOd = false, showOc = false }: Props) {
  return (
    <figure>
      <svg className={styles.photo} viewBox={`${sheet.left} ${photo.top} ${sheet.size} ${sheet.size}`} role="img" aria-label={`${caption}: ảnh ${photo.imageId}`}>
        <image href={sheet.url} width={sheet.width} height={sheet.height} />
        {showOd && <path d={photo.od} fill="none" stroke="#22e06a" strokeWidth="6" />}
        {showOc && <path d={photo.oc} fill="none" stroke="#ff2d2d" strokeWidth="6" />}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  )
}
