import { useState, type FormEvent } from 'react'
import { ColorStrip, DatasetThumb } from '../components/DatasetVisuals'
import { SOURCE_ROLE, configFields, methodLabels, splitCounts } from '../constants'
import type { Dataset, Method, Model, NewExperiment, Protocol } from '../types'
import ui from '../styles/ui.module.css'
import styles from './NewExperimentPage.module.css'

interface Props {
  datasets: Dataset[]
  models: Model[]
  onCreate: (e: NewExperiment) => void
}

export default function NewExperimentPage({ datasets, models, onCreate }: Props) {
  const [method, setMethod] = useState<Method>('UP2D_FULL')
  const [protocol, setProtocol] = useState<Protocol>('A')
  const allTargets = datasets.filter((d) => d.role !== SOURCE_ROLE)
  const targets = allTargets.filter((d) => splitCounts(d, protocol))
  const excluded = allTargets.filter((d) => !splitCounts(d, protocol))
  const [datasetName, setDatasetName] = useState(targets[0]?.name ?? '')
  const dataset: Dataset | undefined = targets.find((d) => d.name === datasetName) ?? targets[0]
  if (!dataset || !models.length) return <p>Cần có ít nhất một bộ dữ liệu đích và một mô hình. <a href="#datasets">Đăng ký</a></p>

  const counts = splitCounts(dataset, protocol)
  const adapts = method === 'UP2D_FULL'

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    onCreate({
      name: String(form.get('name')).trim(),
      method,
      dataset: String(form.get('dataset')),
      model: String(form.get('model')),
      protocol,
      seed: Number(form.get('seed')),
      totalEpochs: adapts ? Number(form.get('epochs')) : 0,
      config: adapts ? Object.fromEntries(configFields.map((f) => [f.key, Number(form.get(f.key))])) : {},
    })
  }

  const configInputs = (advanced: boolean) =>
    configFields.filter((f) => f.advanced === advanced).map((f) => {
      const integer = Number.isInteger(f.value)
      return (
        <label key={f.key} className={ui.field}>{f.label}
          <input name={f.key} type="number" min={integer ? 1 : 0} step={integer ? 1 : 'any'} required defaultValue={f.value} />
        </label>
      )
    })

  return (
    <form onSubmit={handleSubmit} onReset={() => {
      setMethod('UP2D_FULL')
      setProtocol('A')
      setDatasetName(allTargets.find((d) => splitCounts(d, 'A'))?.name ?? '')
    }}>
      <div className={ui.columns}>
        <fieldset>
          <legend>Thông tin chung</legend>
          <label className={ui.field}>Tên thí nghiệm
            <input name="name" required pattern=".*\S.*" maxLength={150} defaultValue="up2d_adapt_drishti_gs" />
          </label>
          <label className={ui.field}>Phương pháp
            <select value={method} onChange={(e) => setMethod(e.target.value as Method)}>
              {Object.entries(methodLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className={ui.field}>Bộ dữ liệu đích
            <select name="dataset" value={dataset.name} onChange={(e) => setDatasetName(e.target.value)}>
              {targets.map((d) => <option key={d.name}>{d.name}</option>)}
            </select>
          </label>
          <div className={styles.preview}>
            <DatasetThumb name={dataset.name} />
            <span>Adapt {counts?.train.split(' ')[0]} ảnh, test {counts?.test} ảnh, nhãn {dataset.hasOc ? 'OD + OC' : 'chỉ OD'}</span>
            <ColorStrip name={dataset.name} />
          </div>
          <label className={ui.field}>Mô hình nguồn
            <select name="model">{models.map((m) => <option key={m.name}>{m.name}</option>)}</select>
          </label>
          <div className={styles.radioRow} role="radiogroup" aria-label="Protocol">
            <span>Protocol</span>
            <label><input type="radio" name="protocol" value="A" checked={protocol === 'A'} onChange={() => setProtocol('A')} /> A</label>
            <label><input type="radio" name="protocol" value="B" checked={protocol === 'B'} onChange={() => setProtocol('B')} /> B</label>
          </div>
          {excluded.length > 0 && (
            <p className={`${ui.hint} ${styles.baselineHint}`}>Protocol {protocol} không dùng {excluded.map((d) => d.name).join(', ')}.</p>
          )}
        </fieldset>
        <fieldset>
          <legend>Tham số</legend>
          <label className={ui.field}>Seed<input name="seed" type="number" min={0} required defaultValue={112316} /></label>
          {adapts ? (
            <>
              <label className={ui.field}>Epochs<input name="epochs" type="number" min={1} required defaultValue={20} /></label>
              {configInputs(false)}
              <details onInvalidCapture={(e) => { e.currentTarget.open = true }}>
                <summary>Tham số UP2D nâng cao</summary>
                <div className={styles.advanced}>{configInputs(true)}</div>
              </details>
            </>
          ) : (
            <p className={`${ui.hint} ${styles.baselineHint}`}>Baseline không thích nghi nên không có epochs, batch size, learning rate và tham số UP2D.</p>
          )}
        </fieldset>
      </div>
      <p className={ui.note}>Bước thích nghi chỉ đọc ảnh của miền đích, không đọc nhãn (mask).</p>
      <div className={ui.actions}>
        <button type="reset">Đặt lại</button>
        <button type="submit" className={ui.primary}>Chạy thí nghiệm</button>
      </div>
    </form>
  )
}
