const applicationRender = new URL('../../assets/architecture/application.webp', import.meta.url).href
const brokerRender = new URL('../../assets/architecture/streaming.webp', import.meta.url).href
const storageRender = new URL('../../assets/architecture/storage.webp', import.meta.url).href
const toolsRender = new URL('../../assets/architecture/tools.webp', import.meta.url).href

const halfWidth = 142
const slope = 73 / halfWidth
const depth = 11

function node(parent, tag, attrs = {}) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag)
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value)
  parent.append(el)
  return el
}

function group(parent, x = 0, y = 0, transform = '') {
  return node(parent, 'g', { transform: `translate(${x} ${y}) ${transform}` })
}

function path(parent, d, fill = 'none', attrs = {}) {
  return node(parent, 'path', { d, fill, ...attrs })
}

function etch(parent, d) {
  return path(parent, d, 'none', { class: 'etch' })
}

function glint(parent, d) {
  return path(parent, d, 'none', { stroke: 'var(--paper)', 'stroke-width': 1.2, opacity: .68 })
}

function shade(parent, d, opacity = .1) {
  return path(parent, d, 'var(--ink)', { stroke: 'none', opacity })
}

function oval(x, y, rx, ry) {
  return `M${x - rx} ${y}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`
}

// Each board owns its paint servers so its highlights and shadows follow one tint.
function materials(board, index) {
  const defs = node(board, 'defs')
  function gradient(name, stops, direction) {
    const id = `arch-${name}-${index}`
    const ramp = node(defs, 'linearGradient', { id, ...direction })
    for (const [offset, color] of stops) {
      node(ramp, 'stop', { offset, 'stop-color': `var(--${color})` })
    }
    board.style.setProperty('--' + name, `url(#${id})`)
  }
  gradient('deck', [[0, 'lit'], [.58, 'base'], [1, 'side']], { x2: '.45', y2: '1' })
  if (index === 1) gradient('barrel', [[0, 'base'], [.25, 'lit'], [.65, 'side'], [1, 'dark']], { x2: 0, y2: 1 })
  if (index >= 2) gradient('drum', [[0, 'side'], [.23, 'lit'], [.58, 'base'], [1, 'dark']])
}

// Positive y faces the viewer. Front sockets are midway down the fascia.
function edge(x, front) {
  const rise = (halfWidth - Math.abs(x)) * slope
  return front ? rise + depth / 2 : -rise
}

function tray(g, entry) {
  const left = 'L-136 -3Q-145 0 -136 3L-9 68.4Q0 73 9 68.4L136 3Q145 0 136 -3'
  const back = 'L9 -68.4Q0 -73 -9 -68.4'
  const start = `M${entry} ${edge(entry, false)}`
  const surface = start + (entry < 0 ? left + back : back + left) + 'Z'
  shade(group(g, 2, 16), surface, .045)
  shade(group(g, 1, 13), surface, .08)
  path(g, 'M-140.5 0v11q0 2 4.5 3L-9 79.4Q0 84 9 79.4L136 14q4.5 -2 4.5 -3V0L9 68.4Q0 73 -9 68.4Z', 'var(--side)')
  shade(g, 'M0 70.7v11Q4.5 81.7 9 79.4L136 14q4.5 -2 4.5 -3V0Z', .15)
  path(g, surface, 'var(--deck)', { class: 'silhouette' })
  glint(g, 'M-136 0L-8 66Q0 70 8 66L136 0')
  for (const [x, y] of [[-121, 0], [121, 0], [0, -62], [0, 62]]) {
    path(g, oval(x, y, 2.45, 1.3), 'var(--side)', { class: 'etch' })
  }
  for (const x of [-54, -48, -42]) {
    path(g, `M${x} ${edge(x, true)}l2 1`, 'none', { 'stroke-width': 2.5 })
  }
}

// A folded enclosure with a lit left face and a recessed right face.
function box(parent, x, y, r, height, rows = 1) {
  const g = group(parent, x, y)
  const h = r / 2
  const top = `M${-r} 0L0 ${-h}L${r} 0L0 ${h}Z`
  shade(group(g, 4, 3), top, .14)
  path(g, `M${-r} ${-height}v${height}L0 ${h}v${-height}Z`, 'var(--base)')
  path(g, `M${r} ${-height}v${height}L0 ${h}v${-height}Z`, 'var(--side)')
  path(group(g, 0, -height), top, 'var(--lit)')
  const left = group(g, 0, h - height, 'matrix(-1 -.5 0 1 0 0)')
  const right = group(g, 0, h - height, 'matrix(1 -.5 0 1 0 0)')
  glint(left, `M2 1.5H${r - 2}`)
  for (let i = 0; i < rows; i++) {
    const at = i * height / rows
    if (i > 0) {
      etch(left, `M0 ${at}H${r}`)
      etch(right, `M0 ${at}H${r}`)
    }
    if (rows > 1) {
      const mid = at + height / rows / 2
      etch(left, `M4 ${mid}H${r - 4}`)
      path(right, `M4 ${mid}h1`, 'none', { 'stroke-width': 2.4 })
      glint(right, `M9 ${mid}h${r - 13}`)
    }
  }
  return { g, left, right }
}

function application(g) {
  const rack = box(g, 0, -36, 26, 39)
  for (const face of [rack.left, rack.right]) {
    for (let i = 5; i <= 21; i += 4) etch(face, `M${i} 6v26`)
  }
  for (let x = -9; x <= 9; x += 6) etch(rack.g, `M${x - 10} ${-34 + x / 2}l20 -10`)
  box(g, -55, -15, 22, 30, 3)
  const server = box(g, 56, -15, 21, 36)
  path(server.g, oval(0, -36, 8, 4), 'var(--base)', { class: 'etch' })
  etch(server.left, 'M5 29V6h11v23M9 10h3')
  etch(server.right, 'M6 8v19M10 8v19M14 8v19')
  box(g, 93, 1, 15, 15)
  const terminal = group(g, -96, 15)
  path(terminal, 'M0 0v-30l27 -13 5 2v30L5 3Z', 'var(--side)')
  path(terminal, 'M5 3v-30l27 -14v30Z', 'var(--lit)')
  etch(terminal, 'M11 -23l5 1 -5 6M18 -19l8 -4')
  const chip = group(g, 0, 9)
  for (const dir of [-1, 1]) {
    for (let x = 5; x <= 29; x += 4) {
      etch(chip, `M${dir * x} ${(35 - x) / 2}l${dir * 7} 3.5`)
      etch(chip, `M${dir * x} ${(x - 35) / 2 - 4}l${dir * 7} -3.5`)
    }
  }
  box(chip, 0, 0, 35, 7)
  box(chip, 0, -7, 24, 3)
  etch(chip, 'M-16 -10l16 -8 16 8 -16 8Z')
  shade(chip, oval(-10, -10, 2, 1), .75)
  for (const dir of [-1, 1]) {
    const ram = box(g, dir * 46, 30, 20, 6)
    etch(ram.g, 'M-10 -5l13 -6M-5 -3l13 -6M0 -1l13 -6')
  }
}

function brokers(g) {
  for (const [x, y, length, dir] of [[-79, -13, 68, 1], [82, -10, 54, -1], [-76, 16, 70, 1], [39, 32, 49, -1]]) {
    const tube = group(g, x, y, `scale(${dir} 1) rotate(-26.565)`)
    const end = length - 7
    shade(tube, `M-6 10H${length}l7 6H-6Z`)
    path(tube, `M0 -12H${length}a7 12 0 0 1 0 24H0Z`, 'var(--barrel)')
    glint(tube, `M8 -8H${end}`)
    for (const at of [6, end]) etch(tube, `M${at} -12a7 12 0 0 1 0 24`)
    path(tube, oval(0, 0, 7, 12), 'var(--lit)')
    path(tube, oval(0, 0, 4, 8), 'var(--dark)', { class: 'etch' })
    glint(tube, 'M-2 4q2 5 4 0')
    const mark = group(tube, length / 2, 0)
    etch(mark, 'M-4 -3l4 3 -4 3M2 -3l4 3 -4 3')
  }
}

function storage(g) {
  for (const [x, y] of [[0, -34], [-72, 5], [72, 5]]) {
    const db = group(g, x, y)
    shade(db, oval(4, 3, 21, 10), .15)
    path(db, 'M-20 -34V0a20 10 0 0 0 40 0v-34Z', 'var(--drum)')
    for (const level of [-23, -12]) {
      path(db, `M-20 ${level}a20 10 0 0 0 40 0`)
      glint(db, `M-18 ${level + 6}q13 10 33 2`)
    }
    path(db, oval(0, -34, 20, 10), 'var(--lit)')
    path(db, oval(0, -34, 14, 6.6), 'var(--base)', { class: 'etch' })
    for (const level of [-21, -10, 1]) {
      path(db, `M13 ${level}l2 -1`, 'none', { 'stroke-width': 2.2 })
    }
  }
  box(g, 0, 12, 26, 35, 4)
  box(g, -23, 40, 18, 13, 2)
  box(g, 53, 24, 12, 15)
  box(g, 30, 35.5, 12, 15)
}

function cog(g, x, y, phase) {
  const gear = group(g, x, y)
  const teeth = []
  for (let i = 0; i < 12; i++) {
    for (const [angle, radius] of [[-10, 21], [-6, 25.5], [6, 25.5], [10, 21]]) {
      const a = (phase + i * 30 + angle) * Math.PI / 180
      teeth.push([Math.cos(a) * radius, Math.sin(a) * radius * slope].map(n => n.toFixed(2)))
    }
  }
  const rim = 'M' + teeth.join('L') + 'Z'
  shade(gear, oval(3, 7, 25, 13))
  path(group(gear, 0, 5), rim, 'var(--dark)')
  path(gear, rim, 'var(--lit)')
  path(gear, oval(0, 0, 12, 6), 'var(--base)', { class: 'etch' })
  path(gear, oval(0, 0, 6.5, 3.3), 'var(--dark)')
}

function infrastructure(g) {
  box(g, 39, -24, 22, 32, 4)
  box(g, 79, 0, 19, 15, 2)
  path(g, 'M-79 -9v-32l33 -17 5 3v32l-33 17Z', 'var(--side)')
  path(g, 'M-74 -6v-32l33 -17v32Z', 'var(--lit)')
  etch(g, 'M-67 -34l18 -9M-67 -26l10 -5M-67 -20l14 -7')
  cog(g, -15, -3.4, -7.5)
  cog(g, -59, 6, -22.5)
  cog(g, 29, 6, 7.5)
  const lock = group(g, -7, 38)
  shade(lock, oval(4, 12, 23, 6), .11)
  path(lock, 'M-14 -9v-6a14 14 0 0 1 28 0v6H9v-6a9 9 0 0 0 -18 0v6Z', 'var(--drum)')
  path(lock, 'M-19 -9l5 -3h32l3 3v19l-5 4h-35Z', 'var(--side)')
  path(lock, 'M-19 -9h35v23h-35Z', 'var(--lit)')
  path(lock, 'M-3 3a3 3 0 1 1 3 0l1 5h-5Z', 'var(--ink)', { stroke: 'none' })
}

const modules = [
  {
    draw: application, render: applicationRender, color: '#ff8d29', title: ['APPLICATION', 'LOGIC ENGINE'],
    traces: ['M-89 9L-42 -14L0 7L49 -17L91 4', 'M-46 30L0 7L46 30M0 7V-36']
  },
  {
    draw: brokers, render: brokerRender, color: '#4879ef', title: ['MESSAGE BROKERS /', 'EVENT STREAMING'],
    traces: ['M-31 -32L0 -16L36 -34', 'M-76 23L-40 41L10 16L26 24']
  },
  {
    draw: storage, render: storageRender, color: '#9755ed', title: ['DATA PERSISTENCE', '& STORAGE'],
    traces: ['M-72 5L-49 -11L0 13L49 -11L72 5', 'M-72 11L-49 -4L0 20L49 -4L72 11', 'M-23 40L0 28L29 42']
  },
  {
    draw: infrastructure, render: toolsRender, color: '#42a04d', title: ['INFRASTRUCTURE', '& TOOLS'],
    traces: ['M-61 -15V6L-7 33L37 11L79 -10', 'M-15 -3L36 -28']
  }
]

function switchBox(svg, x, y) {
  const hub = group(svg, x, y)
  path(hub, 'M-43 0v8q0 1 3 3l34 17q6 3 12 0l34 -17q3 -2 3 -3V0Z', 'var(--paper)')
  path(hub, 'M-40 -2L-5 -20Q0 -23 5 -20L40 -2Q46 1 40 4L5 21Q0 24 -5 21L-40 4Q-46 1 -40 -2Z', 'var(--paper)')
  etch(hub, 'M-19 10L19 -9m-9 0h9l-3 5M0 1L-14 -6m3 5 -3 -5h8')
  etch(hub, 'M-28 13l4 2M-19 17.5l4 2')
  return hub
}

function ferrule(layer, point, dx, dy) {
  const angle = Math.atan2(dy, dx) * 180 / Math.PI
  const plug = group(layer, ...point, `rotate(${angle})`)
  const sleeve = group(plug, 0, 0, dy < 0 ? 'scale(1 -1)' : '')
  path(sleeve, 'M-2 -5.6H8Q11 0 8 5.6H-2Q-4 0 -2 -5.6Z', 'url(#arch-steel)', { 'stroke-width': 1 })
  etch(sleeve, 'M4 -5Q6 0 4 5')
  path(sleeve, 'M-1 -5Q1 0 -1 5', 'none', { 'stroke-width': 1.8 })
  return plug
}

export { node, group, path, materials, edge, tray, modules, switchBox, ferrule, etch }
