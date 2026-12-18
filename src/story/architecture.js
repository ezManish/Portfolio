import { clamp, smooth, penStroke } from '../shared/pen.js'
import { node, group, path, materials, edge, tray, modules, switchBox, ferrule, etch } from './architecture-art.js'

const switchRender = new URL('../../assets/architecture/switch.png', import.meta.url).href

function finishes(svg) {
  const defs = node(svg, 'defs')
  const metal = node(defs, 'linearGradient', { id: 'arch-steel', x2: 0, y2: 1 })
  for (const [offset, color] of [[0, '#626775'], [.28, '#fff'], [.55, '#c4c9d1'], [.85, '#596171'], [1, '#aab1ba']]) {
    node(metal, 'stop', { offset, 'stop-color': color })
  }
  const shadow = node(defs, 'filter', { id: 'arch-shadow', x: '-20%', y: '-25%', width: '140%', height: '150%' })
  node(shadow, 'feGaussianBlur', { stdDeviation: 4 })
  return defs
}

// The orthographic render and the ink paths share a local origin on the tray.
function surface(defs, sketch, index, [cx, cy]) {
  const { render, color } = modules[index]
  const id = 'arch-power-' + index
  const bounds = { x: -160, y: -112, width: 320, height: 224 }
  const gradient = node(defs, 'radialGradient', {
    id: id + '-field', gradientUnits: 'userSpaceOnUse', cx, cy, r: 1
  })
  node(gradient, 'stop', { offset: .62, 'stop-color': 'white' })
  node(gradient, 'stop', { offset: 1, 'stop-color': 'white', 'stop-opacity': 0 })
  const mask = node(defs, 'mask', { id, maskUnits: 'userSpaceOnUse', ...bounds })
  node(mask, 'rect', { ...bounds, fill: 'url(#' + id + '-field)', stroke: 'none' })
  const layer = node(sketch.parentNode, 'g', { opacity: 0 })
  path(layer, 'M-139 15L0 86L139 15L0 -56Z', 'var(--ink)', {
    stroke: 'none', opacity: .21, filter: 'url(#arch-shadow)'
  })
  const image = node(layer, 'image', bounds)
  const radius = Math.hypot(160 + Math.abs(cx), 112 + Math.abs(cy)) / .62
  let ready = false
  let previous = 0
  function reveal(t) {
    if (previous === t) return
    previous = t
    if (!ready) {
      sketch.style.setProperty('--tone', 'color-mix(in srgb, var(--paper), ' + color + ' ' + t * 100 + '%)')
      return
    }
    if (t > 0 && t < 1) {
      gradient.setAttribute('r', radius * t)
      if (!layer.hasAttribute('mask')) layer.setAttribute('mask', 'url(#' + id + ')')
    } else layer.removeAttribute('mask')
    layer.style.opacity = smooth(clamp(t * 2.8))
    sketch.style.opacity = 1 - smooth(clamp((t - .35) / .35))
  }
  image.addEventListener('load', () => {
    ready = true
    const t = previous
    previous = -1
    reveal(t)
    sketch.style.removeProperty('--tone')
  }, { once: true })
  image.setAttribute('href', render)
  return reveal
}

export function createArchitecture(svg, portrait) {
  const viewW = portrait ? 660 : 1200
  const viewH = portrait ? 760 : 500
  const inlet = portrait ? 74 : 158
  const leadUnits = portrait ? 75 : 130
  const centers = portrait ? [[330, 183], [160, 373], [330, 574], [500, 373]]
    : [[600, 125], [335, 252], [600, 388], [865, 252]]
  const anchors = portrait ? [[508, 72], [118, 496], [310, 692], [530, 232]]
    : [[406, 36], [274, 368], [372, 434], [908, 134]]
  svg.setAttribute('viewBox', `0 0 ${viewW} ${viewH}`)
  svg.replaceChildren()
  const defs = finishes(svg)
  const signalGrad = node(defs, 'linearGradient', {
    id: 'arch-signal',
    gradientUnits: 'userSpaceOnUse',
    x1: -leadUnits, y1: 0,
    x2: 87, y2: 0
  })
  node(signalGrad, 'stop', { offset: 0, 'stop-color': 'var(--ink)' })
  const signalStop = (x, color) => node(signalGrad, 'stop', {
    offset: (x + leadUnits) / (87 + leadUnits), 'stop-color': color
  })
  signalStop(-leadUnits * .78, 'var(--ink)')
  signalStop(0, 'var(--red)')
  signalStop(75, 'var(--red)')
  signalStop(87, 'var(--ink)')
  const wiring = node(svg, 'g')
  const rear = node(svg, 'g')
  const hardware = node(svg, 'g')
  const plugs = node(svg, 'g')
  const stages = []
  const flows = []
  const ports = modules.map(() => [])

  function trace(g, start, duration) {
    if (g.matches('path')) g.setAttribute('pathLength', 1)
    for (const p of g.querySelectorAll('path')) p.setAttribute('pathLength', 1)
    g.setAttribute('stroke-dasharray', '1 1')
    stages.push({ g, start, duration })
  }

  function label(x, y, lines, start, collect = stages) {
    const text = node(svg, 'text', { x, y, 'text-anchor': 'middle' })
    lines.forEach((line, i) => {
      node(text, 'tspan', { x, dy: i ? '1.14em' : 0 }).textContent = line
    })
    if (collect) collect.push({ g: text, start, duration: .23, label: true })
    return text
  }

  function socket(index, x, front = false) {
    ports[index].push([x, front ? -edge(x, false) : edge(x, false)])
    return [centers[index][0] + x, centers[index][1] + edge(x, front)]
  }

  function cable(index, from, to, [ax, ay, bx, by]) {
    const begin = index + 1
    const [x, y] = from
    const [u, v] = to
    const d = `M${x} ${y}C${x + ax} ${y + ay} ${u + bx} ${v + by} ${u} ${v}`
    trace(ferrule(ay < 0 ? rear : plugs, from, ax, ay), begin, .14)
    trace(ferrule(by < 0 ? rear : plugs, to, bx, by), begin + .27, .14)
    const bundle = node(wiring, 'g', { fill: 'none', 'stroke-linecap': 'butt' })
    for (const [size, stroke] of [[10, 'var(--ink)'], [7.5, 'var(--paper)'], [1, 'var(--ink)']]) {
      node(bundle, 'path', { d, stroke, 'stroke-width': size })
    }
    trace(bundle, begin, .32)
    const current = node(wiring, 'g', { fill: 'none', 'stroke-dasharray': '1 1', 'stroke-linecap': 'butt' })
    const wire = { d, pathLength: 1 }
    node(current, 'path', { ...wire, stroke: '#252938', 'stroke-width': 10.2 })
    node(current, 'path', { ...wire, stroke: modules[index].color, 'stroke-width': 8.2 })
    node(current, 'path', { ...wire, transform: 'translate(0 -1.7)', stroke: 'white', 'stroke-width': 2, opacity: .45 })
    const head = node(wiring, 'path', {
      ...wire, stroke: 'white', 'stroke-width': 3.5, 'stroke-dasharray': '.08 1.1'
    })
    flows.push({ current, head, index })
  }

  // Draw one continuous line under the adapter and into the switch housing.
  const input = group(wiring, 0, inlet)
  const pulse = 'q3 0 4 -3l5 -10l7 27l9 -48l9 57l6 -20q1 -3 4 -3'
  const beat = penStroke(`M${-leadUnits - 1} 0L16 0${pulse}L69 0Q74 0 77 1.5L114 20`)
  const beatPath = path(input, '', 'none', { class: 'signal', stroke: 'url(#arch-signal)' })
  const adapter = group(input, 79, 3.5)
  path(adapter, 'M0 -5l4 -2 12 6v10l-4 2 -12 -6Z', 'var(--paper)')
  etch(adapter, 'M0 -5l12 6v10M12 1l4 -2')
  trace(adapter, .56, .15)

  const hub = group(hardware, 140, inlet + 23)
  const hubInk = group(hub)
  trace(switchBox(hubInk, 0, 0), .66, .28)
  const hubSurface = node(hub, 'image', { x: -52, y: -32.5, width: 104, height: 65, opacity: 0 })
  hubSurface.addEventListener('load', () => {
    hubSurface.style.opacity = 'var(--power, 0)'
    hubInk.style.opacity = 'var(--ink-power, 1)'
  }, { once: true })
  hubSurface.setAttribute('href', switchRender)
  label(portrait ? 148 : 104, inlet - 58, ['THE CLICK /', 'REQUEST INGESTION'], .34)

  cable(0, portrait ? [170, 108] : [173, 173], socket(0, -111),
    portrait ? [33, 17, -32, -16] : [124, -64, -123, -63])
  cable(1, socket(0, -77, true), socket(1, portrait ? 53 : 89),
    portrait ? [-39, 20, 39, -20] : [-50, 26, 45, -23])
  cable(1, portrait ? [126, 116] : [151, 201], socket(1, portrait ? -42 : -92),
    portrait ? [-58, 30, -51, -26] : [35, 18, -34, -17])
  cable(2, socket(0, portrait ? -20 : 19, true), socket(2, portrait ? 24 : 42),
    portrait ? [-53, 27, 53, -27] : [60, 31, 48, -25])
  cable(2, socket(1, portrait ? 56 : 78, true), socket(2, -104),
    portrait ? [42, 22, -42, -22] : [44, 23, -44, -23])
  cable(3, socket(0, 77, true), socket(3, portrait ? -53 : -89),
    portrait ? [39, 20, -39, -20] : [45, 23, -45, -23])
  cable(3, socket(2, 104), socket(3, portrait ? -56 : -78, true),
    portrait ? [42, -22, -42, 22] : [44, -23, -44, 23])

  const exit = socket(3, portrait ? 64 : 84, true)
  const responseTail = group(wiring, ...exit)
  const [bend, x, y] = portrait
    ? ['M0 0C52 26 -56 88', 12, 88]
    : ['M0 0C56 29 70 63 126 63L', 153, 63]
  const response = `${bend} ${x} ${y}${pulse}`
  // Match the incoming stroke's travel even when the cable bends down on mobile.
  const endX = x + 44 + beat.total - penStroke(response).total
  const tail = penStroke(`${response}L${endX} ${y}`)
  const signal = { class: 'signal', stroke: modules[3].color }
  const tailPath = path(responseTail, '', 'none', signal)
  trace(ferrule(plugs, exit, 2, 1), 4.71, .14)
  const arrow = penStroke('M-10 -6L0 0L-10 6')
  const responseArrow = path(responseTail, '', 'none', signal)
  responseArrow.setAttribute('transform', `translate(${endX} ${y})`)
  const responseLabel = label(...(portrait ? [555, 565] : [1098, 254]), ['SYSTEM RESPONSE /', 'SELECTED WORK'], 0, null)
  responseLabel.style.opacity = 0

  const boards = modules.map(({ draw, title, traces }, i) => {
    const module = group(hardware, ...centers[i])
    const board = group(module)
    board.classList.add('module')
    materials(board, i)
    const base = group(board)
    tray(base, ports[i][0][0])
    const start = 1 + i + .24
    trace(base, start, .4)
    const circuit = group(board)
    circuit.classList.add('circuit')
    for (const [x, rim] of ports[i]) {
      const via = x - Math.sign(x) * 19
      const mid = rim - Math.sign(rim) * 10
      path(circuit, `M${x} ${rim}L${via} ${mid}L0 5`)
      path(circuit, `M${via} ${mid}h.1`, 'none', { 'stroke-width': 3.4 })
    }
    for (const d of traces) path(circuit, d)
    trace(circuit, start + .19, .28)
    const parts = group(board, 0, 0)
    draw(parts)
    Array.from(parts.children).forEach((part, n) => {
      trace(part, 1 + i + .48 + .24 * n / parts.childElementCount, .28)
    })
    label(...anchors[i], title, 1 + i + .71)
    return surface(defs, board, i, ports[i][0])
  })

  let lastBeat
  function paint(build, flow) {
    const progress = clamp(build * 5 / .69)
    if (progress !== lastBeat) {
      lastBeat = progress
      beatPath.setAttribute('d', progress ? beat.at(progress) : '')
    }
    for (const stage of stages) {
      const t = smooth(clamp((build * 5 - stage.start) / stage.duration))
      if (stage.last === t) continue
      stage.last = t
      stage.g.style.opacity = stage.label ? t : Math.min(1, t * 10)
      if (!stage.label) {
        stage.g.style.strokeDashoffset = 1 - t
        stage.g.style.fillOpacity = smooth(clamp(t * 1.7))
      }
    }
    const flowSpan = flow * 4.85
    for (const branch of flows) {
      const { current, head, index } = branch
      const t = clamp(flowSpan - index)
      if (branch.last === t) continue
      branch.last = t
      const pulse = smooth(clamp(t / .55))
      current.style.strokeDashoffset = 1 - pulse
      current.style.opacity = smooth(clamp(pulse * 10))
      head.style.strokeDashoffset = .08 - pulse
      head.style.opacity = smooth(clamp(Math.min(pulse, 1 - pulse) * 7))
      if (index === 0) {
        hub.style.setProperty('--power', smooth(clamp(t * 7)))
        hub.style.setProperty('--ink-power', 1 - smooth(clamp((t - .15) / .15)))
      }
    }
    boards.forEach((reveal, i) => reveal(smooth(clamp((flowSpan - i - .43) / .57))))
    const out = smooth(clamp(flowSpan - 3.85))
    if (paint.lastOut !== out) {
      paint.lastOut = out
      const lineT = smooth(clamp(out / .72))
      tailPath.style.opacity = Math.min(1, lineT * 10)
      tailPath.setAttribute('d', lineT ? tail.at(lineT) : '')
      const arrowT = smooth(clamp((out - .66) / .24))
      responseArrow.style.opacity = Math.min(1, arrowT * 10)
      responseArrow.setAttribute('d', arrowT ? arrow.at(arrowT) : '')
      responseLabel.style.opacity = smooth(clamp((out - .32) / .55))
    }
  }
  return { paint, inlet: inlet / viewH, lead: leadUnits / viewW }
}
