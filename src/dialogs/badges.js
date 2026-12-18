const SLOTS = [
  { x: 0,  y: 0,  r: -6, s: 1,    z: 5, shadow: '0 22px 44px -14px rgba(22, 21, 19, .38)' },
  { x: 22, y: 4,  r: 2,  s: .96,  z: 4, shadow: '0 14px 30px -10px rgba(22, 21, 19, .26)' },
  { x: 42, y: 9,  r: 9,  s: .92,  z: 3, shadow: '0 10px 22px -10px rgba(22, 21, 19, .18)' },
  { x: 58, y: 15, r: 15, s: .88,  z: 2, shadow: '0 8px 18px -10px rgba(22, 21, 19, .14)' },
  { x: 72, y: 21, r: 20, s: .84,  z: 1, shadow: '0 6px 14px -10px rgba(22, 21, 19, .10)' }
]

const toTransform = ({ x, y, r, s }) => `translate(${x}px, ${y}px) rotate(${r}deg) scale(${s})`

function applyRest(card, slotIndex) {
  const slot = SLOTS[slotIndex]
  card.dataset.slot = String(slotIndex)
  card.style.transform = toTransform(slot)
  card.style.zIndex = String(slot.z)
  card.style.setProperty('--card-shadow', slot.shadow)
  card.setAttribute('aria-hidden', slotIndex === 0 ? 'false' : 'true')
}

export function setupBadges(dialog, reduced) {
  const section = dialog?.querySelector('.profile-badges')
  const deck = section?.querySelector('.badge-deck')
  if (!deck) return

  const cards = [...deck.querySelectorAll('.badge-card')]
  const info = section.querySelector('.badge-info')
  const countNum = section.querySelector('.badge-count b')
  const heading = section.querySelector('.badge-heading')
  const subtitle = section.querySelector('.badge-sub')
  const dotsWrap = section.querySelector('.badge-dots')
  const nextBtn = section.querySelector('.badge-next')
  const total = cards.length

  dotsWrap.replaceChildren(...cards.map((card, i) => {
    const dot = document.createElement('button')
    dot.type = 'button'
    dot.setAttribute('aria-label', `Show badge ${i + 1}: ${card.dataset.title}`)
    dot.onclick = event => {
      event.stopPropagation()
      goTo(i)
    }
    return dot
  }))
  const dots = [...dotsWrap.children]

  let current = 0
  let animations = []
  let swapTimer
  let queued = null
  const duration = 720
  const slotOf = index => (index - current + total) % total

  function updateInfo() {
    const { title, sub } = cards[current].dataset
    countNum.textContent = String(current + 1).padStart(2, '0')
    heading.textContent = title
    subtitle.textContent = sub
    dots.forEach((dot, i) => dot.setAttribute('aria-current', String(i === current)))
    info.classList.remove('swapping')
  }

  function settle() {
    clearTimeout(swapTimer)
    animations.forEach(animation => animation.cancel())
    animations = []
    queued = null
    cards.forEach((card, index) => applyRest(card, slotOf(index)))
    updateInfo()
  }

  function goTo(index) {
    if (!dialog.open) return
    if (animations.length) {
      queued = index
      return
    }
    if (index === current) return
    const previous = current
    current = index
    if (reduced.matches) return settle()

    const reach = -Math.min(deck.clientWidth * .52, deck.getBoundingClientRect().left * .8)
    info.classList.add('swapping')
    swapTimer = setTimeout(updateInfo, 190)

    // Animate from the displayed stack, including jumps between nonadjacent dots.
    animations = cards.map((card, i) => {
      const from = SLOTS[Number(card.dataset.slot)]
      const to = SLOTS[slotOf(i)]
      const first = { transform: toTransform(from), zIndex: from.z }
      const last = { transform: toTransform(to), zIndex: to.z }
      if (i !== previous) {
        return card.animate([first, last], {
          delay: 90, duration: duration - 90, fill: 'both',
          easing: 'cubic-bezier(.24,.78,.24,1)'
        })
      }
      // Change stacking order only while the departing face is transparent.
      const turn = toTransform({ x: reach, y: 22, r: -18, s: .95 })
      return card.animate([
        { ...first, opacity: 1, easing: 'cubic-bezier(.35,0,.32,1)' },
        { offset: .4, transform: turn, opacity: 0, zIndex: from.z },
        { offset: .4, transform: turn, opacity: 0, zIndex: to.z, easing: 'cubic-bezier(.22,.75,.28,1)' },
        { ...last, opacity: 1 }
      ], { duration, fill: 'both' })
    })
    const running = animations
    Promise.all(running.map(a => a.finished)).then(() => {
      if (running !== animations) return
      const next = queued
      settle()
      if (next !== null) goTo(next)
    }, () => {
      if (running === animations) settle()
    })
  }

  const next = () => goTo((current + 1) % total)
  deck.onclick = nextBtn.onclick = next
  deck.onkeydown = event => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    if (!event.repeat) next()
  }

  dialog.addEventListener('close', settle)
  reduced.addEventListener('change', settle)
  settle()
  return {
    current: () => current,
    restore(index) {
      current = cards[index] ? index : 0
      settle()
    }
  }
}
