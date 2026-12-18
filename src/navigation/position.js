/** Store progress between measured landmarks so it survives viewport changes. */
export function positionAt(y, layout) {
  const points = Object.entries(layout)
  const index = Math.max(0, points.findLastIndex(([, top]) => top <= y))
  const [anchor, start] = points[index]
  const end = points[index + 1]?.[1] ?? start
  return { anchor, progress: end > start ? Math.max(0, (y - start) / (end - start)) : 0 }
}

export function resolvePosition(position, layout) {
  const points = Object.entries(layout)
  const index = points.findIndex(([name]) => name === position.anchor)
  if (index < 0) return 0
  const start = points[index][1]
  const end = points[index + 1]?.[1] ?? start
  return start + (end - start) * position.progress
}
