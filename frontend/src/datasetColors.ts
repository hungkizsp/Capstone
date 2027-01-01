import { colorGroups } from './seed/imageColors'

const brightness = (hex: string) =>
  0.299 * parseInt(hex.slice(0, 2), 16) + 0.587 * parseInt(hex.slice(2, 4), 16) + 0.114 * parseInt(hex.slice(4, 6), 16)

const cache = new Map<string, string[]>()

/** Màu trung bình của từng ảnh trong bộ dữ liệu, xếp từ tối đến sáng. REFUGE gộp cả ba tập. */
export function datasetColors(name: string) {
  let colors = cache.get(name)
  if (!colors) {
    colors = colorGroups
      .filter((g) => g.name === name || g.name.startsWith(`${name} `))
      .flatMap((g) => g.colors.match(/.{6}/g) ?? [])
      .sort((a, b) => brightness(a) - brightness(b))
    cache.set(name, colors)
  }
  return colors
}

/** Màu trung bình của cả bộ dữ liệu, undefined nếu chưa đo */
export function averageColor(name: string) {
  const colors = datasetColors(name)
  if (!colors.length) return undefined
  const mean = [0, 2, 4].map((i) => colors.reduce((sum, c) => sum + parseInt(c.slice(i, i + 2), 16), 0) / colors.length)
  return `rgb(${mean.map(Math.round).join(' ')})`
}
