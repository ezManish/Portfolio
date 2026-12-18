export function createNavScroll(blocked, onFinish) {
  let navFrame = 0, navStartY = 0, navTailY = 0, navTargetY = 0, navStartAt = 0, navLeadDur = 0, navTailDur = 0, navSlope = 0

  function stopNavScroll() {
    cancelAnimationFrame(navFrame)
    navFrame = 0
  }

  function stepNavScroll(now) {
    navFrame = 0
    if (blocked()) return
    const elapsed = Math.max(0, now - navStartAt)
    const totalDur = navLeadDur + navTailDur
    let nextY = navTargetY
    if (elapsed < navLeadDur) {
      const s = elapsed / navLeadDur
      const s2 = s * s
      const s3 = s2 * s
      nextY = navStartY + (navTailY - navStartY) * ((3 * s2 - 2 * s3) + (s3 - s2) * navSlope)
    } else if (elapsed < totalDur) {
      const u = (elapsed - navLeadDur) / navTailDur
      const ease = navLeadDur ? 1 - Math.pow(1 - u, 2.4) : u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2
      nextY = navTailY + (navTargetY - navTailY) * ease
    }
    const done = elapsed >= totalDur
    window.scrollTo({ top: done ? Math.round(navTargetY) : nextY, behavior: 'instant' })
    if (done) {
      onFinish()
      return
    }
    navFrame = requestAnimationFrame(stepNavScroll)
  }

  function startNavScroll(target, contactTail) {
    stopNavScroll()
    navStartY = scrollY
    navTargetY = target
    const delta = navTargetY - navStartY
    const dist = Math.abs(delta)
    if (dist < 2) {
      window.scrollTo({ top: Math.round(navTargetY), behavior: 'instant' })
      onFinish()
      return
    }
    const tailDist = Math.min(dist, Math.max(contactTail + 40, 180))
    const leadDist = dist - tailDist
    navStartAt = performance.now()
    if (leadDist >= 80) {
      navLeadDur = Math.round(Math.max(480, Math.min(1150, 320 + leadDist * .35)))
      navTailDur = 1200
      navTailY = navTargetY - Math.sign(delta) * tailDist
      navSlope = Math.min(2.2, (2.4 * tailDist / navTailDur) * navLeadDur / leadDist)
    } else {
      navLeadDur = 0
      navTailDur = Math.round(Math.max(700, Math.min(1250, 480 + dist * 4)))
      navTailY = navStartY
      navSlope = 0
    }
    navFrame = requestAnimationFrame(stepNavScroll)
  }

  return { start: startNavScroll, stop: stopNavScroll, active: () => Boolean(navFrame) }
}

export function createWorkScroll(blocked) {
  let workScrollFrame = 0, workScrollLast, workTargetY = 0, workAimY = 0, workCurrentY = 0, workRangeLo = 0, workRangeHi = 0

  function paused() {
    return blocked() || document.querySelector('dialog[open]')
  }

  function stopWorkScroll() {
    cancelAnimationFrame(workScrollFrame)
    workScrollFrame = 0
    workScrollLast = undefined
  }

  function stepWorkScroll(now) {
    workScrollFrame = 0
    if (paused()) {
      stopWorkScroll()
      return
    }
    const dt = Math.min(Math.max(1, now - (workScrollLast ?? now - 16)), 32)
    workScrollLast = now
    if (Math.abs(workTargetY - workCurrentY) < .35 && Math.abs(workTargetY - workAimY) < .35) {
      workAimY = workCurrentY = workTargetY
      workRangeLo = Math.min(workRangeLo, workCurrentY)
      workRangeHi = Math.max(workRangeHi, workCurrentY)
      window.scrollTo({ top: Math.round(workCurrentY), behavior: 'instant' })
      stopWorkScroll()
      return
    }
    // Two-stage critically smooth follow-through at 1:1 scroll distance for responsive,
    // cohesive luxury inertia across Selected Works and Contact.
    workAimY += (workTargetY - workAimY) * (1 - Math.exp(-dt / 95))
    workCurrentY += (workAimY - workCurrentY) * (1 - Math.exp(-dt / 165))
    workRangeLo = Math.min(workRangeLo, workCurrentY)
    workRangeHi = Math.max(workRangeHi, workCurrentY)
    window.scrollTo({ top: workCurrentY, behavior: 'instant' })
    workScrollFrame = requestAnimationFrame(stepWorkScroll)
  }

  function wheel(event, workTop) {
    if (
      paused() ||
      event.ctrlKey || event.metaKey || event.altKey ||
      event.target.closest?.('#compose textarea')
    ) {
      stopWorkScroll()
      return
    }
    if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
    if (scrollY < workTop - 2) {
      stopWorkScroll()
      return
    }
    if (event.deltaY < 0 && scrollY <= workTop + 12 && !workScrollFrame) return
    const unit = event.deltaMode === 1 ? 36 : event.deltaMode === 2 ? innerHeight * .85 : 1
    const maxScroll = Math.max(workTop, document.documentElement.scrollHeight - innerHeight)
    const base = workScrollFrame ? workTargetY : scrollY
    const nextTarget = Math.max(workTop, Math.min(maxScroll, base + event.deltaY * unit))
    if (nextTarget === base && event.deltaY < 0 && scrollY <= workTop + 12) {
      stopWorkScroll()
      return
    }
    event.preventDefault()
    if (!workScrollFrame && Math.abs(nextTarget - scrollY) < .5) return
    if (!workScrollFrame) workRangeLo = workRangeHi = workAimY = workCurrentY = scrollY
    workTargetY = nextTarget
    workScrollLast ??= performance.now() - 16
    if (!workScrollFrame) workScrollFrame = requestAnimationFrame(stepWorkScroll)
  }

  function sync() {
    if (workScrollFrame && (scrollY < workRangeLo - 4 || scrollY > workRangeHi + 4)) stopWorkScroll()
  }

  return { wheel, sync, stop: stopWorkScroll }
}
