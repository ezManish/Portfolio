import { clamp, smooth, penStroke, connectLoops, measure } from '../shared/pen.js'

export function drawLanding(svg, reduced) {
  const art = svg.parentElement
  const note = art.querySelector('.note')
  if (reduced.matches) {
    note.hidden = false
    return
  }
  const jobs = []
  function stroke(node, start, duration, geometry, linear = false) {
    // Keep the original in layout for eye tracking and scroll-driven leg poses.
    node.style.visibility = 'hidden'
    const pen = node.cloneNode(false)
    pen.style.visibility = 'visible'
    let d = node.getAttribute('d')
    geometry ??= penStroke(d)
    jobs.push({ start, duration, paint(t) {
      if (t === 1) {
        pen.remove()
        node.style.removeProperty('visibility')
        return
      }
      const current = node.getAttribute('d')
      if (current !== d) {
        d = current
        geometry = penStroke(d)
      }
      const progress = linear ? t : .66 * t + .34 * smooth(t)
      pen.setAttribute('d', geometry.at(progress))
      pen.style.fillOpacity = smooth(clamp((t - .56) / .44))
      if (!pen.parentNode) node.before(pen)
    } })
  }

  stroke(art.querySelector('.left path'), 0, 545)
  const loops = connectLoops(svg.querySelectorAll('.ink path'))
  let distance = 0
  const lines = loops.map(({ node, route }) => {
    const geometry = measure(route)
    distance += geometry.total
    return { node, geometry, end: distance }
  })
  // Accelerate from the first deliberate loop into loose, quick scribbles.
  let time = 545
  for (const { node, geometry, end } of lines) {
    const next = 545 + 2550 * Math.pow(end / distance, .64)
    stroke(node, time, next - time, geometry, true)
    time = next
  }

  svg.querySelectorAll('.eyes path').forEach((eye, i) => stroke(eye, 2060 + i * 184, 240))
  svg.querySelectorAll('.pupils ellipse').forEach((pupil, i) => {
    const x = pupil.getAttribute('cx'), y = pupil.getAttribute('cy')
    pupil.style.visibility = 'hidden'
    jobs.push({ start: 2290 + i * 184, duration: 155, paint(t) {
      pupil.style.removeProperty('visibility')
      if (t === 1) pupil.removeAttribute('transform')
      else pupil.setAttribute('transform', 'translate(' + x + ' ' + y + ') scale(' +
        smooth(t) + ') translate(-' + x + ' -' + y + ')')
    } })
  })

  const shoes = svg.querySelectorAll('.shoe')
  svg.querySelectorAll('.legs path').forEach((leg, i) => {
    const start = 2820 + i * 420
    stroke(leg, start, 155)
    let cursor = start + 145
    shoes[i].querySelectorAll('path').forEach(path => {
      const geometry = penStroke(path.getAttribute('d'))
      const duration = 22 + geometry.total * .43
      stroke(path, cursor, duration, geometry)
      cursor += duration * .8
    })
  })
  const [ground, motion] = svg.querySelectorAll('.marks path')
  stroke(ground, 3650, 225)
  stroke(motion, 3810, 180)
  stroke(svg.querySelector('.rays'), 3060, 215)
  stroke(art.querySelector('.right path'), 3890, 520)

  const endTime = Math.max(...jobs.map(job => job.start + job.duration))
  let previous
  let elapsed = 0
  let completed = false

  function stepJobs(time) {
    for (let i = jobs.length - 1; i >= 0; i--) {
      const { start, duration, paint } = jobs[i]
      if (time < start) continue
      const progress = time >= start + duration ? 1 : (time - start) / duration
      paint(progress)
      if (progress === 1) jobs.splice(i, 1)
    }
    if (!jobs.length && !completed) {
      completed = true
      note.hidden = false
    }
  }

  function finish() {
    if (completed) return
    completed = true
    elapsed = endTime
    stepJobs(elapsed)
    note.hidden = false
  }

  if (reduced.matches || scrollY > 4) {
    finish()
    return
  }

  // Complete immediately if the browser restores scroll position on load/pageshow.
  const finishOnRestore = () => {
    if (scrollY > 4) finish()
  }
  window.addEventListener('load', finishOnRestore, { once: true })
  window.addEventListener('pageshow', finishOnRestore, { once: true })

  function frame(now) {
    if (completed) return
    const dt = Math.min(now - (previous ?? now), 64)
    previous = now
    if (reduced.matches || scrollY >= 24 || (dt === 0 && scrollY > 4)) {
      finish()
      return
    }
    const target = scrollY > 0 ? endTime : 0
    elapsed += dt / 1.12
    // Complete early scroll-start strokes quickly so .right meets #about with zero gap.
    elapsed += Math.max(0, target - elapsed) * (1 - Math.exp(-dt / 12))
    stepJobs(elapsed)
    if (!completed) requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
