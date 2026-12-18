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
} finally {
  await browser?.close()
  server.httpServer.close()
}
