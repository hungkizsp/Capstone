import type { ReactNode } from 'react'
import type { Page } from '../types'
import styles from './Layout.module.css'

export const navItems: { id: Page; label: string; intro: string }[] = [
  { id: 'datasets', label: 'Bộ dữ liệu', intro: 'Các bộ ảnh đáy mắt và mô hình dùng trong thí nghiệm.' },
  { id: 'new-experiment', label: 'Tạo thí nghiệm', intro: 'Chọn phương pháp, dữ liệu đích và tham số chạy.' },
  { id: 'monitor', label: 'Theo dõi chạy', intro: 'Trạng thái, tiến độ và nhật ký của từng thí nghiệm.' },
  { id: 'results', label: 'Kết quả & Ảnh', intro: 'Chỉ số trên tập kiểm thử và ảnh phân đoạn OD, OC.' },
  { id: 'compare', label: 'So sánh', intro: 'Đối chiếu Baseline và UP2D trên cùng dữ liệu.' },
]

export default function Layout({ page, children }: { page: Page; children: ReactNode }) {
  const current = navItems.find((item) => item.id === page)
  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <a href="#home" className={styles.brand} aria-current={page === 'home' ? 'page' : undefined}>
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <circle cx="16" cy="16" r="15" fill="var(--accent)" /><ellipse cx="16" cy="16" rx="9" ry="10" fill="#e9a35c" /><ellipse cx="16" cy="16.5" rx="4.5" ry="5.5" fill="#fff" />
            </svg>
            UP2D-RA Research Platform</a>
          <nav className={styles.nav} aria-label="Menu chính">
            {navItems.map((item) => (
              <a key={item.id} href={`#${item.id}`} aria-current={page === item.id ? 'page' : undefined}>
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>
      {current ? (
        <main className={styles.wide}>
          <div className={styles.pageHead}>
            <div className={styles.pageHeadInner}>
              <div>
                <h1>{current.label}</h1>
                <p className={styles.intro}>{current.intro}</p>
              </div>
              <p className={styles.banner}>
                <strong>Phiên bản thử nghiệm.</strong> Kết quả sẽ hiển thị khi thí nghiệm hoàn tất.
              </p>
            </div>
          </div>
          <div className={styles.content}>{children}</div>
        </main>
      ) : (
        <main className={styles.wide}>{children}</main>
      )}
      <footer className={styles.footer}>
        <div className={styles.footerInner}>Chỉ dùng cho nghiên cứu học thuật, không dùng để chẩn đoán lâm sàng.</div>
      </footer>
    </div>
  )
}
