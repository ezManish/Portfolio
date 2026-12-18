// Grow the actual geometry of a stroke, including the unfinished curve at the tip.
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])
export const clamp = t => Math.max(0, Math.min(1, t))
export const smooth = t => t * t * (3 - 2 * t)

function split(points, t) {
  const left = [points[0]], right = [points.at(-1)]
  while (points.length > 1) {
    points = points.slice(1).map((p, i) => mix(points[i], p, t))
    left.push(points[0])
    right.unshift(points.at(-1))
  }
  return [left, right]
}

// Only the line, quadratic and cubic commands used by the artwork.
function curves(d) {
  const tokens = d.match(/[MLQCZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi)
  const result = []
  let i = 0, command, pen = [0, 0], start
  while (i < tokens.length) {
    if (/[a-z]/i.test(tokens[i][0])) command = tokens[i++]
    const type = command.toUpperCase()
    if (type === 'Z') {
      if (length(pen, start)) result.push([pen, start])
      pen = start
      continue
    }
    const count = { M: 1, L: 1, Q: 2, C: 3 }[type]
    if (!count) throw new Error('Unknown pen command ' + command)
    const segment = [pen]
    for (let j = 0; j < count; j++) {
      const [x, y] = type === command ? [0, 0] : pen
      segment.push([x + Number(tokens[i++]), y + Number(tokens[i++])])
    }
    pen = segment.at(-1)
    if (type === 'M') {
      start = pen
      command = command === 'M' ? 'L' : 'l'
    } else result.push(segment)
  }
  return result
}

// A closed loop can begin anywhere. Pick an entry near the previous pen tip,
// favouring tangents that continue its direction without changing the artwork.
export function connectLoops(paths) {
  const remaining = Array.from(paths, node => {
    const segments = curves(node.getAttribute('d'))
    const entries = segments.flatMap((segment, index) =>
      [0, .25, .5, .75].map(t => {
        const [before, after] = split(segment, t)
        const [point, next] = after
        const size = length(point, next) || 1
        const dx = (next[0] - point[0]) / size
        const dy = (next[1] - point[1]) / size
        return { index, before, after, point, dx, dy, t }
      }))
    return { node, segments, entries }
  })
  const ordered = []
  let tip = [168, 216], vx = .71, vy = -.71
  while (remaining.length) {
    let best = Infinity, selected, entry, sign
    for (const loop of remaining) {
      for (const candidate of loop.entries) {
        const dot = vx * candidate.dx + vy * candidate.dy
        const score = length(tip, candidate.point) + 22 * (1 - Math.abs(dot))
        if (score < best) {
          best = score
          selected = loop
          entry = candidate
          sign = dot < 0 ? -1 : 1
        }
      }
    }
    remaining.splice(remaining.indexOf(selected), 1)
    const { node, segments } = selected
    const { index, after, before, point, dx, dy, t } = entry
    const route = [after, ...segments.slice(index + 1), ...segments.slice(0, index)]
    if (t) route.push(before)
    if (sign < 0) route.reverse().forEach(segment => segment.reverse())
    ordered.push({ node, route })
    tip = point
    vx = dx * sign
    vy = dy * sign
  }
  return ordered
}

function command(segment) {
  return ['', '', 'L', 'Q', 'C'][segment.length] + segment.slice(1).join(' ')
}

// Measure once, so frame rate affects only sampling, never the pen's speed.
export function measure(segments, scaleX = 1, scaleY = 1) {
  let total = 0, prefix = '', last
  const parts = segments.map(segment => {
    if (segment[0] !== last) prefix += 'M' + segment[0]
    const start = total
    last = segment.at(-1)
    const steps = segment.length === 2 ? 1 : scaleX === 1 && scaleY === 1 ? 8 : 32
    const samples = [start]
    let previous = segment[0]
    for (let i = 1; i <= steps; i++) {
      const point = i === steps ? last : split(segment, i / steps)[1][0]
      total += Math.hypot((point[0] - previous[0]) * scaleX, (point[1] - previous[1]) * scaleY)
      samples.push(total)
      previous = point
    }
    const part = { segment, prefix, samples, end: total }
    prefix += command(segment)
    return part
  })
  return {
    total,
    at(progress) {
      const distance = progress * total
      const part = parts.find(p => distance < p.end)
      if (!part) return prefix
      const { samples, segment } = part
      const i = samples.findIndex(value => value > distance)
      const fraction = (distance - samples[i - 1]) / (samples[i] - samples[i - 1])
      const t = (i - 1 + fraction) / (samples.length - 1)
      return part.prefix + command(split(segment, t)[0])
    }
  }
}

export function penStroke(d, scaleX, scaleY) {
  return measure(curves(d), scaleX, scaleY)
}
