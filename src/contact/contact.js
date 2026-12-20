import { clamp } from '../shared/pen.js'
import { docTop } from '../shared/layout.js'

const glyphs = {
  H: ['10001','10001','10001','11111','10001','10001','10001'],
  E: ['11111','10000','10000','11110','10000','10000','11111'],
  L: ['10000','10000','10000','10000','10000','10000','11111'],
  O: ['01110','10001','10001','10001','10001','10001','01110'],
  W: ['10001','10001','10001','10001','10101','10101','01010'],
  R: ['11110','10001','10001','11110','10100','10010','10001'],
  D: ['11110','10001','10001','10001','10001','10001','11110']
}

// A small gap between pixels keeps the terminal texture at any scale.
function lettering(word, top) {
  let path = ''
  for (const [index, letter] of [...word].entries()) {
    glyphs[letter].forEach((line, row) => {
      for (let col = 0; col < line.length; col++) {
        if (line[col] === '1') path += 'M' + (index * 7 + col) + ' ' + (top + row) + 'h.9v.9h-.9Z'
      }
    })
  }
  return path
}

// Generate a single, stable landscape on resize, never during scrolling.
function drawContact(scene) {
  const hills = scene.querySelector('.ascii-hills')
  const hello = scene.querySelector('.ascii-hello path')
  if (!hello.hasAttribute('d')) hello.setAttribute('d', lettering('HELLO', 0) + lettering('WORLD', 9))
  const style = getComputedStyle(hills)
  const cols = Math.ceil(hills.clientWidth / (parseFloat(style.fontSize) * .6)) + 1
  const rows = Math.ceil(hills.clientHeight / parseFloat(style.lineHeight))
  const size = cols + 'x' + rows
  if (hills.dataset.size === size) return
  hills.dataset.size = size
  const ramp = '  .,*/(((##%&&@'
  const lines = []
  for (let row = 0; row < rows; row++) {
    let line = ''
    for (let col = 0; col < cols; col++) {
      const x = col / cols
      const y = row / rows
      const ridge = .23 + .11 * Math.sin(6 * x) + .054 * Math.cos(17 * x) + .025 * Math.sin(34 * x)
      const density = (y - ridge) * 1.35 + .115 * Math.sin(36 * y + 6 * x) + .06 * Math.sin(17 * x + 8 * y)
      line += ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(ramp.length * density)))]
    }
    lines.push(line)
  }
  hills.textContent = lines.join('\n')
}

export function createContact(contactEl, workGallery, reduced) {
  const contactFrame = contactEl.querySelector('.contact-frame')
  const contactScene = contactEl.querySelector('.contact-scene')
  let contactTop, contactScrollTop, lastExit, lastHillOffset

  function measure(headerHeight, workTop) {
    lastExit = undefined
    contactEl.style.setProperty('--header-h', headerHeight + 'px')
    contactTop = docTop(contactEl)
    const contactTail = contactFrame.offsetHeight * .42
    drawContact(contactScene)
    contactEl.classList.toggle('short-screen', contactFrame.offsetHeight > innerHeight - headerHeight + 1)
    // The story temporarily clips the document before the footer.
    contactScrollTop = Math.max(workTop, contactTop + contactEl.offsetHeight - innerHeight)
    contactEl.style.scrollMarginTop = Math.min(0, contactTop - contactScrollTop) + 'px'
    return { contactTop, contactScrollTop, contactTail }
  }

  // Fade the last gallery row out before introducing the contact scene. Leave the form
  // stationary and interactive once the footer reaches the fixed header.
  function paint(headerHeight) {
    const progress = clamp((scrollY + innerHeight - contactTop) / Math.max(1, innerHeight - headerHeight))
    const exit = reduced.matches ? 1 : clamp((progress - .1) / .9)
    const remaining = clamp((contactScrollTop - scrollY) / Math.max(1, contactScrollTop - contactTop + headerHeight))
    const hillOffset = reduced.matches ? 0 : remaining * 32
    if (hillOffset !== lastHillOffset) {
      lastHillOffset = hillOffset
      contactEl.style.setProperty('--hill-offset', hillOffset + 'px')
    }
    const shrink = reduced.matches ? 0 : exit
    if (lastExit === exit) return
    lastExit = exit
    contactEl.style.setProperty('--work-exit', exit)
    workGallery.style.opacity = shrink ? 1 - shrink : ''
    workGallery.style.transform = shrink ? 'translateY(' + (shrink * 12) + 'vh) scale(' + (1 - shrink * .08) + ')' : ''
  }

  return { measure, paint }
}
