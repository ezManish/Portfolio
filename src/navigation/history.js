const lastEntry = 'portfolio:last'

export function loadEntry() {
  let saved = history.state?.portfolio
  try {
    const last = JSON.parse(sessionStorage.getItem(lastEntry))
    if (saved && last?.key === saved.key) {
      saved = last
      sessionStorage.removeItem(lastEntry)
    }
  } catch { /* Use the history entry when storage is unavailable. */ }
  return saved?.hash === location.hash && saved.position ? saved : null
}

export function saveEntry(state, final) {
  // Browsers may have already copied history.state by the time pagehide fires.
  if (final === true) {
    try {
      sessionStorage.setItem(lastEntry, JSON.stringify(state))
    } catch { /* Storage may be disabled. */ }
    return
  }
  try {
    history.replaceState({ ...history.state, portfolio: state }, '')
  } catch (error) {
    if (error.name !== 'SecurityError' && error.name !== 'QuotaExceededError') throw error
  }
}
