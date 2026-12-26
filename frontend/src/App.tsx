import { useState } from 'react'

type Page = 'datasets' | 'new-experiment' | 'monitor' | 'results' | 'compare'

export default function App() {
  const [page, setPage] = useState<Page>('datasets')

  const navItems: { id: Page; label: string }[] = [
    { id: 'datasets', label: 'Bộ dữ liệu' },
    { id: 'new-experiment', label: 'Tạo thí nghiệm' },
    { id: 'monitor', label: 'Theo dõi chạy' },
    { id: 'results', label: 'Kết quả & Ảnh' },
    { id: 'compare', label: 'So sánh' },
  ]

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 1100, margin: '0 auto', padding: 24 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #ddd', paddingBottom: 12 }}>
        <h2 style={{ margin: 0 }}>UP2D-RA Research Platform</h2>
        <nav style={{ display: 'flex', gap: 8 }}>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setPage(item.id)}
              style={{
                padding: '8px 12px',
                cursor: 'pointer',
                fontWeight: page === item.id ? 700 : 400,
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>
      <main style={{ marginTop: 24 }}>
        <p>Trang hiện tại: <strong>{navItems.find((i) => i.id === page)?.label}</strong> (Starter placeholder — Đợt 1).</p>
      </main>
    </div>
  )
}
