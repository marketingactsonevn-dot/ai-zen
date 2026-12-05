#!/usr/bin/env node
/**
 * Navigation and accessibility regressions for the shared shell (VI dev build).
 * Start Vite on :5179, then: node scripts/audit-navigation.mjs
 * Optional: --base http://localhost:5179/ --out artifacts/qa/navigation.json
 * Functional assertions only; this is not a performance benchmark.
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'

const args = process.argv.slice(2)
const option = (key, fallback) => args.includes(key) ? args[args.indexOf(key) + 1] : fallback
const base = option('--base', 'http://localhost:5179/').replace(/\/?$/, '/')
const out = option('--out', 'artifacts/qa/navigation.json')
const browser = await chromium.launch({ channel: 'chromium', args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] })
const report = { base, kind: 'functional navigation regression', checks: [] }
fs.mkdirSync(path.dirname(out), { recursive: true })

async function run(page, name, fn) {
  const errors = []
  const onError = error => errors.push(error.message)
  page.on('pageerror', onError)
  const row = { name }
  try {
    row.evidence = await fn()
    assert.deepEqual(errors, [], 'browser must not report an uncaught page error')
    row.pass = true
  } catch (error) {
    row.pass = false
    row.error = String(error)
    row.pageErrors = errors
    row.screenshot = path.join(path.dirname(out), `navigation-failed-${name}.png`)
    await page.screenshot({ path: row.screenshot }).catch(() => {})
  } finally {
    page.off('pageerror', onError)
    report.checks.push(row)
    console.log(`${row.pass ? 'PASS' : 'FAIL'} ${name}${row.error ? `: ${row.error}` : ''}`)
  }
}

async function scene(page, station, number) {
  await page.goto(`${base}#/tram/${station}/${number}`)
  await page.waitForFunction(n => document.querySelector('.scene')?.dataset.scene === String(n), number)
}

try {
  const desktop = await browser.newContext({ viewport: { width: 1280, height: 800 }, colorScheme: 'light', reducedMotion: 'no-preference' })
  await desktop.addInitScript(() => {
    // Null progress caused startup to throw; invalid preference values must fall back safely.
    localStorage.setItem('aizen:progress', 'null')
    localStorage.setItem('aizen:theme', JSON.stringify({ invalid: true }))
    localStorage.setItem('aizen:quality', JSON.stringify('ultra'))
    localStorage.setItem('aizen:sound', JSON.stringify('false'))
  })
  const page = await desktop.newPage()
  page.setDefaultTimeout(10000)

  await run(page, 'invalid-saved-state', async () => {
    await scene(page, 1, 2)
    const state = await page.evaluate(() => ({
      theme: document.documentElement.dataset.theme,
      quality: document.documentElement.dataset.quality,
      sound: document.querySelector('.settings-option[aria-pressed]')?.getAttribute('aria-pressed'),
      progress: JSON.parse(localStorage.getItem('aizen:progress')),
    }))
    assert.equal(state.theme, 'light')
    assert.equal(state.quality, 'high')
    assert.equal(state.sound, 'false')
    assert.deepEqual(state.progress, { visited: [1], passed: [], hints: [] })
    assert.equal(await page.locator('.scene').count(), 1)
    return state
  })

  await run(page, 'chapter-enter', async () => {
    await page.goto(base + '#/tram/2')
    await page.locator('.chapter').waitFor()
    await page.locator('.chapter-title').focus()
    assert.equal(await page.locator('.scenes').evaluate(el => el.inert), true)
    await page.keyboard.press('Enter')
    await page.locator('.chapter').waitFor({ state: 'detached' })
    assert.equal(await page.locator('.scenes').evaluate(el => el.inert), false)
    assert.equal(await page.locator('.scene').evaluate(el => el === document.activeElement), true)
    return { chapterDismissed: true, sceneFocused: true }
  })

  await run(page, 'chapter-click-activation', async () => {
    await page.goto(base + '#/tram/1')
    await page.locator('.chapter-skip').waitFor()
    // Assistive technology can activate a button with click only, without pointerdown or keydown.
    await page.locator('.chapter-skip').evaluate(el => el.click())
    await page.locator('.chapter').waitFor({ state: 'detached' })
    assert.equal(await page.locator('.rail').evaluate(el => el.inert), false)
    return { clickOnlyActivation: true, railInteractive: true }
  })

  await run(page, 'scene-keyboard-focus', async () => {
    await scene(page, 1, 2)
    await page.locator('.scene').focus()
    await page.keyboard.press('ArrowRight')
    await page.waitForFunction(() => document.querySelector('.scene')?.dataset.scene === '3')
    assert.equal(await page.locator('.scene[data-scene="3"]').evaluate(el => el === document.activeElement), true)
    assert.equal(await page.locator('.scene').count(), 1)
    assert.match(page.url(), /#\/tram\/1\/3$/)
    return { scene: 3, replacementHasFocus: true }
  })

  await run(page, 'rapid-rail-navigation', async () => {
    await scene(page, 1, 2)
    await page.evaluate(() => {
      window.__navigationMaxScenes = document.querySelectorAll('.scene').length
      window.__navigationObserver = new MutationObserver(() => {
        window.__navigationMaxScenes = Math.max(window.__navigationMaxScenes, document.querySelectorAll('.scene').length)
      })
      window.__navigationObserver.observe(document.querySelector('.scenes'), { childList: true })
      const dots = document.querySelectorAll('.rail-dot')
      // Several destinations are requested during the same fade-out. Only the last should mount.
      for (const index of [3, 0, 4, 2]) dots[index].click()
    })
    await page.waitForFunction(() => document.querySelector('.scene')?.dataset.scene === '3')
    await page.waitForTimeout(500)
    const maximum = await page.evaluate(() => { window.__navigationObserver.disconnect(); return window.__navigationMaxScenes })
    assert.equal(maximum, 1, 'old and new scenes must never stay mounted together')
    assert.equal(await page.locator('.scene').count(), 1)
    assert.equal(await page.locator('.rail-dot[aria-current="step"]').count(), 1)
    assert.match(page.url(), /#\/tram\/1\/3$/)
    return { requestedScenes: [4, 1, 5, 3], finalScene: 3, maximumMountedScenes: maximum }
  })

  await run(page, 'settings-keyboard-and-dismissal', async () => {
    const before = page.url()
    await page.locator('.settings-trigger').click()
    await page.locator('.settings-option').first().focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('PageDown')
    assert.equal(page.url(), before, 'settings keys must not change the lesson behind the panel')
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('.settings-trigger').getAttribute('aria-expanded'), 'false')
    assert.equal(await page.locator('.settings-trigger').evaluate(el => el === document.activeElement), true)
    await page.locator('.settings-trigger').click()
    await page.mouse.click(5, 400)
    assert.equal(await page.locator('.settings-panel').isVisible(), false)
    return { sceneUnchanged: true, escapeRestoresFocus: true, outsideClickCloses: true }
  })

  await run(page, 'settings-update-current-scene', async () => {
    const before = page.url()
    await page.locator('.settings-trigger').click()
    await page.locator('.settings-option').first().click()
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark')
    await page.getByRole('button', { name: /đang ở chất lượng cao/iu }).click()
    await page.waitForFunction(() => document.documentElement.dataset.quality === 'low' && document.querySelector('.scene')?.dataset.scene === '3')
    assert.equal(page.url(), before, 'choosing quality should preserve the current scene route')
    assert.equal(await page.locator('.scene').count(), 1)
    return { theme: 'dark', quality: 'low', scenePreserved: true }
  })
  await run(page, 'intro-and-garden-live-reduced-motion', async () => {
    await page.goto(base + '#/')
    await page.locator('.intro-btn').waitFor({ state: 'attached' })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduced')
    assert.equal(await page.locator('.intro-btn').evaluate(el => getComputedStyle(el).opacity), '1')
    await page.locator('.intro-btn').focus()
    await page.keyboard.press('Enter')
    assert.equal(await page.locator('.intro').count(), 0)
    assert.equal(await page.locator('.walk-heading h1').evaluate(el => el === document.activeElement), true)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'standard')
    await page.locator('.walk-region').nth(1).evaluate(el => el.click())
    assert.equal(await page.locator('.garden-scenery').count(), 2)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() => document.documentElement.dataset.motion === 'reduced')
    assert.equal(await page.locator('.garden-scenery').count(), 1)
    assert.equal(await page.locator('.walk-step').count(), 0)
    return { introVisible: true, immediateEntry: true, headingFocused: true, transitionCleared: true }
  })
  await desktop.close()

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'light', reducedMotion: 'reduce' })
  await mobile.addInitScript(() => {
    localStorage.setItem('aizen:progress', JSON.stringify({ visited: [], passed: [], hints: ['part2-advice'] }))
    localStorage.setItem('aizen:quality', JSON.stringify('low'))
  })
  const phone = await mobile.newPage()
  phone.setDefaultTimeout(10000)
  await phone.goto(`${base}#/vuon-trang`)
  await phone.locator('.garden-browse').waitFor()

  await run(phone, 'accent-insensitive-station-search', async () => {
    await phone.locator('.garden-browse').click()
    await phone.locator('.garden-search').fill('dinh')
    const titles = await phone.locator('.garden-index-item:visible strong').allTextContents()
    assert.ok(titles.includes('Đỉnh núi 2026'), 'ASCII dinh must match the uppercase Vietnamese Đ in Đỉnh')
    await phone.locator('.garden-search').fill('không tồn tại trạm này')
    assert.equal(await phone.locator('.garden-index-item:visible').count(), 0)
    assert.match(await phone.locator('.garden-index-result').innerText(), /0 trạm/)
    return { asciiQuery: 'dinh', titles, emptyQueryShowsZero: true }
  })

  await run(phone, 'directory-escape-and-focus', async () => {
    // Empty the native search field first: its own Escape-to-clear behavior is intentional.
    await phone.locator('.garden-search').fill('')
    await phone.keyboard.press('Escape')
    await phone.waitForFunction(() => !document.querySelector('.garden-index').open)
    assert.equal(await phone.locator('.garden-browse').evaluate(el => el === document.activeElement), true)
    await phone.locator('.garden-browse').click()
    const bounds = await phone.locator('.garden-index').evaluate(el => ({
      left: el.getBoundingClientRect().left, right: el.getBoundingClientRect().right,
      top: el.getBoundingClientRect().top, bottom: el.getBoundingClientRect().bottom,
      viewportWidth: innerWidth, viewportHeight: innerHeight,
      scrollable: el.querySelector('.garden-index-list').scrollHeight > el.querySelector('.garden-index-list').clientHeight,
    }))
    assert.ok(bounds.left >= 0 && bounds.top >= 0 && bounds.right <= bounds.viewportWidth && bounds.bottom <= bounds.viewportHeight)
    assert.equal(bounds.scrollable, true)
    await phone.locator('.garden-index[open] .garden-index-head button').click()
    assert.equal(await phone.locator('.garden-browse').evaluate(el => el === document.activeElement), true)
    return { escapeRestoresFocus: true, closeButtonRestoresFocus: true, ...bounds }
  })

  await run(phone, 'safe-area-map-headroom', async () => {
    await phone.addStyleTag({ content: ':root { --top: 117px !important; }' })
    await phone.setViewportSize({ width: 391, height: 844 })
    await phone.locator('.walk').evaluate(el => { el.scrollTop = 0 })
    const header = await phone.locator('.walk-heading').boundingBox()
    assert.ok(header.y >= 117)
    const pin = phone.locator('.walk-region').last()
    await pin.tap()
    assert.equal(await pin.getAttribute('aria-current'), 'location')
    const first = phone.locator('.walk-station').first()
    const rect = await first.boundingBox()
    assert.ok(rect.y >= 117 && rect.y + rect.height <= 844)
    return { headingTop: header.y, activeRegionTop: rect.y }
  })
  await run(phone, 'map-stations-after-height-change', async () => {
    const sizes = [[390,844,788], [320,568,514], [844,565,510], [768,850,775], [1280,900,790]]
    let maps = 0
    for (const [width, initial, shorter] of sizes) {
      for (const route of ['vuon', 'vuon-trang']) {
        await phone.setViewportSize({ width, height: initial })
        await phone.goto(base + '#/' + route)
        await phone.locator('.walk-station').first().waitFor()
        await phone.setViewportSize({ width, height: shorter })
        const lastPin = phone.locator('.walk-region').last()
        await lastPin.tap()
        const last = phone.locator('.walk-station').last()
        await last.scrollIntoViewIfNeeded()
        assert.ok(await last.evaluate(el => {
          const r = el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
        }))
        maps++
      }
    }
    return { maps }
  })
  await mobile.close()
} finally {
  await browser.close()
  report.passed = report.checks.filter(check => check.pass).length
  report.failed = report.checks.filter(check => !check.pass).length
  fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n')
  console.log(`${report.passed}/${report.checks.length} passed; report: ${out}`)
  if (report.failed) process.exitCode = 1
}
