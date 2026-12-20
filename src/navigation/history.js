const lastEntry = 'portfolio:last'

export function loadEntry() {
  let saved = history.state?.portfolio
  try {
    const last = JSON.parse(sessionStorage.getItem(lastEntry))
    if (saved?.key && last?.key === saved.key) {
      saved = last
      sessionStorage.removeItem(lastEntry)
    }
  } catch { /* Use the history entry when storage is unavailable. */ }
  if (saved?.hash !== location.hash || !Number.isFinite(saved.position?.progress)) return null
  return saved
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
    if (!['SecurityError', 'QuotaExceededError', 'DataCloneError'].includes(error.name)) throw error
  }
}
