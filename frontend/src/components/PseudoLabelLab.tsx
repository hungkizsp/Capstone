import { useState } from 'react'
import styles from './PseudoLabelLab.module.css'

// Hai ví dụ trong từ điển thuật ngữ của nhóm, Phần A bước 2
const pixels = [
  { name: 'Điểm ảnh chắc chắn', probabilities: [0.97, 0.02, 0.01], verdict: 'Mô hình gần như chắc chắn. Nhãn giả này đáng tin.' },
  { name: 'Điểm ảnh ở ranh giới mờ', probabilities: [0.04, 0.49, 0.47], verdict: 'Mô hình phân vân giữa viền OD và OC. Nhãn giả này dễ sai.' },
]
const classes = ['Nền', 'Viền OD', 'OC']
const entropy = (p: number[]) => -p.reduce((sum, x) => sum + x * Math.log(x), 0)

const OD = { x: 95, y: 150 }
const OC = { x: 305, y: 80 }
// Các điểm quanh hai tâm, chỉ để minh họa
const cloud = (center: { x: number; y: number }) =>
  Array.from({ length: 34 }, (_, i) => {
    const r = 9 * Math.sqrt(i + 1.5)
    return { x: center.x + r * Math.cos(i * 2.4), y: center.y + r * 0.85 * Math.sin(i * 2.4) }
  })
const odCloud = cloud(OD)
const ocCloud = cloud(OC)
const star = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 6 : 14
  const a = (i * Math.PI) / 5 - Math.PI / 2
  return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`
}).join(' ')

export default function PseudoLabelLab() {
  const [selected, setSelected] = useState(1)
  const [position, setPosition] = useState(20)
  const pixel = pixels[selected]
  const x = OD.x + ((OC.x - OD.x) * position) / 100
  const y = OD.y + ((OC.y - OD.y) * position) / 100
  const keep = position > 50

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <h2>UP2D lọc nhãn giả như thế nào</h2>
        <p className={styles.intro}>
          Khi thích nghi, mô hình tự tạo nhãn giả để học tiếp vì không có nhãn bác sĩ. UP2D dùng hai cách kiểm tra dưới đây để loại bớt nhãn giả sai.
        </p>
        <div className={styles.columns}>
          <div>
            <h3>Đo độ phân vân</h3>
            <div className={styles.choices} role="group" aria-label="Chọn điểm ảnh">
              {pixels.map((p, i) => (
                <button key={p.name} aria-pressed={selected === i} onClick={() => setSelected(i)}>{p.name}</button>
              ))}
            </div>
            <dl className={styles.bars}>
              {classes.map((label, i) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>
                    <span className={styles.track}><span className={styles.bar} style={{ width: `${pixel.probabilities[i] * 100}%` }} /></span>
                    {pixel.probabilities[i].toFixed(2)}
                  </dd>
                </div>
              ))}
            </dl>
            <p className={styles.result} aria-live="polite">
              <strong>Entropy {entropy(pixel.probabilities).toFixed(2)}</strong> {pixel.verdict}
            </p>
          </div>

          <div>
            <h3>So với tâm đại diện</h3>
            <svg className={styles.plot} viewBox="0 0 400 230" role="img"
              aria-label={`Điểm ảnh được đoán là OC, đang nằm gần tâm ${keep ? 'OC' : 'OD'} hơn`}>
              {odCloud.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="3.5" className={styles.od} />)}
              {ocCloud.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="3.5" className={styles.oc} />)}
              <line x1={x} y1={y} x2={keep ? OC.x : OD.x} y2={keep ? OC.y : OD.y} className={styles.link} />
              <polygon points={star} transform={`translate(${OD.x} ${OD.y})`} className={styles.star} />
              <polygon points={star} transform={`translate(${OC.x} ${OC.y})`} className={styles.star} />
              <text x={OD.x} y={OD.y + 68}>Tâm OD</text>
              <text x={OC.x} y={OC.y + 68}>Tâm OC</text>
              <circle cx={x} cy={y} r="9" className={keep ? styles.kept : styles.rejected} />
            </svg>
            <label className={styles.slider}>Kéo đặc trưng của điểm ảnh đang được đoán là OC
              <input type="range" min={0} max={100} value={position} onChange={(e) => setPosition(Number(e.target.value))} />
            </label>
            <p className={styles.result} aria-live="polite">
              <strong>{keep ? 'Giữ nhãn giả' : 'Loại nhãn giả'}</strong>{' '}
              {keep ? 'Đặc trưng cũng gần tâm OC, khớp với dự đoán.' : 'Đoán là OC nhưng đặc trưng lại gần tâm OD hơn.'}
            </p>
          </div>
        </div>
        <p className={styles.source}>Hình minh họa nguyên lý theo từ điển thuật ngữ của nhóm, không phải đầu ra của mô hình.</p>
      </div>
    </section>
  )
}
