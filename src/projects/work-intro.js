const EASE = 'cubic-bezier(.22, .72, .26, 1)'
const LETTERS = [...'WORKS']
const nextFrame = () => new Promise(resolve => requestAnimationFrame(resolve))

/** Build and orchestrate the five-tile WORKS entrance sequence. */
export function createWorkIntro() {
  const root = document.querySelector('#work-intro')
  const stage = root.querySelector('.work-intro-stage')
  const grid = root.querySelector('.work-tiles')

  grid.replaceChildren(...LETTERS.map(letter => {
    const tile = document.createElement('div')
    tile.className = 'work-tile'
    tile.innerHTML = `
      <div class="work-card">
        <span class="work-face work-front"><span>${letter}</span></span>
        <span class="work-face work-back"><span>${letter}</span></span>
      </div>`
    return tile
  }))

  const tiles = [...grid.children]
  const frontLetters = tiles.map(tile => tile.querySelector('.work-front span'))
  const fronts = tiles.map(tile => tile.querySelector('.work-front'))
  const backs = tiles.map(tile => tile.querySelector('.work-back'))

  let active = false
  let covered = false
  let leaving = false
  let runId = 0
  let animations = []
  let revealAnims = []
  let headerTimer, waitTimer, resume
  let slideAnim = null
  let slideNode = null

  function clearTimers() {
    clearTimeout(headerTimer)
    clearTimeout(waitTimer)
    resume?.()
    resume = undefined
  }

  const wait = ms => new Promise(resolve => {
    resume = resolve
    waitTimer = setTimeout(() => {
      resume = undefined
      resolve()
    }, ms)
  })

  function animate(node, keyframes, options) {
    const anim = node.animate(keyframes, { fill: 'both', ...options })
    animations.push(anim)
    return anim
  }

  function clearRevealAnims() {
    revealAnims.forEach(anim => anim.cancel())
    revealAnims = []
  }

  function clearAnimations() {
    animations.forEach(anim => anim.cancel())
    animations = []
    slideAnim = null
    slideNode?.style.removeProperty('transform')
    slideNode = null
  }

  function clearRuntime() {
    clearTimers()
    clearAnimations()
    clearRevealAnims()
    root.style.removeProperty('transform')
    root.style.removeProperty('opacity')
    document.body.classList.remove('work-entering')
    root.classList.remove('leaving')
    root.hidden = true
    covered = false
    leaving = false
    active = false
  }

  /** Pause and disarm running timers so another transition can smoothly take over. */
  function freeze() {
    if (!active) return null
    runId++
    clearTimers()
    clearRevealAnims()
    if (!covered && (slideAnim || slideNode)) {
      const rootOffset = Math.max(0, root.getBoundingClientRect().top)
      clearAnimations()
      root.style.transform = `translateY(${rootOffset}px)`
      return { covered: false, rootOffset }
    }
    animations.forEach(anim => anim.pause())
    return { covered, rootOffset: 0 }
  }

  function cancel() {
    clearRevealAnims()
    if (!active && root.hidden) return
    runId++
    clearRuntime()
  }

  async function play(onCovered, {
    slideEl = null,
    startOffset = null,
    stageStartY = 0,
    onHeaderDark = null,
    onDone = null
  } = {}) {
    if (active) return
    clearRevealAnims()
    const id = ++runId
    active = true
    slideNode = slideEl

    const distance = startOffset ?? innerHeight
    if (distance > 0) {
      root.style.transform = `translateY(${distance}px)`
      if (slideEl && stageStartY !== 0) slideEl.style.transform = `translateY(${stageStartY}px)`
    } else {
      root.style.opacity = '0'
    }
    root.hidden = false
    await nextFrame()
    if (id !== runId) return

    try {
      if (distance > 0) {
        const duration = Math.round(Math.max(360, Math.min(620, 320 + distance * .32)))
        root.style.removeProperty('transform')
        const entryAnim = animate(root, [
          { transform: `translateY(${distance}px)` },
          { transform: 'translateY(0)' }
        ], { duration, easing: EASE })
        const entries = [entryAnim]
        if (slideEl) {
          slideEl.style.removeProperty('transform')
          slideAnim = animate(slideEl, [
            { transform: `translateY(${stageStartY}px)` },
            { transform: `translateY(${stageStartY - distance}px)` }
          ], { duration, easing: EASE })
          entries.push(slideAnim)
        }
        headerTimer = setTimeout(() => {
          if (id === runId) onHeaderDark?.()
        }, Math.round(duration * .34))
        await Promise.all(entries.map(a => a.finished))
        if (id !== runId) return
        entryAnim.cancel()
      } else {
        root.style.removeProperty('opacity')
        onHeaderDark?.()
        const fadeIn = animate(root, [{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: EASE })
        await fadeIn.finished
        if (id !== runId) return
        fadeIn.cancel()
      }
      covered = true
      onCovered?.()
      await nextFrame()
      if (id !== runId) return
      slideAnim?.cancel()
      slideAnim = null
      slideNode = null
      document.body.classList.add('work-entering')

      tiles.forEach((tile, i) => {
        animate(tile, [
          { opacity: 0, transform: 'translateY(12px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 420, delay: 120 + i * 60, easing: EASE })
      })

      const letterAnims = frontLetters.map((span, i) =>
        animate(span, [
          { opacity: 0, transform: 'translateY(10px) scale(.95)' },
          { opacity: 1, transform: 'translateY(0) scale(1)' }
        ], { duration: 380, delay: 640 + i * 130, easing: EASE })
      )
      await letterAnims.at(-1).finished
      if (id !== runId) return

      await wait(280)
      if (id !== runId) return

      const backFlips = fronts.map((front, i) => {
        const back = backs[i]
        const delay = i * 150
        animate(front, [
          { transform: 'perspective(1000px) rotateX(0deg)', opacity: 1, offset: 0 },
          { transform: 'perspective(1000px) rotateX(90deg)', opacity: 1, offset: .999 },
          { transform: 'perspective(1000px) rotateX(90deg)', opacity: 0, offset: 1 }
        ], { duration: 250, delay, easing: 'cubic-bezier(.42, 0, .82, .62)' })

        return animate(back, [
          { transform: 'perspective(1000px) rotateX(-90deg)', opacity: 0, offset: 0 },
          { transform: 'perspective(1000px) rotateX(-90deg)', opacity: 1, offset: .001 },
          { transform: 'perspective(1000px) rotateX(0deg)', opacity: 1, offset: 1 }
        ], { duration: 330, delay: delay + 250, easing: 'cubic-bezier(.18, .48, .28, 1)' })
      })
      await backFlips.at(-1).finished
      if (id !== runId) return

      await wait(560)
      if (id !== runId) return

      root.classList.add('leaving')
      leaving = true
      document.body.classList.remove('work-entering')

      const stageOut = animate(stage, [
        { opacity: 1, transform: 'translateY(0)' },
        { opacity: 0, transform: 'translateY(-28px)' }
      ], { duration: 520, easing: 'cubic-bezier(.32, 0, .2, 1)' })

      await wait(160)
      if (id !== runId) return

      const riseEase = 'cubic-bezier(.19, .78, .24, 1)'
      const workSection = document.querySelector('#work')
      const workHead = workSection?.querySelector('.work-head')
      const workCards = [...(workSection?.querySelectorAll('.gallery .project') || [])]
      const visibleCards = workCards.filter(card => (card.getBoundingClientRect?.().top ?? 0) < innerHeight * .9)
      if (workHead) {
        revealAnims.push(workHead.animate([
          { opacity: 0, transform: 'translateY(38px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 720, delay: 40, easing: riseEase, fill: 'both' }))
      }
      visibleCards.forEach((card, i) => {
        card.style.removeProperty('--reveal-delay')
        card.classList.remove('is-pending')
        revealAnims.push(card.animate([
          { opacity: 0, transform: 'translateY(72px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 820, delay: 110 + i * 75, easing: riseEase, fill: 'both' }))
      })

      const activeReveal = revealAnims
      Promise.all(activeReveal.map(a => a.finished)).then(() => {
        if (activeReveal === revealAnims) clearRevealAnims()
      }, () => {})

      const curtainOut = animate(root, [{ opacity: 1 }, { opacity: 0 }], {
        duration: 620, easing: 'cubic-bezier(.22, .68, .28, 1)'
      })
      await Promise.all([stageOut.finished, curtainOut.finished])
      if (id !== runId) return
      clearTimers()
      clearAnimations()
      root.style.removeProperty('transform')
      root.style.removeProperty('opacity')
      document.body.classList.remove('work-entering')
      root.classList.remove('leaving')
      root.hidden = true
      covered = false
      leaving = false
      active = false
      onDone?.()
    } catch (error) {
      if (error?.name !== 'AbortError') throw error
    }
  }

  return {
    play,
    freeze,
    cancel,
    isActive: () => active,
    isCovered: () => covered,
    isLeaving: () => leaving
  }
}
