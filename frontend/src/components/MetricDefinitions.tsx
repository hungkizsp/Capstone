import type { ReactNode } from 'react'
import styles from './MetricDefinitions.module.css'

function Fraction({ top, bottom }: { top: ReactNode; bottom: ReactNode }) {
  return <span className={styles.fraction}><span>{top}</span><span>{bottom}</span></span>
}

// Công thức theo từ điển thuật ngữ của nhóm, nhóm 1 và nhóm 3
const definitions = [
  {
    name: 'Dice',
    formula: <Fraction top="2 |P ∩ G|" bottom="|P| + |G|" />,
    text: 'Độ trùng khớp giữa vùng dự đoán P và nhãn chuẩn G. Bằng 1 khi trùng hoàn toàn.',
  },
  {
    name: 'IoU',
    formula: <Fraction top="|P ∩ G|" bottom="|P ∪ G|" />,
    text: 'Tỉ lệ phần giao trên phần hợp. Luôn thấp hơn hoặc bằng Dice.',
  },
  {
    name: 'vCDR',
    formula: <Fraction top="Chiều cao OC" bottom="Chiều cao OD" />,
    text: 'Tỉ lệ chiều cao dọc của lõm đĩa thị so với đĩa thị.',
  },
  {
    name: 'vCDR MAE',
    formula: <span>|vCDR<sub>dự đoán</sub> − vCDR<sub>nhãn</sub>|</span>,
    text: 'Lấy trung bình sai số này trên các ảnh. Càng nhỏ càng tốt.',
  },
]

export default function MetricDefinitions() {
  return (
    <section>
      <h2>Định nghĩa chỉ số</h2>
      <dl className={styles.list}>
        {definitions.map((d) => (
          <div key={d.name}>
            <dt>{d.name}</dt>
            <dd className={styles.formula}>{d.formula}</dd>
            <dd className={styles.text}>{d.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
