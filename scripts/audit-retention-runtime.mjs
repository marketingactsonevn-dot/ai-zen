/** Runtime regressions for scene ownership and interrupted fibre-tile generation. Requires Vite. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'

const base = (process.env.BASE_URL || 'http://localhost:5179').replace(/\/+$/, '')
const out = process.env.OUT || 'artifacts/qa/retention-runtime.json'
const browser = await chromium.launch({ channel: 'chromium', args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] })
const result = { errors: [], releasedScenes: [], tileCases: [] }
try {
  const context = await browser.newContext({ viewport: { width: 412, height: 823 }, reducedMotion: 'reduce', isMobile: true, hasTouch: true })
  await context.addInitScript(() => {
    localStorage.setItem('aizen:quality', '"low"')
    localStorage.setItem('aizen:progress', JSON.stringify({ visited: [], passed: [], hints: ['part2-advice'] }))
  })
  const page = await context.newPage()
  page.on('pageerror', error => result.errors.push(error.message))
  const cdp = await context.newCDPSession(page)
  await page.goto(`${base}/#/vuon-trang`)
  await page.locator('.walk-station').first().waitFor()
  await page.evaluate(() => document.fonts.ready)
  for (let pass = 0; pass < 2; pass++) {
    for (const scene of [1, 2, 4]) {
      await page.evaluate(scene => { location.hash = `#/tram/21/${scene}` }, scene)
      await page.locator(`.scene[data-scene="${scene}"]`).waitFor()
      const chapter = page.locator('.chapter-skip')
      if (await chapter.count()) await chapter.click()
      await page.waitForTimeout(600)
      if (scene === 4) {
        await page.locator('.p2c-stone').first().click()
        await page.locator('.p2c-card:not([hidden])').waitFor()
      }
      // WeakRefs do not root nodes. Locator.waitFor() also returns no remote ElementHandle.
      await page.evaluate(({ pass, scene }) => {
        const node = document.querySelector('.scene')
        ;(window.retentionRefs ??= []).push({ pass, scene, node: new WeakRef(node), canvases: [...node.querySelectorAll('canvas')].map(canvas => new WeakRef(canvas)) })
      }, { pass, scene })
      await page.evaluate(() => { location.hash = '#/vuon-trang' })
      await page.locator('.walk-station').first().waitFor()
      await page.waitForTimeout(1500)
      await cdp.send('HeapProfiler.collectGarbage')
      await page.waitForTimeout(100)
      await cdp.send('HeapProfiler.collectGarbage')
    }
  }
  result.releasedScenes = await page.evaluate(() => window.retentionRefs.map(({ pass, scene, node, canvases }) => ({ pass, scene, sceneAlive: !!node.deref(), canvasAlive: canvases.filter(ref => ref.deref()).length })))
  assert.ok(result.releasedScenes.every(row => !row.sceneAlive && row.canvasAlive === 0), 'A disposed scene and its canvases must not be rooted by the station module')

  const isolated = await context.newPage()
  isolated.on('pageerror', error => result.errors.push(error.message))
  await isolated.route('**/src/main.ts', route => route.fulfill({ contentType: 'text/javascript', body: '' }))
  await isolated.goto(base)
  result.tileCases = await isolated.evaluate(async () => {
    await import('/src/styles/tokens.css')
    const modulePath = '/src/stations/t25/current.ts'
    const source = await fetch(modulePath).then(r => r.text())
    const artPath = source.match(/from ["']([^"']*\/art\.ts[^"']*)["']/)?.[1] || '/src/stations/t25/art.ts'
    const artSource = await fetch(artPath).then(r => r.text())
    const prefsPath = artSource.match(/from ["']([^"']*\/prefs\.ts[^"']*)["']/)?.[1] || '/src/core/prefs.ts'
    const { setTheme } = await import(prefsPath)
    const { currentScene } = await import(modulePath)
    const idle = new Map(), blobs = []
    const live = new Set(), created = [], revoked = []
    const original = { ric: window.requestIdleCallback, cic: window.cancelIdleCallback, blob: HTMLCanvasElement.prototype.toBlob, create: URL.createObjectURL, revoke: URL.revokeObjectURL }
    let id = 0
    window.requestIdleCallback = callback => { idle.set(++id, callback); return id }
    window.cancelIdleCallback = key => idle.delete(key)
    HTMLCanvasElement.prototype.toBlob = function(callback, ...args) {
      if (this.width === 384 && this.height === 128) blobs.push(callback)
      else original.blob.call(this, callback, ...args)
    }
    URL.createObjectURL = blob => { const url = original.create(blob); created.push(url); live.add(url); return url }
    URL.revokeObjectURL = url => { revoked.push(url); live.delete(url); original.revoke(url) }
    const check = (condition, message) => { if (!condition) throw new Error(message) }
    const runIdle = () => {
      check(idle.size === 1, `Expected one pending tile, got ${idle.size}`)
      const [key, callback] = idle.entries().next().value
      idle.delete(key)
      callback({ didTimeout: false, timeRemaining: () => 50 })
    }
    const flush = (index = 0) => {
      check(!!blobs[index], 'Expected an unfinished toBlob callback')
      blobs.splice(index, 1)[0](new Blob(['tile'], { type: 'image/png' }))
    }
    const finishPair = () => { runIdle(); flush(); runIdle(); flush() }
    let release = null
    function mount() {
      check(!live.size && !idle.size && !blobs.length, 'Previous case must release all tile resources')
      setTheme('light')
      document.documentElement.dataset.part = '2'
      const el = document.createElement('div'), art = document.createElement('div'), foot = document.createElement('div')
      el.className = 'scene'; art.className = 'scene-art'; foot.className = 'scene-foot'
      el.style.display = 'none' // No layout is needed to exercise the real tile generator and its cleanup.
      el.append(art, foot); document.body.append(el)
      const cleanups = []
      currentScene({
        el, art, reduced: true, quality: 'low', onCleanup: fn => cleanups.push(fn),
        fact: value => { const p = document.createElement('p'); p.textContent = typeof value === 'string' ? value : value.text; return p },
        tag: () => document.createElement('span'), prompt() {}, complete() {}, textZone() {}, chime() {},
        insight: () => document.createElement('div'), anim: fn => fn(),
      })
      release = () => { cleanups.reverse().forEach(fn => fn()); el.remove(); release = null }
      return art.querySelector('.t25c-plane')
    }
    const cases = []
    function record(name) {
      check(!live.size && !idle.size && !blobs.length, `${name}: cancelled resources remain`)
      cases.push({ name, passed: true, liveURLs: live.size })
    }
    try {
      mount(); runIdle(); flush(); release()
      record('unmount after first tile, before second idle callback')

      mount(); runIdle(); release(); flush()
      record('unmount while first toBlob is unfinished')

      mount(); runIdle(); flush(); runIdle(); release(); flush()
      record('unmount while second toBlob is unfinished')

      mount(); runIdle(); flush(); setTheme('dark')
      check(live.size === 0, 'Theme change must release the unfinished first tile')
      finishPair(); check(live.size === 2, 'The replacement pair must remain available while mounted'); release()
      record('theme change after first tile')

      const plane = mount()
      runIdle(); setTheme('dark'); runIdle(); flush(1)
      const currentFirst = created.at(-1)
      flush(0); check(live.size === 1, 'An old toBlob callback must be revoked without publishing')
      runIdle(); flush()
      check(plane.style.getPropertyValue('--t25c-calm').includes(currentFirst), 'Stale callback overwrote the current theme')
      release()
      record('out-of-order toBlob callbacks across theme change')

      mount(); finishPair(); const previous = [...live]; setTheme('dark'); runIdle(); flush()
      check(previous.every(url => live.has(url)), 'Keep the visible pair until its replacement is ready')
      runIdle(); flush()
      check(live.size === 2 && previous.every(url => !live.has(url)), 'A completed replacement must revoke the old pair')
      release()
      record('replace completed pair without dropping the visible texture early')
      check(created.length === revoked.length, 'Every created object URL must be revoked exactly once')
      return { cases, created: created.length, revoked: revoked.length, liveURLs: live.size }
    } finally {
      release?.()
      for (const url of live) original.revoke(url)
      window.requestIdleCallback = original.ric; window.cancelIdleCallback = original.cic
      HTMLCanvasElement.prototype.toBlob = original.blob
      URL.createObjectURL = original.create; URL.revokeObjectURL = original.revoke
    }
  })
  assert.equal(result.tileCases.cases.length, 6)
  assert.deepEqual(result.errors, [])
  result.passed = true
} finally {
  await browser.close()
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, JSON.stringify(result, null, 2) + '\n')
  console.log(JSON.stringify(result, null, 2))
}
