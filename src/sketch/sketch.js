export function setupSketch() {
  const canvas = document.querySelector('canvas')
  const tools = document.querySelector('.tools')
  const toggle = document.querySelector('#pencil')
  const [undo, clear, done] = tools.children
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    toggle.disabled = true
    return { close() {}, open() {}, snapshot: () => null }
  }
  const strokes = []
  let active = null

  function segment(points, i) {
    const a = points[i - 1] || points[0]
    const b = points[i]
    const c = points[i + 1] || b
    ctx.beginPath()
    ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2)
    ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2)
    ctx.lineWidth = b.size
    ctx.stroke()
  }

  function redraw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    strokes.forEach(points => points.forEach((_, i) => segment(points, i)))
    undo.disabled = clear.disabled = strokes.length === 0
  }

  function resize() {
    if (canvas.hidden) return
    const scale = Math.min(devicePixelRatio, 2)
    canvas.width = canvas.clientWidth * scale
    canvas.height = canvas.clientHeight * scale
    ctx.scale(scale, scale)
    ctx.strokeStyle = '#f04423'
    ctx.lineCap = 'round'
    redraw()
  }

  function close() {
    if (canvas.hidden) return
    active = null
    strokes.length = 0
    document.body.classList.remove('drawing')
    canvas.hidden = tools.hidden = true
    toggle.setAttribute('aria-pressed', 'false')
    toggle.focus({ preventScroll: true })
  }

  toggle.onclick = () => canvas.hidden ? open() : close()

  function open(saved = []) {
    if (!Array.isArray(saved)) return
    for (const points of saved) {
      if (Array.isArray(points) && points.length && points.every(p =>
        Number.isFinite(p?.x) && Number.isFinite(p.y) && Number.isFinite(p.size))) strokes.push(points)
    }
    canvas.hidden = tools.hidden = false
    document.body.classList.add('drawing')
    toggle.setAttribute('aria-pressed', 'true')
    resize()
    done.focus({ preventScroll: true })
  }

  const point = e => ({
    x: e.clientX, y: e.clientY,
    size: e.pointerType === 'pen' ? 1 + e.pressure * 5 : 3
  })
  canvas.onpointerdown = e => {
    if (active !== null || e.button !== 0) return
    canvas.setPointerCapture(e.pointerId)
    active = e.pointerId
    strokes.push([point(e)])
    segment(strokes.at(-1), 0)
    undo.disabled = clear.disabled = false
  }
  canvas.onpointermove = e => {
    if (active !== e.pointerId) return
    const points = strokes.at(-1)
    const samples = e.getCoalescedEvents?.()
    for (const sample of samples?.length ? samples : [e]) {
      points.push(point(sample))
      segment(points, points.length - 2)
    }
  }
  canvas.onlostpointercapture = e => {
    if (active !== e.pointerId) return
    const points = strokes.at(-1)
    segment(points, points.length - 1)
    active = null
  }
  undo.onclick = () => {
    if (active !== null) return
    strokes.pop()
    redraw()
  }
  clear.onclick = () => {
    if (active !== null) return
    strokes.length = 0
    redraw()
  }
  done.onclick = close
  window.addEventListener('resize', resize)
  window.addEventListener('keydown', e => {
    if (canvas.hidden) return
    if (e.key === 'Escape') close()
    if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
      e.preventDefault()
      undo.click()
    }
  })
  return { close, open, snapshot: () => canvas.hidden ? null : strokes }
}
