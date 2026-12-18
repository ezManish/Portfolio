import { createContact } from './contact/contact.js'
import { setupContact } from './contact/form.js'
import { createCardMotion } from './projects/card-motion.js'
import { docTop } from './shared/layout.js'
import { createNavScroll, createWorkScroll } from './navigation/scroll.js'
import { loadEntry, saveEntry } from './navigation/history.js'
import { positionAt, resolvePosition } from './navigation/position.js'
import { makeCharacter } from './landing/character.js'
import { clamp } from './shared/pen.js'
import { setupSketch } from './sketch/sketch.js'
import { createStory } from './story/story.js'
import { setupGallery } from './projects/gallery.js'
import { createWorkIntro } from './projects/work-intro.js'
import { setupDialogs } from './dialogs/dialogs.js'

const $ = selector => document.querySelector(selector)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const walk = makeCharacter($('#character'), reduced)
const sketch = setupSketch()
const track = $('.track')
const profile = $('#profile')
const workSection = $('#work')
const stageEl = track.parentElement
const story = createStory(track)
const workIntro = createWorkIntro()
const header = $('header')
const finale = $('.finale')
const contactEl = $('#contact')
const workGallery = $('#work .gallery')
const cards = createCardMotion(workGallery, reduced, workIntro)
const contact = createContact(contactEl, workGallery, reduced)
let span, width, stageHeight, workTop, contactTop, contactScrollTop, headerHeight, travel, aboutTop
let frame, previous, painted, aim = 0, distance = 0
let finaleTop, lastScroll, allowFill, releaseAt = 0, lastHeld = -Infinity
let workIntroPlayed = false, returnToFinale = false, autoTarget = null
let returningHome = false, returningToFinale = false, returnRunId = 0, returnAnims = [], enterLockY = 0
let contactTail = 0

const scrollBlocked = () => reduced.matches || returningHome || workIntro.isActive()
const navScroll = createNavScroll(scrollBlocked, () => { autoTarget = null })
const workScroll = createWorkScroll(scrollBlocked)

function resetStage() {
  stageEl.style.removeProperty('transform')
  stageEl.classList.remove('returning')
}

function measureSections(staggerProjects = false) {
  headerHeight = header.offsetHeight
  workTop = docTop(workSection)
  const metrics = contact.measure(headerHeight, workTop)
  contactTop = metrics.contactTop
  contactScrollTop = metrics.contactScrollTop
  contactTail = metrics.contactTail
  cards.measure(stageHeight, workTop, staggerProjects)
}

function measure() {
  workScroll.stop()
  width = track.clientWidth
  stageHeight = reduced.matches ? innerHeight : stageEl.offsetHeight
  const layout = story.measure(width, reduced.matches)
  travel = layout.travel
  const pace = 1.15 * Math.max(1, .76 * stageHeight / width)
  span = Math.round(travel * pace)
  // Stop just below the fill threshold to account for fractional scroll pixels.
  finaleTop = Math.floor(layout.centeredAt * span / travel) - 1
  $('#home').style.height = reduced.matches ? '' : 'calc(100svh + ' + span + 'px)'
  aboutTop = reduced.matches ? docTop($('#about')) : Math.round($('#about').offsetLeft * span / travel)
  measureSections()
}

function syncScroll() {
  lastScroll = scrollY
  previous = undefined
  painted = undefined
  render(performance.now())
}

function offset() {
  return reduced.matches ? 0 : clamp(scrollY / span) * travel
}

function render(now) {
  cancelAnimationFrame(frame)
  frame = 0
  if (returningHome || (workIntro.isActive() && !workIntro.isLeaving())) return
  const target = offset()
  // Two-stage critically smooth follow-through so discrete wheel ticks draw continuously
  // and gently glide a little further after the user pauses scrolling.
  const elapsed = Math.min(Math.max(0, now - (previous ?? now - 16)), 48)
  // The sticky story is completely occluded in Work. Finish its pose once.
  const offstage = !reduced.matches && scrollY >= workTop
  const resetPose = painted === undefined || (offstage && painted !== target)
  if (resetPose) {
    aim = distance = target
  } else {
    aim = Math.abs(target - aim) < .1 ? target : target - (target - aim) * Math.exp(-elapsed / 120)
    distance = Math.abs(aim - distance) < .15 && Math.abs(target - aim) < .1
      ? target
      : aim - (aim - distance) * Math.exp(-elapsed / 185)
  }
  previous = now
  const atFinale = !reduced.matches && scrollY >= finaleTop - 1 && scrollY < workTop
  const { animating, complete, filled } = offstage && !resetPose
    ? { animating: false, complete: true, filled: false }
    : story.paint(distance, elapsed, resetPose)
  if (!allowFill && complete && scrollY >= finaleTop - 1) {
    allowFill = true
    releaseAt = now + 240
  }
  if (filled && atFinale && autoTarget === null && !workIntroPlayed && !workIntro.isActive()) enterWork(true)
  if (painted !== distance) {
    if (distance <= width || painted === undefined || painted < width) walk(Math.min(distance, width))
    painted = distance
  }
  // Clear the final copy before the fixed navigation crosses it.
  if (!reduced.matches && scrollY > span) {
    const fadeDistance = (workTop - span) * .22
    const space = workTop - scrollY - headerHeight
    finale.style.opacity = clamp(space / fadeDistance - 1)
  } else if (finale.style.opacity) {
    finale.style.removeProperty('opacity')
  }
  const headerY = scrollY + headerHeight * .58
  if (!workIntro.isActive()) {
    const atContact = scrollY + headerHeight >= contactTop - 1
    header.classList.toggle('dark', headerY >= workTop && !atContact)
    header.classList.toggle('at-contact', atContact)
    contactEl.classList.toggle('arrived', atContact)
  }
  contact.paint(headerHeight)
  updateActive()
  if (scrollY >= workTop - stageHeight) cards.sync()
  if (!workIntro.isActive() && (aim !== target || distance !== target || animating)) frame = requestAnimationFrame(render)
}

function cancelReturnHome(keepStage = false) {
  if (!returningHome) return
  returnRunId++
  returnAnims.forEach(anim => anim.cancel())
  returnAnims = []
  document.body.classList.remove('home-returning')
  workIntro.cancel()
  returningHome = false
  returningToFinale = false
  if (keepStage) return
  resetStage()
  painted = undefined
  render(performance.now())
}

function stopTransitions() {
  clearAutoTarget()
  workScroll.stop()
  if (returningHome) return cancelReturnHome()
  if (!workIntro.isActive()) return workIntro.cancel()
  if (!workIntro.isCovered()) workIntroPlayed = scrollY >= workTop
  workIntro.cancel()
  resetStage()
  syncScroll()
}

async function returnHome({ fromScroll = false } = {}) {
  workScroll.stop()
  const toFinale = fromScroll && returnToFinale
  const targetTop = toFinale ? layout.finale : 0
  if (returningHome) return
  const frozen = workIntro.freeze()
  if (!frozen && scrollY <= span + 2) {
    window.scrollTo({ top: targetTop, behavior: 'smooth' })
    return
  }
  stageEl.classList.add('returning')
  const dist = stageEl.offsetHeight
  if (fromScroll) {
    const returnFloor = workTop - Math.min(120, innerHeight * .15)
    if (scrollY < returnFloor) window.scrollTo({ top: returnFloor, behavior: 'instant' })
  }
  const rootOffset = frozen?.rootOffset ?? 0
  const gap = frozen ? (frozen.covered ? 0 : rootOffset) : Math.max(0, Math.min(dist, workTop - scrollY))
  const move = dist - gap
  if (frozen && !frozen.covered && move < 12 && scrollY <= span + 2) {
    workIntro.cancel()
    resetStage()
    window.scrollTo({ top: targetTop, behavior: 'smooth' })
    return
  }
  const id = ++returnRunId
  returningHome = true
  returningToFinale = toFinale
  cancelAnimationFrame(frame)
  frame = 0
  sketch.close()
  workIntroPlayed = false
  allowFill = toFinale
  releaseAt = 0
  lastHeld = -Infinity
  autoTarget = null

  const workIntroEl = $('#work-intro')
  const pushTargets = [workSection, contactEl, workIntroEl].filter(el => el && !el.hidden)
  const easing = 'cubic-bezier(.22, .72, .26, 1)'
  const targetDist = toFinale ? clamp(finaleTop / span) * travel : 0

  aim = distance = targetDist
  painted = undefined
  walk(Math.min(targetDist, width))
  story.paint(targetDist, 0, true)
  finale.style.removeProperty('opacity')

  const duration = Math.round(Math.max(380, Math.min(580, 260 + move * .34)))

  stageEl.style.transform = `translateY(${-move}px)`
  document.body.classList.add('home-returning')
  await new Promise(resolve => requestAnimationFrame(resolve))
  if (id !== returnRunId) return

  header.classList.remove('dark', 'at-contact')
  contactEl.classList.remove('arrived')
  stageEl.style.removeProperty('transform')

  try {
    const stageAnim = stageEl.animate([
      { transform: `translateY(${-move}px)` },
      { transform: 'translateY(0)' }
    ], { duration, easing, fill: 'both' })
    returnAnims = [stageAnim]

    for (const el of pushTargets) {
      const startY = el === workIntroEl ? rootOffset : 0
      if (el === workIntroEl && rootOffset) el.style.removeProperty('transform')
      returnAnims.push(el.animate([
        { transform: `translateY(${startY}px)` },
        { transform: `translateY(${startY + move}px)` }
      ], { duration, easing, fill: 'both' }))
    }

    await Promise.all(returnAnims.map(a => a.finished))
    if (id !== returnRunId) return

    document.body.classList.remove('home-returning')
    window.scrollTo({ top: targetTop, behavior: 'instant' })
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    if (id !== returnRunId) return

    workIntro.cancel()
    resetStage()
    returnAnims.forEach(a => a.cancel())
    returnAnims = []
    returningHome = false
    returningToFinale = false
    returnToFinale = false
    allowFill = toFinale
    releaseAt = 0
    lastHeld = -Infinity
    syncScroll()
    if (fromScroll) syncSectionHash()
  } catch (error) {
    if (error?.name !== 'AbortError') throw error
  }
}

function resetWorkScroll() {
  allowFill = true
  releaseAt = 0
  lastHeld = -Infinity
  autoTarget = null
}

function jumpToWork() {
  resetWorkScroll()
  window.scrollTo({ top: workTop, behavior: 'instant' })
  syncScroll()
}

function enterWork(fromFinale = false) {
  clearAutoTarget()
  workScroll.stop()
  if (workIntro.isActive() && !returningHome) return
  let resumeOffset = null
  const keepFinaleReturn = returningHome && returningToFinale
  if (returningHome) {
    resumeOffset = Math.max(0, Math.min(stageEl.offsetHeight, Math.round(stageEl.getBoundingClientRect().bottom)))
    cancelReturnHome(true)
  }
  workIntroPlayed = true
  returnToFinale = fromFinale || keepFinaleReturn
  sketch.close()
  if (reduced.matches) {
    if (resumeOffset !== null) resetStage()
    return jumpToWork()
  }
  cards.arm()
  resetWorkScroll()
  const fromHome = scrollY <= span + 2
  const fromGap = scrollY > span + 2 && scrollY < workTop
  const slideEl = resumeOffset !== null || fromHome ? stageEl : fromGap ? $('#home') : null
  const startOffset = resumeOffset ?? (fromHome ? innerHeight : fromGap ? workTop - scrollY : 0)
  const stageStartY = resumeOffset !== null ? resumeOffset - stageEl.offsetHeight : 0
  enterLockY = scrollY
  workIntro.play(() => {
    if (resumeOffset !== null) resetStage()
    jumpToWork()
  }, {
    slideEl,
    startOffset,
    stageStartY,
    onHeaderDark: () => header.classList.add('dark'),
    onDone: () => {
      painted = undefined
      render(performance.now())
      if (fromFinale) syncSectionHash()
    }
  })
}

// Explicit Contact navigation owns the page scroll until another route is chosen.
// Ordinary scrolling into the footer remains reversible.
let contactLocked = false
function lockContact(locked) {
  contactLocked = locked
  document.documentElement.classList.toggle('contact-locked', locked)
  $('main').inert = locked
}

function clearAutoTarget() {
  if (autoTarget !== null && !navScroll.active()) window.scrollTo({ top: scrollY, behavior: 'instant' })
  autoTarget = null
  navScroll.stop()
}
window.addEventListener('wheel', event => {
  if (contactLocked) return
  clearAutoTarget()
  workScroll.wheel(event, workTop)
}, { passive: false })
function interruptScroll() {
  if (contactLocked) return
  clearAutoTarget()
  workScroll.stop()
}
window.addEventListener('touchstart', interruptScroll, { passive: true })
window.addEventListener('pointerdown', interruptScroll, { passive: true })
window.addEventListener('keydown', event => {
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) interruptScroll()
})

window.addEventListener('scroll', () => {
  workScroll.sync()
  // Discard the arrival gesture, including its momentum, before counting new scroll.
  if (!reduced.matches && !returningHome) {
    const now = performance.now()
    if (!navScroll.active() && autoTarget !== null && Math.abs(scrollY - autoTarget) < 2) autoTarget = null
    const returnTrigger = workTop - Math.min(120, innerHeight * .15)
    if (workIntro.isActive()) {
      if (!workIntro.isCovered()) {
        if (scrollY !== enterLockY) {
          window.scrollTo({ top: enterLockY, behavior: 'instant' })
          lastScroll = enterLockY
        }
        return
      }
      if (!workIntro.isLeaving() && scrollY > workTop) {
        window.scrollTo({ top: workTop, behavior: 'instant' })
        lastScroll = workTop
        return
      }
    }
    if (
      workIntroPlayed &&
      autoTarget === null &&
      scrollY < lastScroll &&
      scrollY <= returnTrigger
    ) {
      returnHome({ fromScroll: true })
      return
    }
    if (!workIntro.isActive() && scrollY < finaleTop - 1 && scrollY < lastScroll) {
      allowFill = false
      lastHeld = -Infinity
      workIntroPlayed = false
      returnToFinale = false
    }
    if (scrollY >= workTop) {
      allowFill = true
      if (scrollY >= contactBoundary() || autoTarget === contactScrollTop) workIntroPlayed = true
    }
    const momentum = now < releaseAt && now - lastHeld < 120
    if (autoTarget === null && scrollY > lastScroll && scrollY > finaleTop + 1 && scrollY < workTop && (!allowFill || momentum)) {
      lastHeld = now
      window.scrollTo({ top: finaleTop, behavior: 'instant' })
      lastScroll = finaleTop
    } else {
      // A large wheel step can overshoot the fill by a few pixels, leaving a
      // sliver of Work on screen while the button is still finishing.
      const workTrigger = span + (workTop - span) * .55
      if (!workIntroPlayed && autoTarget === null && scrollY > lastScroll && scrollY > span && scrollY < workTrigger) {
        window.scrollTo({ top: span, behavior: 'instant' })
      }
      if (
        !workIntroPlayed &&
        autoTarget !== contactScrollTop &&
        scrollY > lastScroll &&
        scrollY >= workTrigger &&
        scrollY < contactBoundary()
      ) {
        enterWork(true)
      }
      lastScroll = scrollY
    }
  }
  if (reduced.matches) lastScroll = scrollY
  if (frame) return
  previous = undefined
  frame = requestAnimationFrame(render)
}, { passive: true })

function navigate(hash, fromFinale) {
  lockContact(hash === '#contact')
  clearAutoTarget()
  if (hash === '#work' && (scrollY < workTop - 1 || returningHome || workIntro.isActive())) return enterWork(fromFinale)
  if (hash === '#home' && returningHome && returningToFinale) cancelReturnHome()
  if (hash === '#home' && !reduced.matches && (scrollY > span + 2 || workIntro.isActive())) {
    return returnHome()
  }
  stopTransitions()
  const top = routes()[hash]
  autoTarget = reduced.matches || Math.abs(top - scrollY) < 1 ? null : top
  releaseAt = 0
  lastHeld = -Infinity
  if (top >= workTop) {
    allowFill = true
    workIntroPlayed = true
    if (hash === '#contact' && scrollY < finaleTop - 1) returnToFinale = false
  } else if (top < finaleTop - 1) {
    allowFill = false
    workIntroPlayed = false
    returnToFinale = false
  }
  sketch.close()
  const jump = reduced.matches
  if (!jump && (hash === '#contact' || hash === '#work')) {
    navScroll.start(top, contactTail)
    return
  }
  window.scrollTo({ top, behavior: jump ? 'instant' : 'smooth' })
  if (jump) syncScroll()
}

const gallery = setupGallery(reduced, stagger => {
  measureSections(stagger)
  layout = landmarks()
  save()
}, scheduleSave)
const dialogs = setupDialogs(reduced)
setupContact($('#compose'))
const root = document.documentElement
const links = [...document.querySelectorAll('header a[href^="#"], #open-profile')]
let layout, active, saveTimer, restoring = false, restoreId = 0

function routes() {
  return { '#home': 0, '#about': aboutTop, '#work': workTop, '#contact': contactScrollTop }
}

function landmarks() {
  return {
    home: 0, about: aboutTop,
    finale: reduced.matches ? docTop(finale) : finaleTop,
    stageEnd: reduced.matches ? workTop : span,
    work: workTop, footer: Math.min(contactTop, contactScrollTop), contact: contactScrollTop
  }
}

function contactBoundary() {
  return Math.min(contactScrollTop, Math.max(workTop, contactTop - innerHeight / 2))
}

function sectionAt(y) {
  if (y >= contactBoundary()) return '#contact'
  if (y >= workTop - headerHeight * .58) return '#work'
  return y >= aboutTop / 2 ? '#about' : '#home'
}

// A scroll-driven page transition changes the current entry, not the history length.
function syncSectionHash() {
  const hash = sectionAt(scrollY)
  if (location.hash === hash) return
  history.replaceState(history.state, '', hash)
  save()
}

function updateActive() {
  const section = profile.open ? '#about' : sectionAt(scrollY)
  if (section === active) return
  active = section
  for (const link of links) {
    if ((link.hash || '#about') === active) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
}

// A reload during an entrance should land at its destination, never on a curtain.
function intendedY() {
  if (returningHome) return returningToFinale ? layout.finale : 0
  if (workIntro.isActive() && !workIntro.isLeaving()) return layout.work
  return autoTarget ?? scrollY
}

function save(final = false) {
  clearTimeout(saveTimer)
  saveTimer = 0
  if (restoring || !layout) return
  const state = {
    key: history.state?.portfolio?.key ?? crypto.randomUUID?.() ?? String(Math.random()),
    hash: location.hash,
    contactLocked,
    position: positionAt(intendedY(), layout),
    returnToFinale,
    ...gallery.snapshot(),
    ...dialogs.snapshot(),
    overlays: [...document.querySelectorAll('dialog[open]')].sort((a, b) => Number(b.id === 'profile') - Number(a.id === 'profile')).map(el => [el.id, el.scrollTop]),
    sketch: sketch.snapshot()
  }
  saveEntry(state, final)
}

function scheduleSave() {
  if (!saveTimer) saveTimer = setTimeout(save, 160)
}

function place(y, fromFinale) {
  window.scrollTo({ top: y, behavior: 'instant' })
  workIntroPlayed = scrollY >= workTop - 1
  returnToFinale = workIntroPlayed && Boolean(fromFinale)
  allowFill = scrollY >= finaleTop - 1
  releaseAt = 0
  lastHeld = -Infinity
  syncScroll()
}

function restore() {
  const idAtRestore = ++restoreId
  const state = loadEntry()
  restoring = true
  lockContact(location.hash === '#contact' && (state?.contactLocked ?? !state))
  root.classList.add('restoring')
  stopTransitions()
  sketch.close()
  for (const dialog of [...document.querySelectorAll('dialog[open]')].reverse()) dialog.close()
  gallery.filter(state?.category)
  measure()
  layout = landmarks()
  const y = state && !contactLocked ? resolvePosition(state.position, layout) : routes()[location.hash] ?? 0
  place(y, state?.returnToFinale)
  if (state) {
    if (state.sketch) sketch.open(state.sketch)
    dialogs.restore(state)
    for (const [id, top] of state.overlays) {
      const dialog = document.getElementById(id)
      if (!(dialog instanceof HTMLDialogElement)) continue
      dialog.dataset.restored = ''
      if (id === 'project-preview') gallery.restorePreview(state)
      else dialog.showModal()
      dialog.scrollTop = top
      const initial = dialog.scrollTop
      if (initial !== top) document.fonts.ready.then(() => {
        if (idAtRestore === restoreId && dialog.open && dialog.scrollTop === initial) dialog.scrollTop = top
      })
    }
  }
  updateActive()
  root.classList.remove('booting')
  // Commit the restored header and visible cards before enabling transitions.
  void root.offsetHeight
  root.classList.remove('restoring')
  restoring = false
  save()
}

function reflow() {
  // The browser can clamp scrollY to the new document height before resize.
  const pinned = contactLocked || (lastScroll >= layout.contact - 1 && autoTarget === null && !returningHome && !workIntro.isActive())
  const position = positionAt(pinned ? layout.contact : intendedY(), layout)
  const fromFinale = returnToFinale
  stopTransitions()
  measure()
  layout = landmarks()
  place(resolvePosition(position, layout), fromFinale)
  scheduleSave()
}

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    if (!Object.hasOwn(routes(), link.hash)) return
    event.preventDefault()
    const sourceDialog = link.closest('dialog')
    const sameEntry = location.hash === link.hash
    const moving = autoTarget !== null || returningHome || workIntro.isActive()
    if (sameEntry && moving && !sourceDialog && Math.abs(intendedY() - routes()[link.hash]) < 1) return
    if (!sameEntry || (!moving && sectionAt(scrollY) !== link.hash)) {
      save()
      history.pushState(null, '', link.hash)
    }
    sourceDialog?.close()
    const fromFinale = Boolean(link.closest('.ending')) || (scrollY >= finaleTop - 1 &&
      (scrollY < workTop || returnToFinale)) || (returningHome && returningToFinale)
    navigate(link.hash, fromFinale)
    save()
  })
})

for (const selector of ['#open-profile', '#pencil']) {
  $(selector).addEventListener('click', () => {
    const destination = intendedY()
    const moving = returningHome || workIntro.isActive() || autoTarget !== null
    stopTransitions()
    if (moving) place(destination, returnToFinale)
  })
}

contactEl.addEventListener('focusin', () => {
  if (!contactEl.classList.contains('arrived')) {
    stopTransitions()
    place(contactLocked ? contactScrollTop : contactTop - headerHeight, returnToFinale)
  }
})
restore()
let resizeFrame
window.addEventListener('resize', () => {
  cancelAnimationFrame(resizeFrame)
  resizeFrame = requestAnimationFrame(reflow)
})
reduced.addEventListener('change', reflow)
document.fonts.ready.then(() => {
  if (returningHome || workIntro.isActive() || autoTarget !== null) return
  reflow()
})
window.addEventListener('popstate', restore)
window.addEventListener('hashchange', () => {
  if (history.state?.portfolio?.hash !== location.hash) restore()
})
window.addEventListener('pageshow', event => {
  if (event.persisted) restore()
})
window.addEventListener('pagehide', () => save(true))
document.addEventListener('visibilitychange', () => { if (document.hidden) save() })
document.addEventListener('scroll', scheduleSave, true)
document.addEventListener('scrollend', scheduleSave, true)
document.addEventListener('click', scheduleSave)
document.addEventListener('pointerup', scheduleSave)
document.addEventListener('close', event => {
  if (!event.target.open) delete event.target.dataset.restored
  updateActive()
  scheduleSave()
}, true)
document.addEventListener('toggle', () => {
  updateActive()
  scheduleSave()
}, true)
