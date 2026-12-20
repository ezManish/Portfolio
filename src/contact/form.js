export function setupContact(form) {
  const submit = form.querySelector('[type="submit"]')
  const label = submit.querySelector('span')
  const status = form.querySelector('[role="status"]')
  const key = import.meta.env?.VITE_WEB3FORMS_ACCESS_KEY?.trim() || form.elements.access_key?.value?.trim()
  const { message } = form.elements
  const fields = form.querySelectorAll('[name=name], [name=email], textarea')

  // Keep only user-entered fields in this tab. Never persist delivery credentials.
  const draftKey = 'portfolio:compose'
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey))
    for (const field of fields) {
      if (typeof draft?.[field.name] === 'string') field.value = draft[field.name]
    }
  } catch { /* Draft storage is optional. */ }

  function setSending(sending) {
    submit.disabled = sending
    label.textContent = sending ? 'Sending…' : 'Send mail'
    for (const field of fields) field.readOnly = sending
  }

  form.oninput = () => {
    try {
      const draft = Object.fromEntries([...fields].map(field => [field.name, field.value]))
      sessionStorage.setItem(draftKey, JSON.stringify(draft))
    } catch { /* Continue editing without storage. */ }
    message.setCustomValidity('')
    status.textContent = ''
  }
  form.onsubmit = async event => {
    event.preventDefault()
    if (submit.disabled || form.elements.botcheck.checked) return
    if (!message.value.trim()) {
      message.setCustomValidity('Please write a message.')
      message.reportValidity()
      return
    }
    if (!key) {
      status.textContent = 'Email access key is missing.'
      return
    }
    const request = new AbortController()
    const data = new FormData(form)

    data.set('access_key', key)
    setSending(true)
    status.textContent = ''
    const timeout = setTimeout(() => request.abort(), 20000)
    try {
      const response = await fetch(form.action, {
        method: 'POST', body: data, headers: { Accept: 'application/json' },
        signal: request.signal
      })
      const result = await response.json()
      if (!response.ok || result?.success !== true) throw new Error(result?.message || 'Submission failed')
      try { sessionStorage.removeItem(draftKey) } catch { /* Storage disabled. */ }
      form.reset()
      status.textContent = 'Your message has been sent.'
    } catch (error) {
      status.textContent = error?.name === 'Error' && error.message !== 'Submission failed'
        ? error.message
        : 'Couldn’t confirm delivery. Please try again.'
    } finally {
      clearTimeout(timeout)
      setSending(false)
    }
  }
}
