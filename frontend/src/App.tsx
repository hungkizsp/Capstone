import { useEffect, useState } from 'react'
import Layout, { navItems } from './components/Layout'
import { api } from './api'
import ComparePage from './pages/ComparePage'
import DatasetsPage from './pages/DatasetsPage'
import HomePage from './pages/HomePage'
import MonitorPage from './pages/MonitorPage'
import NewExperimentPage from './pages/NewExperimentPage'
import ResultsPage from './pages/ResultsPage'
import type { Dataset, Experiment, Model, NewExperiment, Page } from './types'
import ui from './styles/ui.module.css'

// Trang nằm trên URL (#monitor) để tải lại hoặc bấm Back vẫn đúng trang
function pageFromHash(): Page {
  return navItems.find((item) => item.id === window.location.hash.slice(1))?.id ?? 'home'
}

export default function App() {
  const [page, setPage] = useState<Page>(pageFromHash)
  const [datasets, setDatasets] = useState<Dataset[]>([])
  const [models, setModels] = useState<Model[]>([])
  const [experiments, setExperiments] = useState<Experiment[]>([])
  const [selectedId, setSelectedId] = useState<number>()
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [error, setError] = useState('')

  useEffect(() => {
    const onHashChange = () => {
      setPage(pageFromHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  function load() {
    setStatus('loading')
    Promise.all([api.listDatasets(), api.listModels(), api.listExperiments()])
      .then(([d, m, e]) => {
        setDatasets(d)
        setModels(m)
        setExperiments(e)
        setStatus('ready')
      })
      .catch(() => setStatus('failed'))
  }
  useEffect(load, [])

  async function addDataset(input: Dataset) {
    const saved = await api.createDataset(input)
    setDatasets((list) => [...list, saved])
  }

  async function addModel(input: Model) {
    const saved = await api.createModel(input)
    setModels((list) => [...list, saved])
  }

  async function createExperiment(input: NewExperiment) {
    setError('')
    try {
      const saved = await api.createExperiment(input)
      setExperiments((list) => [saved, ...list])
      setSelectedId(saved.id)
      window.location.hash = 'monitor'
    } catch {
      setError('Chưa tạo được thí nghiệm. Hãy kiểm tra kết nối rồi thử lại.')
    }
  }

  async function cancelExperiment(id: number) {
    setError('')
    try {
      const saved = await api.cancelExperiment(id)
      setExperiments((list) => list.map((e) => (e.id === id ? saved : e)))
    } catch {
      setError('Chưa hủy được thí nghiệm. Hãy kiểm tra kết nối rồi thử lại.')
    }
  }

  // Trang Home chỉ giới thiệu đề tài nên không cần chờ dữ liệu
  if (page === 'home') return <Layout page={page}><HomePage /></Layout>

  return (
    <Layout page={page}>
      {status === 'loading' && <p>Đang tải dữ liệu…</p>}
      {status === 'failed' && (
        <p className={ui.error} role="alert">Không tải được dữ liệu. <button onClick={load}>Thử lại</button></p>
      )}
      {error && <p className={ui.error} role="alert">{error}</p>}
      {status === 'ready' && (
        <>
          {page === 'datasets' && <DatasetsPage datasets={datasets} models={models} onAddDataset={addDataset} onAddModel={addModel} />}
          {page === 'new-experiment' && <NewExperimentPage datasets={datasets} models={models} onCreate={createExperiment} />}
          {page === 'monitor' && (
            <MonitorPage experiments={experiments} selectedId={selectedId} onSelect={setSelectedId} onCancel={cancelExperiment} />
          )}
          {page === 'results' && <ResultsPage experiments={experiments} datasets={datasets} />}
          {page === 'compare' && <ComparePage experiments={experiments} />}
        </>
      )}
    </Layout>
  )
}
