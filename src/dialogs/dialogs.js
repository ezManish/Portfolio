import { setupBadges } from './badges.js'

function connectDialog(trigger, dialog, reduced, { fadeOnly = false } = {}) {
  let animation
  const hidden = fadeOnly ? { opacity: 0 } : { opacity: 0, transform: 'scale(1.015)' }
  const visible = fadeOnly ? { opacity: 1 } : { opacity: 1, transform: 'scale(1)' }
  function reset() {
    animation?.cancel()
    animation = null
    delete dialog.dataset.closing
  }
  dialog.addEventListener('beforetoggle', event => {
    if (event.newState === 'closed') reset()
  })
  trigger.onclick = event => {
    event.preventDefault()
    if (dialog.open) return
    dialog.showModal()
    dialog.scrollTop = 0
    if (reduced.matches) return
    animation = dialog.animate([hidden, visible], {
      duration: fadeOnly ? 300 : 580,
      easing: fadeOnly ? 'ease-out' : 'cubic-bezier(.36,.02,.34,1)',
      fill: 'both'
    })
  }

  function close() {
    if (!dialog.open || dialog.hasAttribute('data-closing')) return
    if (reduced.matches) return dialog.close()
    // Capture the displayed frame before replacing an interrupted entrance.
    // Restored dialogs have no entrance animation, but still need an exit.
    const style = getComputedStyle(dialog)
    const opacity = Number(style.opacity)
    if (!opacity) return dialog.close()
    const from = fadeOnly ? { opacity } : { opacity, transform: style.transform }
    dialog.dataset.closing = ''
    animation?.cancel()
    const closing = dialog.animate([from, hidden], {
      duration: (fadeOnly ? 220 : 480) * opacity,
      easing: 'ease-in-out', fill: 'both'
    })
    animation = closing
    closing.onfinish = () => {
      if (animation === closing && dialog.open) dialog.close()
    }
  }

  dialog.querySelector('button[type="button"]').onclick = close
  dialog.onkeydown = event => event.stopPropagation()
  dialog.oncancel = event => {
    event.preventDefault()
    close()
  }
  dialog.onclose = () => {
    if (!dialog.open) reset()
  }
  return close
}

function setupTechDeck(dialog) {
  const deck = dialog.querySelector('.tech-deck')
  const cards = [...deck.querySelectorAll('button')]
  const idle = deck.querySelector('[data-initial]') ?? cards[0]
  let opened

  function pick(card = idle) {
    for (const button of cards) button.classList.toggle('picked', button === card)
  }

  function open(card) {
    opened?.setAttribute('aria-pressed', 'false')
    opened = card
    opened?.setAttribute('aria-pressed', 'true')
    deck.classList.toggle('expanded', !!opened)
    pick(card || idle)
  }

  cards.forEach((card, index) => {
    const position = index / (cards.length - 1)
    card.parentElement.style.setProperty('--position', position)
    card.parentElement.style.setProperty('--layer', cards.length - index)
    card.onpointerenter = event => {
      if (!opened && event.pointerType !== 'touch') pick(card)
    }
    card.onfocus = () => {
      if (opened && opened !== card) open()
      pick(card)
    }
    card.onclick = () => {
      if (opened !== card) return open(card)
      open()
      pick(card)
    }
    card.onkeydown = event => {
      const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
      if (!direction) return
      event.preventDefault()
      const next = cards[(index + direction + cards.length) % cards.length]
      if (opened) open(next)
      next.focus({ preventScroll: true })
    }
  })
  deck.onpointerleave = () => {
    if (!opened) pick(deck.querySelector(':focus-visible') || idle)
  }
  dialog.addEventListener('click', event => {
    if (opened && !event.target.closest('.tech-deck button')) open()
  })
  dialog.addEventListener('keydown', event => {
    if (opened && event.key === 'Escape') {
      event.preventDefault()
      open()
      pick(deck.querySelector(':focus') || idle)
    }
  })
  dialog.addEventListener('close', () => { if (!dialog.open) open() })
  pick()
  return { current: () => cards.indexOf(opened), restore: index => open(cards[index]) }
}

export function setupDialogs(reduced) {
  const portrait = document.querySelector('.profile-photo img')
  const showPortrait = () => portrait.parentElement.classList.add('ready')
  if (portrait.complete && portrait.naturalWidth) showPortrait()
  else portrait.addEventListener('load', showPortrait, { once: true })
  const profileDialog = document.querySelector('#profile')
  const resumeLink = profileDialog.querySelector('.profile-links a[href$="Manish-Kumar-Resume.pdf"]')
  if (resumeLink) resumeLink.href = new URL('../../assets/Manish-Kumar-Resume.pdf', import.meta.url).href
  connectDialog(document.querySelector('#open-profile'), profileDialog, reduced)
  const certificate = document.querySelector('#certificate')
  const image = certificate.querySelector('img')
  // Leave the full-resolution image lazy until About is first visited.
  profileDialog.addEventListener('beforetoggle', () => {
    image.loading = 'eager'
    if (!image.decode) return
    image.classList.add('decoding')
    const reveal = () => image.classList.remove('decoding')
    image.decode().then(reveal, reveal)
  }, { once: true })
  const closeCertificate = connectDialog(document.querySelector('#open-certificate'), certificate, reduced, { fadeOnly: true })
  certificate.onclick = event => {
    if (event.target === certificate) closeCertificate()
  }
  const tech = setupTechDeck(profileDialog)
  const badges = setupBadges(profileDialog, reduced)
  return {
    snapshot: () => ({ tech: tech.current(), badge: badges?.current() }),
    restore(state) {
      tech.restore(state.tech)
      badges?.restore(state.badge)
    }
  }
}
