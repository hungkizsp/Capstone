import EyeViewer from '../components/EyeViewer'
import ImageField from '../components/ImageField'
import PseudoLabelLab from '../components/PseudoLabelLab'
import styles from './HomePage.module.css'

// Số ảnh Protocol B theo manifests/dataset_manifest.csv
const steps = [
  { title: 'Huấn luyện nguồn', data: 'REFUGE, 400 ảnh có nhãn', text: 'Mô hình học cách tìm đĩa thị và lõm đĩa thị từ ảnh đã được bác sĩ khoanh vùng.' },
  { title: 'Thích nghi UP2D', data: 'Drishti-GS 50 ảnh, RIM-ONE-r3 99 ảnh', text: 'Mô hình tự điều chỉnh theo ảnh của máy chụp mới, không dùng nhãn và không cần lại ảnh nguồn.' },
  { title: 'Đánh giá', data: 'Drishti-GS 51 ảnh, RIM-ONE-r3 60 ảnh', text: 'So với nhãn bác sĩ trên tập kiểm thử giữ riêng bằng Dice, IoU và vCDR.' },
]

export default function HomePage() {
  return (
    <>
      <div className={styles.hero}>
        <div className={styles.heroInner}>
          <div>
            <h1>Cùng một cấu trúc mắt, mỗi máy chụp thấy một khác</h1>
            <p className={styles.lead}>
              UP2D-RA tái lập và đánh giá phương pháp UP2D, giúp mô hình tìm đĩa thị và lõm đĩa thị trên ảnh từ
              nguồn chụp mới mà không cần thêm nhãn.
            </p>
            <div className={styles.links}>
              <a className={styles.main} href="#new-experiment">Tạo thí nghiệm</a>
              <a href="#datasets">Xem bộ dữ liệu</a>
            </div>
            <dl className={styles.terms}>
              <div><dt><span className={styles.od} />OD, đĩa thị</dt><dd>Nơi dây thần kinh thị giác đi vào mắt</dd></div>
              <div><dt><span className={styles.oc} />OC, lõm đĩa thị</dt><dd>Phần lõm sáng hơn bên trong đĩa thị</dd></div>
              <div><dt>vCDR</dt><dd>Chiều cao OC chia cho chiều cao OD</dd></div>
            </dl>
          </div>
          <EyeViewer />
        </div>
      </div>
      <ImageField />
      <PseudoLabelLab />
      <section className={styles.method}>
        <h2>Quy trình nghiên cứu</h2>
        <p>Số ảnh theo Protocol B.</p>
        <ol>
          {steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p className={styles.data}>{step.data}</p>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}
