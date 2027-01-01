import { useState, type FormEvent } from 'react'
import { ColorStrip, DatasetThumb } from '../components/DatasetVisuals'
import Modal from '../components/Modal'
import { SOURCE_ROLE, splitCounts } from '../constants'
import type { Dataset, Model, Protocol } from '../types'
import ui from '../styles/ui.module.css'
import styles from './DatasetsPage.module.css'

interface Props {
  datasets: Dataset[]
  models: Model[]
  onAddDataset: (d: Dataset) => Promise<void>
  onAddModel: (m: Model) => Promise<void>
}

export default function DatasetsPage({ datasets, models, onAddDataset, onAddModel }: Props) {
  const [dialog, setDialog] = useState<'dataset' | 'model' | Dataset | null>(null)
  const [error, setError] = useState('')
  const [protocol, setProtocol] = useState<Protocol>('B')

  function open(next: 'dataset' | 'model' | Dataset) {
    setError('')
    setDialog(next)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const text = (key: string) => String(form.get(key) ?? '').trim()
    const name = text('name')
    const existing = dialog === 'dataset' ? datasets : models
    if (existing.some((x) => x.name.toLowerCase() === name.toLowerCase())) {
      setError(`Tên "${name}" đã có. Hãy chọn tên khác.`)
      return
    }
    try {
      if (dialog === 'dataset') {
        const isSource = text('role') === SOURCE_ROLE
        await onAddDataset({
          name, role: text('role'),
          train: isSource ? text('train') : `${text('train')} (không dùng nhãn)`,
          validation: Number(text('validation')) ? text('validation') : '—',
          test: text('test'), hasOc: text('labels') === 'both',
          roi: 'Chưa khai báo', usage: isSource ? 'Dùng để huấn luyện mô hình nguồn.' : 'Bước thích nghi chỉ đọc ảnh, không đọc mask.',
        })
      } else {
        await onAddModel({ name, architecture: text('architecture'), methodType: text('methodType') })
      }
      setDialog(null)
    } catch {
      setError('Chưa lưu được. Hãy kiểm tra kết nối rồi thử lại.')
    }
  }

  return (
    <>
      <section>
        <div className={ui.sectionHead}>
          <h2>Danh sách bộ dữ liệu</h2>
          <div className={styles.tools}>
            <label>Số ảnh theo
              <select value={protocol} onChange={(e) => setProtocol(e.target.value as Protocol)}>
                <option value="A">Protocol A</option>
                <option value="B">Protocol B</option>
              </select>
            </label>
            <button className={ui.primary} onClick={() => open('dataset')}>Đăng ký bộ dữ liệu</button>
          </div>
        </div>
        <div className={ui.tableWrap}>
          <table>
            <thead>
              <tr><th>Tên</th><th>Vai trò</th><th>Train / Adapt</th><th>Validation</th><th>Test</th><th>Nhãn</th><th>Màu ảnh</th><th>Chi tiết</th></tr>
            </thead>
            <tbody>
              {datasets.map((d) => {
                const counts = splitCounts(d, protocol)
                return (
                <tr key={d.name}>
                  <th scope="row"><span className={ui.datasetName}><DatasetThumb name={d.name} />{d.name}</span></th>
                  <td>{d.role}</td>
                  {counts
                    ? <><td>{counts.train}</td><td>{counts.validation}</td><td>{counts.test}</td></>
                    : <td colSpan={3}>Không dùng trong Protocol A</td>}
                  <td>{d.hasOc ? 'OD + OC' : 'Chỉ OD'}</td>
                  <td><ColorStrip name={d.name} /></td>
                  <td><button className={styles.detailButton} aria-label={`Xem ${d.name}`} onClick={() => open(d)}>Xem</button></td>
                </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <p className={ui.hint}><strong>Bảng 1.</strong> Số ảnh và vai trò của từng bộ dữ liệu trong Protocol {protocol}, theo manifest của nhóm. Dải màu xếp màu trung bình của các ảnh từ tối đến sáng.</p>
      </section>
      <section>
        <div className={ui.sectionHead}>
          <h2>Danh sách mô hình</h2>
          <button onClick={() => open('model')}>Đăng ký mô hình</button>
        </div>
        <div className={ui.tableWrap}>
          <table>
            <thead><tr><th>Tên</th><th>Kiến trúc</th><th>Loại</th></tr></thead>
            <tbody>
              {models.map((m) => (
                <tr key={m.name}><th scope="row">{m.name}</th><td>{m.architecture}</td><td>{m.methodType}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={ui.hint}><strong>Bảng 2.</strong> Mô hình dùng trong thí nghiệm.</p>
      </section>

      {dialog === 'dataset' && (
        <Modal title="Đăng ký bộ dữ liệu" onClose={() => setDialog(null)}>
          <form className={styles.form} onSubmit={submit}>
            {error && <p className={ui.error} role="alert">{error}</p>}
            <label>Tên<input name="name" required pattern=".*\S.*" maxLength={100} /></label>
            <label>Vai trò
              <select name="role" defaultValue="Miền đích">
                <option>{SOURCE_ROLE}</option><option>Miền đích</option><option>Mở rộng tùy chọn</option>
              </select>
            </label>
            <div className={styles.counts}>
              <label>Train / Adapt<input name="train" type="number" min={0} required /></label>
              <label>Validation<input name="validation" type="number" min={0} defaultValue={0} required /></label>
              <label>Test<input name="test" type="number" min={0} required /></label>
            </div>
            <label>Nhãn
              <select name="labels"><option value="both">OD + OC</option><option value="od">Chỉ OD</option></select>
            </label>
            <div className={ui.actions}><button className={ui.primary}>Lưu bộ dữ liệu</button></div>
          </form>
        </Modal>
      )}
      {dialog === 'model' && (
        <Modal title="Đăng ký mô hình" onClose={() => setDialog(null)}>
          <form className={styles.form} onSubmit={submit}>
            {error && <p className={ui.error} role="alert">{error}</p>}
            <label>Tên<input name="name" required pattern=".*\S.*" maxLength={100} /></label>
            <label>Kiến trúc<input name="architecture" required pattern=".*\S.*" maxLength={100} /></label>
            <label>Loại
              <select name="methodType"><option>SOURCE_BASELINE</option><option>UP2D</option><option>COMPARISON</option></select>
            </label>
            <div className={ui.actions}><button className={ui.primary}>Lưu mô hình</button></div>
          </form>
        </Modal>
      )}
      {dialog && typeof dialog === 'object' && (
        <Modal title={dialog.name} onClose={() => setDialog(null)}>
          <dl className={ui.specs}>
            <div><dt>Vai trò</dt><dd>{dialog.role}</dd></div>
            <div><dt>Nhãn</dt><dd>{dialog.hasOc ? 'OD + OC' : 'Chỉ OD'}</dd></div>
            <div><dt>Kích thước ROI</dt><dd>{dialog.roi}</dd></div>
          </dl>
          <p className={ui.note}>{dialog.usage}</p>
        </Modal>
      )}
    </>
  )
}
