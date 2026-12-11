#!/usr/bin/env node
/** Functional coverage of both gardens, all station scenes, quiz buttons and navigation.
 * npm run build && node scripts/audit-app.mjs [--dist dist/en] [--quick]
 * This checks behavior/layout, not frame-rate; use perf-walk for controlled performance runs.
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'
import { serveDist } from './serve-dist.mjs'
const args = process.argv.slice(2)
const option = (key, fallback) => args.includes(key) ? args[args.indexOf(key) + 1] : fallback
const dist = option('--dist', 'dist')
const quick = args.includes('--quick')
const en = path.basename(dist) === 'en'
const out = option('--out', `artifacts/qa/smoke${en ? '-en' : ''}.json`)
const server = await serveDist(dist)
const browser = await chromium.launch({ channel: 'chromium', args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] })
const report = { dist, profiles: [], errors: [] }
try {
  for (const profile of [
    { name: 'desktop', viewport: { width: 1365, height: 900 }, quality: 'high', colorScheme: 'dark' },
    { name: 'phone', viewport: { width: 390, height: 844 }, quality: 'low', colorScheme: 'light', isMobile: true, hasTouch: true },
  ]) {
    const context = await browser.newContext({ viewport: profile.viewport, colorScheme: profile.colorScheme, isMobile: profile.isMobile, hasTouch: profile.hasTouch, reducedMotion: 'reduce' })
    await context.addInitScript((quality) => {
      localStorage.setItem('aizen:quality', JSON.stringify(quality))
      localStorage.setItem('aizen:progress', JSON.stringify({ visited: [], passed: [], hints: ['part2-advice'] }))
    }, profile.quality)
    const page = await context.newPage()
    page.on('pageerror', (e) => report.errors.push({ profile: profile.name, url: page.url(), error: e.message }))
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('WebGL: CONTEXT_LOST')) report.errors.push({ profile: profile.name, url: page.url(), error: m.text() }) })
    const record = { name: profile.name, maps: 0, stations: 0, scenes: 0, quizzes: 0, extras: 0, maxContexts: 0 }
    report.profiles.push(record)
    for (const [hash, total] of [['#/vuon', 18], ['#/vuon-trang', 21]]) {
      await page.goto(`${server.url}?perf=1${hash}`)
      await page.locator('.garden-browse').click()
      assert.equal(await page.locator('.garden-index[open] .garden-index-item').count(), total)
      await page.locator('.garden-search').fill('a word that cannot match 973486')
      assert.equal(await page.locator('.garden-index-item:visible').count(), 0)
      await page.locator('.garden-search').fill(hash === '#/vuon' ? 'token' : 'agent')
      assert.ok(await page.locator('.garden-index-item:visible').count() > 0)
      await page.locator('.garden-search').fill('')
      await page.keyboard.press('Escape')
      assert.equal(await page.locator('.garden-index[open]').count(), 0)
      assert.equal(await page.evaluate(() => document.activeElement?.className), 'garden-browse')
      const regions = page.locator('.walk-region[data-region]')
      let accessibleStations = 0
      for (const region of await regions.all()) {
        await region.click()
        const id = await region.getAttribute('data-region')
        await page.waitForSelector(`.garden-scenery[data-clearing="${id}"]`)
        const plots = page.locator('.walk-station[href]')
        await plots.first().waitFor()
        for (const station of await plots.all()) {
          await station.scrollIntoViewIfNeeded()
          assert.ok(await station.evaluate(el => {
            const r = el.getBoundingClientRect()
            return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2))
          }), `station occluded in ${profile.name}/${hash}`)
          accessibleStations++
        }
      }
      assert.equal(accessibleStations, total)
      const about = page.locator('.walk-info').last()
      await about.click()
      const note = page.locator('.walk-tip:visible')
      assert.equal(await note.count(), 1)
      assert.ok(await note.evaluate(el => el.scrollWidth <= el.clientWidth + 1))
      await about.press('Escape')
      assert.equal(await note.count(), 0)
      assert.ok(await page.locator('.garden-scenery-art').evaluate(el => {
        const rect = el.getBoundingClientRect()
        return el.width >= Math.round(rect.width * devicePixelRatio) - 2
      }))
      record.maps++
    }
    // 42 = III·03, Part 3's sample station (the only one built so far)
    const ids = [...(quick ? [1, 5, 9, 13, 18, 19, 22, 25, 31, 34, 36, 38, 39] : Array.from({ length: 39 }, (_, i) => i + 1)), 42]
    for (const id of ids) {
      await page.evaluate((id) => { location.hash = `#/tram/${id}` }, id)
      await page.waitForFunction((id) => location.hash === `#/tram/${id}` && document.querySelector('.chapter-skip'), id)
      await page.locator('.chapter-skip').click()
      await page.waitForFunction(id => location.hash === `#/tram/${id}/1`, id)
      const count = await page.locator('.rail-dot').count()
      assert.ok(count >= 3, `station ${id} scenes missing`)
      for (let scene = 1; scene <= count; scene++) {
        await page.waitForSelector(`.scene[data-scene="${scene}"]:not([inert])`)
        await page.waitForTimeout(60)
        assert.equal(await page.locator('.scene').count(), 1, `duplicate scenes station ${id}`)
        assert.equal(await page.locator('.rail-count').innerText(), `${scene} / ${count}`)
        assert.equal(await page.locator('.player-loading').count(), 0, `station ${id}/${scene} render failure`)
        const gl = await page.evaluate(() => window.__aizen.perf.snapshot().glAlive)
        record.maxContexts = Math.max(record.maxContexts, gl)
        assert.ok(gl <= 1, `station ${id}/${scene} retained ${gl} WebGL contexts`)
        if (scene === count - 1) {
          const quiz = JSON.parse(fs.readFileSync(`src/content/tram-${String(id).padStart(2, '0')}${en ? '.en' : ''}.json`, 'utf8')).quiz
          const rightText = quiz.options[quiz.answer]
          const buttons = page.locator(id >= 19 ? '.p2q-stone' : '.qstone')
          if (await buttons.count()) {
            let matched = false
            for (let n = 0; n < await buttons.count(); n++) {
              if ((await buttons.nth(n).textContent()).includes(rightText)) { await buttons.nth(n).click({ timeout: 4000 }); matched = true; break }
            }
            assert.ok(matched, `quiz answer not found ${id}`)
            assert.ok(await page.evaluate((id) => JSON.parse(localStorage.getItem('aizen:progress')).passed.includes(id), id), `quiz not completed ${id}`)
            record.quizzes++
          } else throw new Error(`quiz controls missing ${id}`)
        }
        record.scenes++
        if (scene < count) await page.locator('.rail-btn.next').click()
      }
      record.stations++
      if (id % 5 === 0) console.log(`${profile.name}: ${record.stations} stations, ${record.scenes} scenes`)
    }
    for (const hash of ['#/tu-dien', '#/bai-thi', '#/bai-thi-trang', '#/do-nghe', '#/xuong-skill', '#/logos']) {
      await page.evaluate((hash) => { location.hash = hash }, hash)
      await page.waitForTimeout(250)
      assert.ok(await page.locator('#main').innerText(), `empty extras ${hash}`)
      assert.equal(await page.locator('.scene').count(), 0)
      assert.equal(await page.evaluate(() => window.__aizen.perf.snapshot().glAlive), 0)
      record.extras++
    }
    await context.close()
  }
  assert.deepEqual(report.errors, [], 'browser errors')
  report.passed = true
} catch (error) {
  report.passed = false
  report.failure = String(error.stack || error)
  throw error
} finally {
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, JSON.stringify(report, null, 2))
  console.log(JSON.stringify(report, null, 2))
  await browser.close()
  server.close()
}
