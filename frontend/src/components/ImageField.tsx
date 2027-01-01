import { useEffect, useRef, useState } from 'react'
import { colorGroups } from '../seed/imageColors'
import styles from './ImageField.module.css'

type View = 'eye' | 'groups'

const MAX_BRIGHTNESS = 180
const DURATION = 1500
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5))

const brightness = (hex: string) => {
  const value = parseInt(hex, 16)
  return 0.299 * (value >> 16) + 0.587 * ((value >> 8) & 255) + 0.114 * (value & 255)
}

const groups = colorGroups.map((group) => {
  const colors = group.colors.match(/.{6}/g) ?? []
  return { name: group.name, role: group.role, colors, median: Math.round(brightness(colors[Math.floor(colors.length / 2)])) }
})

// Mỗi ảnh là một chấm. level: thứ tự xếp chồng trong cột cùng độ sáng
const dots = groups.flatMap((group, row) => {
  const stacks = new Map<number, number>()
  return group.colors.map((color) => {
    const light = brightness(color)
    const column = Math.round(light)
    const level = stacks.get(column) ?? 0
    stacks.set(column, level + 1)
    return { color: `#${color}`, light, row, column, level }
  })
}).sort((a, b) => b.light - a.light)
const maxLevel = Math.max(...dots.map((d) => d.level)) + 1

/** Vị trí của từng chấm: [x, y, bán kính] */
function layout(view: View, width: number, height: number) {
  if (view === 'eye') {
    // Ảnh sáng nhất ở tâm, như đĩa thị sáng giữa đáy mắt
    const radius = Math.min(width, height) / 2 - 8
    const size = radius * Math.sqrt(1 / dots.length) * 0.82
    return dots.map((_, i) => {
      const r = radius * Math.sqrt((i + 0.5) / dots.length)
      return [width / 2 + r * Math.cos(i * GOLDEN_ANGLE), height / 2 + r * Math.sin(i * GOLDEN_ANGLE), size]
    })
  }
  const narrow = width < 700
  const left = narrow ? 0 : 190
  const rowHeight = height / groups.length
  const stepX = (width - left) / MAX_BRIGHTNESS
  const stepY = Math.min(stepX, (rowHeight - (narrow ? 44 : 8)) / maxLevel)
  return dots.map((d) => [
    left + (d.column + 0.5) * stepX,
    (d.row + 1) * rowHeight - 2 - (d.level + 0.5) * stepY,
    Math.min(stepX, stepY) * 0.47,
  ])
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

export default function ImageField() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const positions = useRef<number[][]>([])
  const drawnView = useRef<View>('eye')
  const [view, setView] = useState<View>('eye')
  const [focus, setFocus] = useState<number | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    let frame = 0

    const paint = () => {
      const ratio = window.devicePixelRatio || 1
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight)
      dots.forEach((dot, i) => {
        const [x, y, r] = positions.current[i]
        context.globalAlpha = focus === null || focus === dot.row ? 1 : 0.1
        context.fillStyle = dot.color
        context.beginPath()
        context.arc(x, y, r, 0, Math.PI * 2)
        context.fill()
      })
    }

    const resize = () => {
      cancelAnimationFrame(frame)
      const ratio = window.devicePixelRatio || 1
      canvas.width = canvas.clientWidth * ratio
      canvas.height = canvas.clientHeight * ratio
      positions.current = layout(view, canvas.clientWidth, canvas.clientHeight)
      paint()
    }

    const observer = new ResizeObserver(resize)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (drawnView.current !== view && !still) {
      const from = positions.current
      const to = layout(view, canvas.clientWidth, canvas.clientHeight)
      const start = performance.now()
      const tick = (now: number) => {
        const elapsed = (now - start) / DURATION
        positions.current = to.map((target, i) => {
          const delay = (i / dots.length) * 0.35
          const t = ease(Math.min(1, Math.max(0, (elapsed - delay) / 0.65)))
          return target.map((value, axis) => from[i][axis] + (value - from[i][axis]) * t)
        })
        paint()
        if (elapsed < 1) frame = requestAnimationFrame(tick)
        else observer.observe(canvas)
      }
      frame = requestAnimationFrame(tick)
    } else {
      resize()
      observer.observe(canvas)
    }
    drawnView.current = view

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [view, focus])

  return (
    <section className={styles.section}>
      <div className={styles.head}>
        <div>
          <h2>{dots.length.toLocaleString('vi-VN')} ảnh, mỗi ảnh là một chấm</h2>
          <p>
            {view === 'eye'
              ? 'Mỗi chấm mang màu trung bình của một ảnh trong dataset. Ảnh sáng nhất nằm ở tâm, như đĩa thị sáng giữa đáy mắt.'
              : 'Tách theo bộ dữ liệu, càng sang phải ảnh càng sáng. Mô hình học trên REFUGE training rồi phải làm việc với những nguồn ảnh rất khác.'}
          </p>
        </div>
        <div className={styles.switch} role="group" aria-label="Cách xếp ảnh">
          <button aria-pressed={view === 'eye'} onClick={() => setView('eye')}>Gộp thành mắt</button>
          <button aria-pressed={view === 'groups'} onClick={() => setView('groups')}>Tách từng bộ</button>
        </div>
      </div>

      <div className={styles.stage}>
        <canvas ref={canvasRef} aria-hidden="true" />
        <ul className={view === 'groups' ? styles.labels : `${styles.labels} ${styles.hidden}`}>
          {groups.map((group) => (
            <li key={group.name}>
              <strong>{group.name}</strong>
              <span>{group.colors.length} ảnh</span>
              <span>Độ sáng trung vị {group.median}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.filters} role="group" aria-label="Làm nổi một bộ dữ liệu">
        {groups.map((group, i) => (
          <button key={group.name} aria-pressed={focus === i} onClick={() => setFocus(focus === i ? null : i)}>
            {group.name}
          </button>
        ))}
      </div>
      <p className={styles.source}>Đo trên ảnh ROI của nhóm, thang độ sáng 0 đến 255.</p>
    </section>
  )
}
