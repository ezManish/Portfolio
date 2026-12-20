import { projects, renderDetails } from './projects.js'

/** Initialize the project gallery grid, category filters, and preview modal. */
export function setupGallery(reduced, onLayout, onChange) {
  const dialog = document.querySelector('#project-preview')
  const backdrop = dialog.querySelector('.preview-backdrop')
  const closeButton = dialog.querySelector('.close')
  const article = dialog.querySelector('.case-study')
  const figure = dialog.querySelector('figure')
  let preview = figure.querySelector('img')
  const figcaption = dialog.querySelector('figcaption')
  const title = dialog.querySelector('figcaption strong')
  const discipline = dialog.querySelector('figcaption span')
  const details = document.querySelector('#project-details')
  const count = document.querySelector('#selected sup')
  const grid = document.querySelector('.gallery')
  const filters = document.querySelector('.filters')
  let visible, category
  let current, displayed, previewRequest = 0
  let pendingDetails = false
  let transition = Promise.resolve()
  let activeAnimations = [], hiddenCover = null, closing = false, runToken = 0

  function setHiddenCover(cover) {
    if (hiddenCover && hiddenCover !== cover) hiddenCover.style.visibility = ''
    hiddenCover = cover || null
    if (hiddenCover) hiddenCover.style.visibility = 'hidden'
  }

  function clearTransition({ cancel = true } = {}) {
    if (cancel) activeAnimations.forEach(anim => anim.cancel())
    activeAnimations = []
    preview.style.removeProperty('transform-origin')
    delete dialog.dataset.closing
    closing = false
    setHiddenCover(null)
  }

  function trackAnim(anim) {
    activeAnimations.push(anim)
  }

  function visibleCoverMetrics(cover) {
    if (!cover) return null
    const rect = cover.getBoundingClientRect()
    const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom || 0
    if (rect.width <= 0 || rect.height <= 0) return null
    if (rect.bottom <= headerBottom + 16 || rect.top >= innerHeight - 16) return null
    return {
      rect,
      radius: parseFloat(getComputedStyle(cover).borderTopLeftRadius) || 0
    }
  }

  function coverTransform(rect, restRect, targetRadius, divideByScale = true) {
    const dx = rect.left - restRect.left
    const dy = rect.top - restRect.top
    const sx = rect.width / restRect.width
    const sy = rect.height / restRect.height
    const radius = divideByScale && sx > 0 ? targetRadius / sx : targetRadius
    return {
      transform: `translate3d(${dx}px, ${dy}px, 0) scale(${sx}, ${sy})`,
      borderRadius: `${radius}px`
    }
  }

  function opacityOf(el) {
    const value = parseFloat(getComputedStyle(el).opacity)
    return Number.isFinite(value) ? value : 1
  }

  function animateOpen(sourceCover) {
    const token = runToken
    const from = visibleCoverMetrics(sourceCover)
    const to = preview.getBoundingClientRect()
    const easeFluid = 'cubic-bezier(.32, .08, .24, 1)'
    const easeOut = 'cubic-bezier(.22, 1, .36, 1)'

    if (from && to.width > 0 && to.height > 0) {
      const start = coverTransform(from.rect, to, from.radius)
      const toRadius = parseFloat(getComputedStyle(preview).borderTopLeftRadius) || 0

      setHiddenCover(sourceCover)
      preview.style.transformOrigin = '0 0'
      trackAnim(backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: easeOut }))
      trackAnim(preview.animate([
        start,
        { transform: 'translate3d(0, 0, 0) scale(1)', borderRadius: `${toRadius}px` }
      ], { duration: 520, easing: easeFluid }))
      for (const el of [figcaption, details]) {
        trackAnim(el.animate([
          { opacity: 0, transform: 'translate3d(0, 20px, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' }
        ], { duration: 300, delay: 240, easing: easeFluid, fill: 'backwards' }))
      }
      trackAnim(closeButton.animate([
        { opacity: 0, transform: 'scale(.88)' },
        { opacity: 1, transform: 'scale(1)' }
      ], { duration: 280, delay: 210, easing: easeFluid, fill: 'backwards' }))
    } else {
      trackAnim(backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: easeOut }))
      trackAnim(article.animate([
        { opacity: 0, transform: 'translate3d(0, 28px, 0) scale(.975)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }
      ], { duration: 480, easing: easeFluid }))
      trackAnim(closeButton.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 280, delay: 140, easing: easeFluid, fill: 'backwards'
      }))
    }

    transition = Promise.all(activeAnimations.map(anim => anim.finished.catch(() => {}))).then(() => {
      if (token === runToken && !closing) clearTransition({ cancel: false })
    })
  }

  function close() {
    if (!dialog.open || closing) return
    pendingDetails = false
    dialog.scrollTo({ top: dialog.scrollTop, behavior: 'instant' })
    if (reduced.matches) {
      dialog.close()
      return
    }
    const token = ++runToken
    previewRequest++
    dialog.querySelector('.previous-preview')?.remove()
    // Sample live mid-animation geometry before cancelling active open keyframes.
    const livePreview = preview.getBoundingClientRect()
    const livePreviewRadius = parseFloat(getComputedStyle(preview).borderTopLeftRadius) || 0
    const liveBackdropOpacity = opacityOf(backdrop)
    const liveCloseOpacity = opacityOf(closeButton)
    const liveCaptionOpacity = opacityOf(figcaption)
    const liveDetailsOpacity = opacityOf(details)
    const liveArticleOpacity = opacityOf(article)

    clearTransition()
    closing = true
    dialog.dataset.closing = ''

    // A navigation request may still be decoding when the preview closes.
    const targetCover = grid.children[visible.indexOf(displayed)]?.querySelector('.cover')
    const target = visibleCoverMetrics(targetCover)
    const restPreview = preview.getBoundingClientRect()
    const previewInView = restPreview.width > 0 && restPreview.height > 0 &&
      restPreview.bottom > 48 && restPreview.top < innerHeight
    const easeFluid = 'cubic-bezier(.32, .08, .24, 1)'
    const easeSoft = 'cubic-bezier(.37, 0, .63, 1)'

    if (target && previewInView) {
      setHiddenCover(targetCover)
      const start = coverTransform(livePreview, restPreview, livePreviewRadius, false)
      const end = coverTransform(target.rect, restPreview, target.radius)
      const veilDelay = liveCaptionOpacity > 0.05 ? 110 : 0

      preview.style.transformOrigin = '0 0'
      trackAnim(preview.animate([start, end], { duration: 480, easing: easeFluid, fill: 'forwards' }))
      trackAnim(closeButton.animate([
        { opacity: liveCloseOpacity, transform: 'scale(1)' },
        { opacity: 0, transform: 'scale(.88)' }
      ], { duration: 140, easing: easeSoft, fill: 'forwards' }))
      trackAnim(figcaption.animate([
        { opacity: liveCaptionOpacity, transform: 'translate3d(0, 0, 0)' },
        { opacity: 0, transform: 'translate3d(0, 10px, 0)' }
      ], { duration: 140, easing: easeSoft, fill: 'forwards' }))
      trackAnim(details.animate([
        { opacity: liveDetailsOpacity, transform: 'translate3d(0, 0, 0)' },
        { opacity: 0, transform: 'translate3d(0, 14px, 0)' }
      ], { duration: 150, easing: easeSoft, fill: 'forwards' }))
      trackAnim(backdrop.animate([
        { opacity: liveBackdropOpacity },
        { opacity: 0 }
      ], { duration: 360, delay: veilDelay, easing: easeSoft, fill: 'forwards' }))
    } else {
      trackAnim(closeButton.animate([
        { opacity: liveCloseOpacity },
        { opacity: 0 }
      ], { duration: 200, easing: easeSoft, fill: 'forwards' }))
      trackAnim(article.animate([
        { opacity: liveArticleOpacity, transform: 'translate3d(0, 0, 0) scale(1)' },
        { opacity: 0, transform: 'translate3d(0, 28px, 0) scale(.975)' }
      ], { duration: 380, easing: easeFluid, fill: 'forwards' }))
      trackAnim(backdrop.animate([
        { opacity: liveBackdropOpacity },
        { opacity: 0 }
      ], { duration: 380, easing: easeSoft, fill: 'forwards' }))
    }

    Promise.all(activeAnimations.map(anim => anim.finished.catch(() => {}))).then(() => {
      if (token === runToken) dialog.close()
    })
  }

  function updateProject(item) {
    displayed = item
    preview.alt = item.alt
    title.textContent = item.name
    discipline.textContent = item.discipline
    renderDetails(details, item)
    onChange()
  }

  async function crossfade(item, next) {
    const token = runToken
    const copy = [title.parentElement, details]
    const outgoing = preview
    // Keep the painted image on top of the decoded replacement. Only the
    // upper layer fades, so the background never shows through the covers.
    outgoing.className = 'previous-preview'
    outgoing.alt = ''
    outgoing.before(next)
    preview = next
    const fade = outgoing.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 400, easing: 'ease-in-out', fill: 'forwards'
    })
    const hide = copy.map(el => el.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: 140, easing: 'ease-in', fill: 'forwards'
    }))
    activeAnimations = [fade, ...hide]
    try {
      await Promise.all(hide.map(anim => anim.finished))
      if (token !== runToken || !dialog.open) return
      updateProject(item)
      hide.forEach(anim => anim.cancel())
      const reveal = copy.map(el => el.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 260, easing: 'ease-out'
      }))
      activeAnimations = [fade, ...reveal]
      await Promise.all(activeAnimations.map(anim => anim.finished))
    } catch (error) {
      if (error.name !== 'AbortError') throw error
    } finally {
      outgoing.remove()
      if (token === runToken) activeAnimations = []
    }
  }

  async function show(index, sourceButton) {
    if (closing && dialog.open) return
    pendingDetails = false
    const request = ++previewRequest
    const wasOpen = dialog.open
    const isRestoring = 'restored' in dialog.dataset || document.documentElement.classList.contains('restoring')
    current = (index + visible.length) % visible.length
    const sourceCover = !wasOpen && !reduced.matches && !isRestoring
      ? (sourceButton || grid.children[current])?.querySelector('.cover')
      : null

    const item = visible[current]
    if (wasOpen && !reduced.matches) {
      // Stop the previous project's Details scroll before loading a new cover.
      dialog.scrollTo({ top: dialog.scrollTop, behavior: 'instant' })
      dialog.setAttribute('aria-busy', 'true')
      const next = new Image()
      next.src = item.src
      // Rapid presses advance the requested index without tearing down an
      // in-flight transition. Only the latest request can start the next one.
      const ready = next.decode ? next.decode().catch(() => {}) : new Promise(resolve => {
        next.onload = next.onerror = resolve
      })
      await Promise.all([ready, transition])
      if (request !== previewRequest || !dialog.open || closing) return
      if (displayed !== item || !preview.naturalWidth) {
        if (figcaption.getBoundingClientRect().top < 0) {
          dialog.scrollTo({ top: 0, behavior: 'instant' })
        }
        transition = crossfade(item, next)
        await transition
      }
      if (request !== previewRequest || !dialog.open || closing) return
      dialog.removeAttribute('aria-busy')
      if (pendingDetails) readDetails()
      return
    }
    ++runToken
    clearTransition()
    dialog.removeAttribute('aria-busy')
    preview.decoding = 'sync'
    preview.src = item.src
    updateProject(item)
    if (!wasOpen) dialog.showModal()
    dialog.scrollTo({ top: 0, behavior: 'instant' })
    if (!wasOpen && !reduced.matches && !isRestoring) animateOpen(sourceCover)
  }

  dialog.onclose = () => {
    if (dialog.open) return
    ++runToken
    clearTransition()
    previewRequest++
    dialog.removeAttribute('aria-busy')
    displayed = null
    dialog.querySelector('.previous-preview')?.remove()
    details.replaceChildren()
  }
  dialog.oncancel = event => {
    event.preventDefault()
    close()
  }
  closeButton.onclick = close
  dialog.onclick = e => { if (e.target === dialog) close() }
  function readDetails() {
    if (closing || !dialog.open) return
    pendingDetails = dialog.hasAttribute('aria-busy')
    if (pendingDetails) return
    details.focus({ preventScroll: true })
    dialog.scrollTo({ top: details.offsetTop, behavior: reduced.matches ? 'instant' : 'smooth' })
  }
  dialog.querySelector('.read-project').onclick = readDetails
  dialog.querySelector('.prev-project').onclick = () => { if (!closing) show(current - 1) }
  dialog.querySelector('.next-project').onclick = () => { if (!closing) show(current + 1) }
  dialog.onkeydown = e => {
    e.stopPropagation()
    if (closing || e.altKey || e.metaKey || e.ctrlKey) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      show(current + (e.key === 'ArrowLeft' ? -1 : 1))
    }
  }

  let swipeStart
  figure.ontouchstart = e => { swipeStart = e.target === preview && !closing && e.touches.length === 1 ? e.touches[0] : null }
  figure.ontouchcancel = () => { swipeStart = null }
  figure.ontouchend = e => {
    if (!swipeStart || closing) return
    const end = e.changedTouches[0]
    const delta = swipeStart.clientX - end.clientX
    if (Math.abs(delta) > Math.max(50, Math.abs(swipeStart.clientY - end.clientY))) show(current + Math.sign(delta))
    swipeStart = null
  }

  function render(value) {
    const choice = [...filters.children].find(button => button.textContent.trim() === value) || filters.firstElementChild
    category = choice.textContent.trim()
    for (const button of filters.children) button.setAttribute('aria-pressed', button === choice)
    visible = projects.filter(p => category === 'all' || p.category === category)
    count.textContent = String(visible.length).padStart(2, '0')
    grid.replaceChildren(...visible.map((item, i) => {
      const button = document.createElement('button')
      button.className = reduced.matches ? 'project' : 'project is-pending'
      button.setAttribute('aria-haspopup', 'dialog')
      button.innerHTML = `
        <span class="cover"><img loading="lazy" decoding="async" src="${item.src}" alt="${item.alt}"><i aria-hidden="true">view</i></span>
        <span class="caption">${item.name} <small>${item.discipline}</small></span>`
      button.onclick = () => show(i, button)
      const cover = button.firstElementChild
      cover.onpointermove = e => {
        const bounds = cover.getBoundingClientRect()
        cover.style.setProperty('--x', e.clientX - bounds.left + 'px')
        cover.style.setProperty('--y', e.clientY - bounds.top + 'px')
      }
      return button
    }))
  }

  filters.onclick = event => {
    const choice = event.target.closest('button')
    if (!choice || choice.getAttribute('aria-pressed') === 'true') return
    render(choice.textContent.trim())
    onLayout(true)
  }
  return {
    filter(value = 'all') {
      if (category !== value) render(value)
    },
    snapshot() {
      const screens = [...details.querySelectorAll('.screen-picker button')]
      return {
        category,
        project: dialog.open ? displayed?.id : null,
        screen: screens.findIndex(button => button.matches('[aria-pressed=true]'))
      }
    },
    restorePreview({ project, screen }) {
      const index = visible.findIndex(item => item.id === project || item.name === project)
      if (index < 0) return
      show(index)
      details.querySelectorAll('.screen-picker button')[screen]?.click()
    }
  }
}
