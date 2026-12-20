// Run with npm run test:browser. Uses installed Chrome and a disposable browser profile.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } })
const origin = 'http://127.0.0.1:' + server.httpServer.address().port
let browser
try {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  const errors = []
  page.setDefaultTimeout(15000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => {
    if (response.status() >= 400) errors.push(response.url())
  })
  // No external requests, including live form delivery.
  let deliveries = 0
  await page.route('**/*', async route => {
    const request = route.request()
    if (new URL(request.url()).origin === origin) return route.continue()
    if (request.url() !== 'https://api.web3forms.com/submit') return route.abort()
    const data = request.postData()
    for (const field of ['access_key', 'Test User', 'test@example.com', 'Test draft']) {
      if (!data.includes(field)) errors.push('Missing form field ' + field)
    }
    await route.fulfill({ json: { success: ++deliveries > 1, message: 'Test failure' } })
  })
  const click = selector => page.locator(selector).first().click()
  const atWork = () => page.waitForFunction(() =>
    Math.abs(scrollY - document.querySelector('#work').offsetTop) < 1 &&
    document.querySelector('#work-intro').hidden && document.querySelector('header.dark'))
  const atHome = () => page.waitForFunction(() => scrollY === 0 &&
    !document.querySelector('.returning, .work-entering, .home-returning, #work-intro:not([hidden])'))
  const atContact = () => page.waitForFunction(() =>
    document.querySelector('#contact.arrived') &&
    Math.abs(scrollY + innerHeight - document.documentElement.scrollHeight) < 2 &&
    getComputedStyle(document.querySelector('#compose')).opacity === '1')
  const work = 'nav a[href="#work"]'
  const contact = 'nav a[href="#contact"]'

  // Jump the entire story at once, then reverse as soon as the pulse starts.
  // Every curve must have intermediate frames in both directions.
  async function checkFastSketch(browserPage) {
    await browserPage.evaluate(async () => {
      const paths = [...document.querySelectorAll('.scene .story-line path')]
      const pulse = document.querySelector('.architecture .signal')
      const track = document.querySelector('.track')
      const span = document.querySelector('#work').offsetTop - document.querySelector('.stage').offsetHeight
      const frame = () => new Promise(requestAnimationFrame)
      let camera = 0
      for (const direction of [1, -1]) {
        const samples = paths.map(() => new Set())
        const deadline = performance.now() + 15000
        scrollTo(0, direction > 0 ? span + innerHeight * 2 : 0)
        if (scrollY > span + 1) throw new Error('Scroll passed the sketch before the Work transition')
        do {
          await frame()
          if (performance.now() > deadline) throw new Error('Sketch did not reach its destination')
          const next = -track.getBoundingClientRect().left
          const change = (next - camera) * direction
          if (change < -.1 || change > innerWidth * .13) throw new Error('Sketch jumped by ' + change)
          camera = next
          paths.forEach((path, i) => samples[i].add(path.getAttribute('d')))
        } while (direction > 0 ? !pulse.getAttribute('d') : paths[0].getAttribute('d'))
        if (samples.some(values => values.size < 3)) throw new Error('Skipped a sketch stroke')
      }
    })
  }

  // Smoke-test untransformed files, as served by a basic static server.
  const source = 'http://127.0.0.1:9876'
  await page.route(source + '/**', route => {
    const path = new URL(route.request().url()).pathname
    if (path === '/') return route.fulfill({ path: 'index.html' })
    if (!/^\/(src|assets|node_modules\/@fontsource[^/]*|star\.svg)(\/|$)/.test(path)) return route.abort()
    return route.fulfill({ path: path.slice(1) })
  })
  await page.goto(source)
  await page.waitForSelector('#character .eyes')
  assert.equal(await page.locator('body').evaluate(el => getComputedStyle(el).opacity), '1')
  assert.equal(await page.locator('.project').count(), 6)
  await click('#open-profile')
  await page.waitForSelector('#profile[open]')
  assert.equal(await page.evaluate(async () => (await fetch(document.querySelector('.profile-links a[href$=".pdf"]').href)).status), 200)
  assert.deepEqual(errors, [])
  console.log('Unbundled page, character, gallery and About passed')

  await page.keyboard.press('Escape')
  await page.waitForSelector('#profile', { state: 'hidden' })
  const flashed = await page.evaluate(async () => {
    const dialog = document.querySelector('#profile')
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve))
    for (const delay of [0, 150, 0, 700]) {
      document.querySelector('#open-profile').click()
      if (delay) await new Promise(resolve => setTimeout(resolve, delay))
      let opacity = Number(getComputedStyle(dialog).opacity)
      dialog.querySelector('button').click()
      for (let i = 0; i < 90 && dialog.open; i++) {
        const next = Number(getComputedStyle(dialog).opacity)
        if (next > opacity + .01) return true
        opacity = next
        await frame()
      }
      if (dialog.open) throw new Error('About failed to close')
    }
    return false
  })
  assert.equal(flashed, false, 'About became brighter while closing')
  await checkFastSketch(page)

  await page.goto(origin + '/#about')
  const storyY = await page.evaluate(() => {
    scrollBy(0, 360)
    return scrollY
  })
  assert.ok(storyY > 360)
  await page.reload()
  assert.equal(await page.evaluate(() => scrollY), storyY)
  await click(work)
  await page.waitForSelector('.work-entering')
  await click('.logo')
  await atHome()
  await click(work)
  await atWork()
  await page.mouse.wheel(0, -360)
  await atHome()
  assert.equal(new URL(page.url()).hash, '#home')

  // Exercise the drawing gate and a final wheel step just past the sticky stage.
  await page.evaluate(() => scrollTo(0, document.querySelector('#work').offsetTop - innerHeight - 1))
  await page.waitForFunction(() => document.querySelector('.finale.centered') &&
    document.querySelector('.architecture .signal') && getComputedStyle(document.querySelector('.ending')).opacity === '1')
  await page.waitForFunction(() => document.querySelector('.architecture').getAnimations({ subtree: true }).length === 0)
  await page.waitForTimeout(3500)
  await page.evaluate(() => scrollTo(0, document.querySelector('#work').offsetTop - innerHeight + 24))
  await atWork()
  await page.mouse.wheel(0, -360)
  await page.waitForFunction(() => location.hash === '#about' && !document.querySelector('.returning') && scrollY > 0)
  console.log('Story, Work entrance, cancellation and reverse transitions passed')

  await page.goto(origin + '/#work')
  await atWork()
  await click('.filters button:text("backend")')
  await click('.project')
  await page.keyboard.press('ArrowRight')
  await page.waitForSelector('#project-title:text("TRAJECT")')
  await click('.screen-picker button:text("Globe")')
  await page.waitForSelector('.device img[alt*="Globe"]')
  const modalY = await page.evaluate(() => {
    const preview = document.querySelector('#project-preview')
    preview.scrollTop = 520
    return preview.scrollTop
  })
  await page.reload()
  await page.waitForSelector('.device img[alt*="Globe"]')
  assert.equal(await page.locator('.project').count(), 2)
  assert.equal(await page.locator('#project-preview').evaluate(el => el.scrollTop), modalY)
  await page.keyboard.press('Escape')
  await click('#open-profile')
  assert.equal(await page.evaluate(async () => (await fetch(document.querySelector('.profile-links a[href$=".pdf"]').href)).status), 200)
  await click('#open-certificate')
  await page.reload()
  assert.equal(await page.locator('dialog[open]').count(), 2)
  await page.keyboard.press('Escape')
  await page.waitForSelector('#certificate', { state: 'hidden' })
  await page.keyboard.press('Escape')
  await page.waitForSelector('#profile', { state: 'hidden' })
  console.log('Filter, preview, capture and nested dialog restoration passed')

  const priorY = await page.evaluate(() => scrollY)
  await click(contact)
  await page.goBack()
  assert.equal(new URL(page.url()).hash, '#work')
  assert.equal(await page.evaluate(() => scrollY), priorY)
  await page.goForward()
  await atContact()
  for (const [width, height] of [[320,568],[390,844],[844,390],[768,1024],[1440,900]]) {
    await page.setViewportSize({ width, height })
    await atContact()
    await page.waitForTimeout(150)
    assert.ok(await page.evaluate(() => {
      const form = document.querySelector('#compose').getBoundingClientRect()
      return !document.querySelector('main').inert &&
        form.top >= document.querySelector('header').offsetHeight - 1 && form.bottom <= innerHeight &&
        document.documentElement.scrollWidth <= innerWidth &&
        Math.abs(scrollY + innerHeight - document.documentElement.scrollHeight) < 2
    }), 'Contact layout failed at ' + width)
  }
  const contactY = await page.evaluate(() => scrollY)
  await page.mouse.wheel(0, -600)
  await page.waitForFunction(y => scrollY < y - 100, contactY)
  await click(contact)
  await atContact()
  await click('#compose button')
  assert.equal(deliveries, 0)
  await page.fill('#compose [name=name]', 'Test User')
  await page.fill('#compose [name=email]', 'test@example.com')
  await page.fill('#compose textarea', 'Test draft')
  await page.reload()
  assert.equal(await page.inputValue('#compose textarea'), 'Test draft')
  await click('#compose button')
  await page.waitForSelector('text=Test failure')
  await click('#compose button')
  await page.waitForSelector('text=Your message has been sent.')
  assert.equal(await page.inputValue('#compose textarea'), '')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await click(work)
  await atWork()
  await click('.logo')
  await atHome()
  assert.deepEqual(errors, [])
  console.log('Contact, history, responsive layout, mocked delivery and reduced motion passed')

  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  await phone.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort())
  let releaseImage
  const slowImage = new Promise(resolve => { releaseImage = resolve })
  await phone.route('**/open-source*.png', async route => {
    await slowImage
    await route.continue()
  })
  await phone.goto(origin)
  const toggle = phone.locator('#menu-toggle')
  await toggle.tap()
  await phone.waitForSelector('#main-nav')
  await phone.keyboard.press('Escape')
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
  await toggle.tap()
  await phone.locator('#open-profile').tap()
  await phone.waitForSelector('#profile[open]')
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false')
  await phone.locator('#open-certificate').tap()
  await phone.waitForSelector('#certificate[open]')
  assert.equal(await phone.locator('#certificate img').evaluate(img => getComputedStyle(img).opacity), '0')
  releaseImage()
  await phone.waitForFunction(() => {
    const img = document.querySelector('#certificate img')
    return img.naturalWidth && getComputedStyle(img).opacity === '1'
  })
  await phone.touchscreen.tap(20, 120)
  await phone.waitForSelector('#certificate', { state: 'hidden' })
  await phone.evaluate(async () => {
    const dialog = document.querySelector('#certificate')
    const profile = document.querySelector('#profile')
    const top = profile.scrollTop
    const frame = () => new Promise(requestAnimationFrame)
    for (const delay of [0, 90, 400]) {
      document.querySelector('#open-certificate').click()
      const start = performance.now()
      let opacity = 0
      while (performance.now() - start < delay) {
        const style = getComputedStyle(dialog)
        if (style.transform !== 'none' || Number(style.opacity) < opacity) throw new Error('Certificate jumped on open')
        opacity = Number(style.opacity)
        await frame()
      }
      opacity = Number(getComputedStyle(dialog).opacity)
      dialog.querySelector('button').click()
      while (dialog.open) {
        const next = Number(getComputedStyle(dialog).opacity)
        if (next > opacity + .01 || performance.now() - start > 3000) throw new Error('Certificate flashed or stalled on close')
        opacity = next
        await frame()
      }
      if (!profile.open || profile.scrollTop !== top) throw new Error('About moved behind certificate')
    }
  })
  console.log('Delayed certificate load, backdrop dismissal and interrupted fades passed')
  await phone.keyboard.press('Escape')
  await phone.waitForSelector('#profile', { state: 'hidden' })
  await checkFastSketch(phone)
  const span = await phone.evaluate(() => document.querySelector('#work').offsetTop - document.querySelector('.stage').offsetHeight)
  await phone.evaluate(y => scrollTo(0, y - 1100), span)
  await phone.mouse.wheel(0, 180)
  await phone.waitForFunction(y => scrollY > y - 960, span)
  await phone.mouse.wheel(0, -180)
  await phone.waitForFunction(y => Math.abs(scrollY - (y - 1100)) < 2, span)
  const session = await phone.context().newCDPSession(phone)
  async function swipe(delta) {
    for (let i = 0; i <= 5; i++) {
      await session.send('Input.dispatchTouchEvent', {
        type: i ? 'touchMove' : 'touchStart',
        touchPoints: [{ x: 190, y: 420 + delta * i }]
      })
    }
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  }
  await swipe(-40)
  await phone.waitForFunction(y => scrollY > y - 1050, span)
  const beforeReverse = await phone.evaluate(() => scrollY)
  await swipe(55)
  await phone.waitForFunction(y => scrollY < y - 50, beforeReverse)
  await phone.evaluate(async () => {
    // Finish the reverse fling before starting the separate overscroll check.
    // Otherwise native momentum can still move the page back after the last jump.
    let previous = scrollY, stable = 0
    for (let i = 0; i < 180 && stable < 4; i++) {
      await new Promise(requestAnimationFrame)
      stable = scrollY === previous ? stable + 1 : 0
      previous = scrollY
    }
    for (let i = 0; i < 5; i++) {
      scrollBy(0, innerHeight * 2)
      // Check before the scroll event can correct native overshoot.
      const stage = document.querySelector('.stage')
      const limit = document.querySelector('#work').offsetTop - stage.querySelector('.track').offsetHeight
      if (scrollY > limit + 1 || document.documentElement.scrollHeight > limit + innerHeight + 1) {
        throw new Error('Mobile scroll range extended beyond the sketch')
      }
      const bottom = document.elementFromPoint(innerWidth / 2, innerHeight - 2)
      if (!stage.contains(bottom) || stage.getBoundingClientRect().top !== 0) {
        throw new Error('Work showed through the mobile sketch during a fling')
      }
      await new Promise(requestAnimationFrame)
    }
  })
  await phone.waitForSelector('#work-intro:not([hidden])')
  await phone.waitForFunction(() => location.hash === '#work' && document.querySelector('#work-intro').hidden)
  await phone.evaluate(() => scrollBy(0, -400))
  await phone.waitForFunction(() => location.hash === '#about' && !document.querySelector('.returning'))
  const connected = await phone.evaluate(async () => {
    const timeline = document.querySelector('.journey .story-line path')
    const connector = document.querySelector('.finale .story-line path')
    const pulse = document.querySelector('.architecture .signal')
    const full = timeline.getAttribute('d')
    if (!connector.getAttribute('d') || !full || !pulse.getAttribute('d')) return false
    scrollTo(0, 0)
    let partial = false
    const deadline = performance.now() + 10000
    while (connector.getAttribute('d')) {
      if (performance.now() > deadline || timeline.getAttribute('d') !== full) return false
      const end = timeline.getPointAtLength(timeline.getTotalLength()).matrixTransform(timeline.getScreenCTM())
      const start = connector.getPointAtLength(0).matrixTransform(connector.getScreenCTM())
      if (Math.hypot(end.x - start.x, end.y - start.y) > 1) return false
      if (pulse.getAttribute('d')) {
        const tip = connector.getPointAtLength(connector.getTotalLength()).matrixTransform(connector.getScreenCTM())
        const inlet = pulse.getPointAtLength(0).matrixTransform(pulse.getScreenCTM())
        if (Math.hypot(tip.x - inlet.x, tip.y - inlet.y) > 1) return false
      } else partial = true
      await new Promise(requestAnimationFrame)
    }
    return partial
  })
  assert.ok(connected)
  console.log('Mobile menu, repeated overscroll and reverse stroke continuity passed')
} finally {
  await browser?.close()
  server.httpServer.close()
}
