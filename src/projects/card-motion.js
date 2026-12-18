import { docTop } from '../shared/layout.js'

export function createCardMotion(gallery, reduced, workIntro) {
  let workCardMetrics = [], workStaggerRaf = 0, stageHeight

  function measureWorkCards() {
    const cards = [...gallery.querySelectorAll('.project')]
    let rowTop = -Infinity
    let col = 0
    workCardMetrics = cards.map(card => {
      const top = docTop(card)
      if (Math.abs(top - rowTop) > 12) {
        rowTop = top
        col = 0
      } else {
        col++
      }
      return {
        el: card,
        top,
        height: card.offsetHeight,
        col
      }
    })
  }

  function armWorkCards() {
    if (reduced.matches) return
    for (const { el } of workCardMetrics) {
      el.style.removeProperty('--reveal-delay')
      el.classList.add('is-pending')
    }
  }

  function syncWorkMotion({ stagger = false } = {}) {
    if (!workCardMetrics.length) return
    if (reduced.matches) {
      for (const { el } of workCardMetrics) {
        el.classList.remove('is-pending')
        el.style.removeProperty('--reveal-delay')
      }
      return
    }
    const triggerY = scrollY + stageHeight * .9
    const holdReveals = workIntro.isActive() && !workIntro.isLeaving()
    let batchOrder = 0
    for (const { el, top, height, col } of workCardMetrics) {
      if (holdReveals || !el.classList.contains('is-pending')) continue
      if (top > triggerY) continue
      const passedAbove = top + height < scrollY
      const delay = passedAbove ? 0 : stagger ? Math.min(batchOrder * 105, 420) : col * 140
      if (!passedAbove) batchOrder++
      el.style.setProperty('--reveal-delay', delay + 'ms')
      el.classList.remove('is-pending')
    }
  }

  function measure(height, workTop, staggerProjects) {
    stageHeight = height
    cancelAnimationFrame(workStaggerRaf)
    workStaggerRaf = 0
    measureWorkCards()
    if (staggerProjects && !reduced.matches) {
      workStaggerRaf = requestAnimationFrame(() => {
        workStaggerRaf = 0
        syncWorkMotion({ stagger: true })
      })
    } else {
      if (scrollY >= workTop - stageHeight) syncWorkMotion()
    }
  }

  return { measure, arm: armWorkCards, sync: syncWorkMotion }
}
