#!/usr/bin/env node
/** Exercise the shared quiz and recap through pointer, touch, review and retry. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'

const args = process.argv.slice(2)
const opt = (key, fallback) => args.includes(key) ? args[args.indexOf(key) + 1] : fallback
const base = opt('--base', 'http://localhost:5179/').replace(/\/?$/, '/')
const out = opt('--out', 'artifacts/qa/lesson-pages')
const locale = opt('--locale', 'vi')
const ids = opt('--ids', Array.from({ length: 39 }, (_, i) => i + 1).join(',')).split(',').map(Number)
const profiles = opt('--profiles', 'desktop,phone').split(',')
const sizes = { 'large-desktop': [2600, 1640], desktop: [1280, 720], phone: [390, 844], 'small-phone': [320, 667], landscape: [844, 390] }
const browser = await chromium.launch({ channel: 'chromium', args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] })
const results = []
fs.mkdirSync(out, { recursive: true })

for (const profile of profiles) {
  const [width, height] = sizes[profile]
  const touch = width <= 500 || profile === 'landscape'
  const context = await browser.newContext({
    viewport: { width, height }, colorScheme: touch ? 'light' : 'dark',
    isMobile: touch, hasTouch: touch, reducedMotion: 'no-preference',
  })
  const page = await context.newPage()
  page.setDefaultTimeout(12000)
  await context.addInitScript(() => {
    localStorage.setItem('aizen:quality', '"low"')
    if (!localStorage.getItem('aizen:progress')) localStorage.setItem('aizen:progress', JSON.stringify({ visited: [], passed: [], hints: ['part2-advice'] }))
  })
  const press = async locator => touch ? locator.tap() : locator.click()
  for (const id of ids) {
    const row = { profile, locale, station: id, steps: [] }
    const log = (action, response) => row.steps.push({ action, response })
    try {
      const file = `${opt('--content', 'src/content')}/tram-${String(id).padStart(2, '0')}${locale === 'en' ? '.en' : ''}.json`
      const { quiz } = JSON.parse(fs.readFileSync(file))
      await page.goto(base + '#/tram/' + id + '/99')
      await page.locator('.summary-text').waitFor()
      await press(page.locator('.rail-dot.is-quiz'))
      const active = page.locator('.scene:not([inert])')
      const buttons = active.locator('.lesson-choice')
      await buttons.first().waitFor()
      await page.evaluate(() => document.fonts.ready)
      const labels = await buttons.locator('.p2q-text,.qstone-text').allTextContents()
      const correct = labels.indexOf(quiz.options[quiz.answer])
      assert.notEqual(correct, -1, 'correct answer exists')
      const layout = await active.evaluate(el => {
        const bounds = el.querySelector('.scene-art').getBoundingClientRect()
        const boxes = [...el.querySelectorAll('.lesson-choice')].map(e => e.getBoundingClientRect())
        return {
          allVisible: boxes.every(r => r.top >= bounds.top - 1 && r.bottom <= bounds.bottom + 1),
          horizontalOverflow: el.querySelector('.scene-art').scrollWidth - el.querySelector('.scene-art').clientWidth,
          collision: boxes.some((a,i) => boxes.some((b,j) => i<j && Math.min(a.right,b.right)>Math.max(a.left,b.left)+1 && Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1)),
        }
      })
      row.initial = layout
      assert.equal(layout.collision, false)
      assert.ok(layout.horizontalOverflow <= 1)
      if (profile === 'desktop') assert.equal(layout.allVisible, true, 'all options fit on laptop')
      for (let i = 0; i < labels.length; i++) {
        if (i === correct) continue
        await press(buttons.nth(i))
        assert.equal(await buttons.nth(i).evaluate(e => e.classList.contains('wrong')), true)
        log(labels[i], await active.locator('.lesson-feedback').innerText())
      }
      await press(buttons.nth(correct))
      assert.equal(await buttons.nth(correct).evaluate(e => e.classList.contains('right')), true)
      assert.ok((await active.locator('.lesson-feedback').innerText()).includes(quiz.explain))
      assert.ok(await page.evaluate(id => JSON.parse(localStorage.getItem('aizen:progress')).passed.includes(id), id))
      log(labels[correct], await active.locator('.lesson-feedback').innerText())
      if ([1,19,39].includes(id)) await page.screenshot({ path: path.join(out, `${profile}-${id}-chosen.jpg`), quality: 78 })
      await press(active.locator('.lesson-primary'))
      await active.locator('.summary-text').waitFor()
      await active.evaluate(el => Promise.allSettled(el.getAnimations().map(a => a.finished)))
      log('Xem tóm lại', await active.locator('.recap-title').innerText())
      if ([1,19,39].includes(id)) await page.screenshot({ path: path.join(out, `${profile}-${id}-recap.jpg`), quality: 80 })
      const back = page.locator('.rail-btn:not(.next)')
      await press(back)
      await active.locator('.lesson-solved-note').waitFor()
      assert.equal(await active.locator('.lesson-choice.right').count(), 1)
      assert.equal(await active.locator('.lesson-choice:disabled').count(), labels.length - 1)
      log('Quay lại', await active.locator('.lesson-solved-note').innerText())
      await press(active.locator('.lesson-retry'))
      assert.equal(await active.locator('.lesson-choice.right,.lesson-choice:disabled,.lesson-feedback').count(), 0)
      assert.equal(await active.locator('.lesson-solved-note').isVisible(), false)
      await press(buttons.nth((correct + 1) % labels.length))
      assert.equal(await active.locator('.lesson-choice.wrong').count(), 1)
      await press(buttons.nth(correct))
      assert.equal(await active.locator('.lesson-choice.right').count(), 1)
      log('Làm lại, chọn sai rồi đúng', await active.locator('.lesson-feedback').innerText())
      await press(active.locator('.lesson-primary'))
      const actions = active.locator('.summary-actions a')
      await actions.first().waitFor()
      const route = new URL(page.url()).hash
      const destinations = await actions.evaluateAll(links => links.map(a => a.hash))
      for (const dest of destinations) {
        if (new URL(page.url()).hash !== route) {
          await page.goto(base + route)
          await active.locator('.summary-text').waitFor()
        }
        const link = active.locator(`.summary-actions a[href="${dest}"]`)
        await press(link)
        await page.waitForFunction(target => location.hash === target || location.hash.startsWith(target + '/'), dest)
        log('Mở đích từ Tóm lại', new URL(page.url()).hash)
      }
      row.pass = true
    } catch (e) {
      row.pass = false
      row.error = String(e).slice(0,1000)
      console.warn(locale, profile, id, row.error)
      await page.screenshot({ path: path.join(out, `${profile}-${id}-failed.jpg`), timeout: 3000 }).catch(() => {})
    }
    results.push(row)
    fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(results, null, 2))
  }
  await context.close()
}
await browser.close()
console.log(`${results.filter(r => r.pass).length}/${results.length} passed`)
if (results.some(r => !r.pass)) process.exitCode = 1
