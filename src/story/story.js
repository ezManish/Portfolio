import { clamp, smooth as ease, penStroke } from '../shared/pen.js'

import { createArchitecture } from './architecture.js'

const timelineY = t => 270 + 120 * t + 132 * t ** 2 - 282 * t ** 3
const timelineSlope = t => (120 + 264 * t - 846 * t ** 2) / 1000

export function createStory(track) {
  const scenes = [...track.querySelectorAll('.scene')]
  const paths = scenes.map(scene => scene.querySelector('.story-line path'))
  const shapes = paths.map(path => path.getAttribute('d'))
  const finale = scenes.at(-1)
  const journey = track.querySelector('.journey')
  const svg = finale.querySelector('.architecture')
  let architecture, cameraEnd, flow = 0
  const workButton = finale.querySelector('.ending .button')
  const milestones = [...track.querySelectorAll('.journey li')]
  const items = [...track.querySelectorAll('[data-enter]'), ...milestones].map(node => {
    const marker = node.matches('li')
    return { node, anchor: node.querySelector('.cutout') ?? node, marker }
  })
  let width, end, staticView, strokes, reveals, contact, touchAt, centeredAt, fillDistance
  let lastCamera, drawing = 0, caption = 0, fill = 0

  let phases
  function measure(viewWidth, reduced, mobile) {
    width = viewWidth
    staticView = reduced
    end = finale.offsetLeft
    const origin = track.getBoundingClientRect().left
    const thread = track.querySelector('.right').getBoundingClientRect()
    const intro = track.querySelector('.intro').getBoundingClientRect()
    const panel = finale.getBoundingClientRect()
    const portrait = width < panel.height
    if (!architecture || svg.classList.contains('portrait') !== portrait) {
      svg.classList.toggle('portrait', portrait)
      architecture = createArchitecture(svg, portrait)
    }
    const diagram = svg.getBoundingClientRect()
    const tipX = (diagram.left - diagram.width * architecture.lead - panel.left) * 1000 / width
    const tipY = (diagram.top - panel.top + diagram.height * architecture.inlet) * 600 / panel.height
    const ratio = scenes[1].offsetWidth / width
    // Fractional mobile widths must match the rendered SVGs at the seam.
    const timelineBox = journey.getBoundingClientRect()
    const timeline = timelineBox.width / panel.width
    const gap = (panel.left - timelineBox.right) * 1000 / panel.width
    touchAt = end - width * .49
    contact = touchAt + width * .52
    cameraEnd = contact + width * .7
    // Keep the camera still through the color sequence, before the View Work gate.
    centeredAt = cameraEnd + Math.min(width * .95, 1400)
    fillDistance = Math.min(width * .42, 620)
    // Match the end of the existing thread even when portrait sizing changes.
    const aboutLeft = reduced ? intro.right : scenes[0].getBoundingClientRect().left
    const x = (thread.right + thread.width / 300 - aboutLeft) * 1000 / width
    const y = (thread.top + thread.height * .47 - intro.top) * 600 / intro.height
    const slope = 109 * thread.height / 500 / (164 * thread.width / 600)
    // Route the loop below the copy where a narrow viewport leaves no side margin.
    const compact = width <= 960 || portrait
    const loop = compact ? 148 : 238
    shapes[0] = `M${x} ${y}C${x + 90} ${y + slope * 54 * width / intro.height} 112 423 ${loop} 297` +
      (compact ? 'C194 250 244 323 163 340' : `C${loop + 64} 233 ${loop + 58} 168 ${loop + 12} 214`) +
      (compact ? 'C60 364 405 286 373 492' : 'C130 344 431 340 373 492') +
      'C341 576 305 392 470 349' +
      'C620 310 843 373 776 379C696 386 785 311 1000 185'
    // Aim behind the icon, independent of the animated text's vertical offset.
    shapes[1] = `M0 185C${115 / ratio} 117 -21 147 14 220` +
      'C53 301 152 423 221 401C321 369 231 239 324 184C365 160 396 151 431 156'
    const endSlope = timelineSlope(0) * ratio / timeline
    if (compact) {
      const notebook = track.querySelector('.notebook')
      const card = notebook.parentElement
      const iconX = (card.offsetLeft + notebook.offsetLeft + notebook.offsetWidth / 2) * 1000 / scenes[1].offsetWidth
      const iconY = card.offsetTop * 600 / panel.height
      shapes[1] += `C500 166 435 446 ${iconX} ${iconY}C${iconX + 55} ${iconY - 13} 650 296 746 268` +
        `C794 254 845 ${270 - 155 * endSlope} 1000 270`
    } else {
      shapes[1] += `C500 166 413 431 661 372C712 360 714 ${270 - 286 * endSlope} 1000 270`
    }

    // Start the portrait bend just beyond the final milestone. Match the
    // timeline tangent at the join and arrive horizontally at the pulse.
    const t = portrait ? 1 - .38 / milestones.length : 1
    const stop = 1000 * t
    const joinY = timelineY(t)
    const slopeY = timelineSlope(t)
    shapes[2] = `M0 270C${stop / 3} ${270 + 40 * t} ${2 * stop / 3} ${joinY - slopeY * stop / 3} ${stop} ${joinY}`
    const startX = -gap - (1000 - stop) * timeline
    const run = tipX - startX
    const handle = run * (portrait ? .46 : .36)
    const approach = portrait ? run * .45 : Math.max(60, run * .28)
    shapes[3] = `M${startX} ${joinY}C${startX + handle} ${joinY + handle * slopeY / timeline} ` +
      `${tipX - approach} ${tipY} ${tipX} ${tipY}`
    // The landing animation draws up to the viewport edge. Scroll continues from there.
    strokes = []
    scenes.forEach((scene, i) => {
      const to = scene === finale ? touchAt : scene.offsetLeft + scene.offsetWidth - .72 * width
      const line = penStroke(shapes[i], scene.offsetWidth / 1000, panel.height / 600)
      strokes.push({ path: paths[i], line, from: strokes.at(-1)?.to ?? 0, to })
    })
    // Divide one continuous pen movement by the rendered arc lengths.
    // A steep portrait bend needs more travel than its horizontal span.
    const timelineStroke = strokes.at(-2)
    const bend = strokes.at(-1)
    const fraction = timelineStroke.line.total / (timelineStroke.line.total + bend.line.total)
    timelineStroke.to = bend.from = timelineStroke.from + (bend.to - timelineStroke.from) * fraction

    // Minimum traversal times for a fling. Slow input follows the scroll
    // directly. Longer ink loops need more frames than a straight line.
    phases = strokes.map(({ from, to, line }) => {
      const duration = Math.max(220 * (to - from), 160 * line.total) / width
      return { from, to, forward: duration, backward: duration }
    })
    phases.push(
      { from: touchAt, to: contact, forward: mobile ? 200 : 1140, backward: 200 },
      { from: contact, to: cameraEnd, forward: mobile ? 420 : 4560, backward: 260 },
      { from: cameraEnd, to: centeredAt, forward: mobile ? 420 : 2900, backward: 240 }
    )
    milestones.forEach((item, i) => {
      const t = (i + .5) / milestones.length
      item.style.left = t * 100 + '%'
      item.style.top = timelineY(t) / 6 + '%'
    })
    reveals = items.map(({ node, anchor, marker }) => {
      const box = anchor.getBoundingClientRect()
      const entry = box.left - origin + box.width / 2
      return { node, start: entry - width * (marker ? .72 : .97), duration: width * (marker ? .1 : .21) }
    })
    // Leave a little room for the last wheel tick before the sticky stage releases.
    const travel = centeredAt + fillDistance + width * .12
    phases.push({ from: centeredAt, to: travel, forward: 120, backward: 120 })
    return { centeredAt, travel }
  }

  // Spend the frame's time across any seams we cross. The camera, ink and
  // pulse all sample this same distance, even on a mid-stroke reversal.
  function advance(from, target, elapsed) {
    const forward = target > from
    let remaining = Math.min(elapsed, 28)
    for (let i = 0; i < phases.length; i++) {
      const phase = phases[forward ? i : phases.length - i - 1]
      const boundary = forward ? phase.to : phase.from
      if (forward ? from >= boundary : from <= boundary) continue
      const speed = (phase.to - phase.from) / (forward ? phase.forward : phase.backward)
      const end = forward ? Math.min(target, boundary) : Math.max(target, boundary)
      const time = Math.abs(end - from) / speed
      if (time > remaining) return from + (forward ? 1 : -1) * speed * remaining
      if (end === target) return target
      remaining -= time
      from = end
    }
    return target
  }

  function positionScenes(camera) {
    track.style.transform = staticView ? 'none' : 'translate3d(' + -camera + 'px,0,0)'
    for (const stroke of strokes) {
      const t = staticView ? 1 : clamp((camera - stroke.from) / (stroke.to - stroke.from))
      if (t === stroke.progress) continue
      stroke.progress = t
      // Let the viewport move ahead of the pen before tracing the first loops.
      const progress = stroke === strokes[0] ? t * (.64 + .36 * t) : t
      stroke.path.setAttribute('d', t ? stroke.line.at(progress) : '')
    }
    for (const item of reveals) {
      const t = staticView ? 1 : ease(clamp((camera - item.start) / item.duration))
      if (t === item.progress) continue
      item.progress = t
      item.node.style.setProperty('--enter', t)
    }
  }

  function paint(distance, elapsed, reset) {
    const dt = Math.min(elapsed, 48)
    const previousDrawing = drawing
    const previousFlow = flow
    const previousCaption = caption
    // The first of five drawing stages belongs to the incoming signal.
    // Use the same scroll positions in both directions, limiting fast wheel bursts.
    const connector = clamp((distance - touchAt) / (contact - touchAt))
    const assembly = clamp((distance - contact) / (cameraEnd - contact))
    drawing = staticView ? 1 : (connector + 4 * assembly) / 5

    // Keep the journey stroke attached until the last part of the pulse retracts.
    const travel = cameraEnd - touchAt
    const remaining = clamp((cameraEnd - distance) / travel)
    const camera = distance < touchAt ? distance : end - (end - touchAt) * remaining ** (travel / (end - touchAt))
    const centered = staticView || end - camera < .5
    if (reset || camera !== lastCamera) {
      positionScenes(camera)
      lastCamera = camera
    }

    // The scroll controller holds a few fractional pixels short of centeredAt.
    flow = staticView ? 1 : clamp((distance - cameraEnd) / (centeredAt - cameraEnd - 4))
    if (reset || drawing !== previousDrawing || flow !== previousFlow) {
      if (reset || Math.min(drawing, previousDrawing) < .4) {
        journey.style.setProperty('--thread', staticView ? 1 : 1 - ease(clamp(drawing / .4)))
      }
      architecture.paint(drawing, flow)
    }

    const ready = centered && drawing === 1
    if (staticView || reset) caption = ready ? 1 : 0
    else caption = clamp(caption + (ready ? dt / 520 : -dt / 150))
    if (reset || caption !== previousCaption) {
      finale.classList.toggle('centered', caption > 0)
      finale.style.setProperty('--caption', ease(clamp(caption * 1.45)))
    }
    const complete = ready && flow === 1 && caption === 1
    const targetFill = staticView || !complete ? 0 : clamp((distance - centeredAt) / fillDistance)
    const previousFill = fill
    // Keep fast wheel bursts visible, and let reverse scrolling drain the button.
    const step = dt / 460
    fill = reset || !complete ? targetFill : fill + Math.max(-step, Math.min(step, targetFill - fill))
    if (reset || fill !== previousFill) workButton.style.setProperty('--fill', fill * 100 + '%')
    const filled = !reset && previousFill < 1 && fill === 1
    const animating = caption !== Number(ready) || fill !== targetFill
    return { animating, complete, filled }
  }

  return { measure, advance, paint }
}
