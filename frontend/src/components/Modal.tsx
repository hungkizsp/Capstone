import { useEffect, useRef, type ReactNode } from 'react'
import ui from '../styles/ui.module.css'
import styles from './Modal.module.css'

export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (ref.current && !ref.current.open) ref.current.showModal()
  }, [])

  return (
    <dialog className={styles.dialog} ref={ref} onClose={onClose} aria-label={title}>
      <div className={ui.sectionHead}>
        <h2>{title}</h2>
        <button type="button" onClick={() => ref.current?.close()}>Đóng</button>
      </div>
      {children}
    </dialog>
  )
}
