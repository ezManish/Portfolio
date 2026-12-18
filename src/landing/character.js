import { drawLanding } from './landing.js'

// Closed cubic ink loops. Seeded so each stroke retraces the same line on rewind.
function tangle() {
  let seed = 746
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const point = (p, a, b) => p.map((v, i) =>
    (v + (a[i] - b[i]) * 0.17).toFixed(1)).join(' ')

  return Array.from({ length: 46 }, (_, n) => {
    const theta = random() * Math.PI
    const size = n < 30 ? .79 + random() * .32 : .4 + random() * .45
    const width = .13 + random() * .68
    const dx = (random() - .5) * 64
    const dy = (random() - .5) * 45
    const pts = Array.from({ length: 12 }, (_, i) => {
      const angle = i * Math.PI / 6
      const x = Math.cos(angle) * size + (random() - .5) * .13
      const y = Math.sin(angle) * width + Math.cos(2 * angle + n) * .14 + (random() - .5) * .12
      return [
        300 + dx + 198 * (x * Math.cos(theta) - y * Math.sin(theta)),
        195 + dy + 148 * (x * Math.sin(theta) + y * Math.cos(theta))
      ]
    })
    let d = 'M' + point(pts[0], pts[0], pts[0])
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % 12]
      d += 'C' + point(p, q, pts[(i + 11) % 12]) + ' ' +
        point(q, p, pts[(i + 2) % 12]) + ' ' + point(q, q, q)
    })
    return '<path d="' + d + '" stroke-width="' + (2.6 + random() * 1.9) + '"/>'
  }).join('')
}

const sneaker = `
  <path fill="var(--paper)" d="M-14-27l29 1 1 27-33-1z"/>
  <path stroke="var(--red)" stroke-width="3" d="M-13-20l27 1m-27 6 27 1"/>
  <path fill="var(--red)" d="M-23-3Q-9 3 11-2L16-9Q21-12 24-6C45 17 77 8 80 33L78 42Q31 53-30 43Q-35 21-23-3Z"/>
  <path fill="var(--paper)" d="M49 10Q74 10 80 29L79 36 41 35Q38 21 49 10Z"/>
  <path d="M-28 9Q-10 13-11 34M-19 1Q-14 7 10 4" stroke-width="2.3"/>
  <path stroke-width="7" d="M20 2l-6 8m16-2-7 9m16-5-6 9"/>
  <path stroke-width="4" stroke="var(--paper)" d="M20 2l-6 8m16-2-7 9m16-5-6 9"/>
  <path fill="var(--paper)" d="M-31 31Q37 38 79 28Q85 33 80 42C68 50-26 48-32 44Q-36 38-31 31Z"/>
  <path d="M-31 38Q38 45 81 35" stroke-width="2"/>
  <path d="M15-5C-8-29 22-31 19-5C37-35 54-5 20-4Q42-7 47 4M19-6Q20-22 5-27" stroke-width="3.2"/>
`

export function makeCharacter(svg, reduce) {
  svg.innerHTML = `
    <g class="marks" stroke-width="2.1">
      <path d="M158 474Q260 467 446 472L250 476L395 478M420 477l47-2M127 476l16-1"/>
      <path d="M122 376l-32 6m31 6-20 8m35 4-13 8M454 386l23-12m-18 20 26-3" stroke-width="3.5"/>
    </g>
    <g class="legs" stroke-width="8"><path/><path/></g>
    <g stroke-width="4"><g class="shoe">${sneaker}</g><g class="shoe">${sneaker}</g></g>
    <g class="ink">${tangle()}</g>
    <g class="eyes" stroke-width="4.5" fill="#fffefa">
      <path d="M322 189C321 249 254 256 254 190C254 120 323 119 322 189Z"/>
      <path d="M388 186C385 249 320 250 321 189C322 121 392 116 388 186Z"/>
      <g class="pupils" fill="currentColor" stroke="none">
        <ellipse cx="288" cy="190" rx="13" ry="24"/>
        <ellipse cx="355" cy="187" rx="13" ry="24"/>
      </g>
    </g>
    <path class="rays" d="M107 96 77 79M133 73l-23-35M159 58l-7-29"
      stroke="var(--red)" stroke-width="6"/>
  `
  const legs = svg.querySelectorAll('.legs path')
  const shoes = svg.querySelectorAll('.shoe')
  const pupils = svg.querySelector('.pupils')
  const eyes = svg.querySelector('.eyes')
  let eyeFrame
  window.addEventListener('pointermove', e => {
    if (reduce.matches || e.clientX < 0 || scrollY > innerWidth) return
    cancelAnimationFrame(eyeFrame)
    eyeFrame = requestAnimationFrame(() => followPointer(e))
  }, { passive: true })

  function followPointer(e) {
    const rect = eyes.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    const length = Math.hypot(x, y, 75)
    pupils.style.transform = 'translate(' + 15*x/length + 'px,' + 15*y/length + 'px)'
  }

  const walk = distance => {
    const phase = distance / 62
    legs.forEach((leg, i) => {
      const t = phase + Math.PI * i
      const stride = Math.cos(t)
      const step = Math.sin(t)
      // Ease each foot through ground contact while keeping the full stride.
      const lift = Math.max(0, step) ** 1.5
      const hip = i ? 339 : 260
      const x = 294 - 113 * stride
      const y = 403 - 14 * stride - lift * 34 + 16 * Math.max(0, -step) ** 1.5
      const angle = 13 + 37 * stride - lift * 11
      leg.setAttribute('d', `M${hip} 288 Q${(hip+x)/2 + 6 + lift*107} ${354 - lift*20} ${x} ${y}`)
      shoes[i].setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`)
    })
  }
  walk(0)
  drawLanding(svg, reduce)
  return walk
}
