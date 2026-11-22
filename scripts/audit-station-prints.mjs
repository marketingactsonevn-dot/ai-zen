#!/usr/bin/env node
/** Verify the three independently illustrated pages through the station UI on
 * Retina desktop and touch screens. Pass --base file:///.../AI-Zen.html for the offline edition. */
import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { chromium, webkit } from 'playwright'

const args = process.argv.slice(2)
const option = (key, fallback) => args.includes(key) ? args[args.indexOf(key) + 1] : fallback
const profiles = {
  desktop: { width: 2018, height: 1594, dpr: 2, theme: 'dark' },
  'wide-1x': { width: 2560, height: 1440, dpr: 1, theme: 'light' },
  laptop: { width: 1280, height: 720, dpr: 2, theme: 'light' },
  tablet: { width: 820, height: 1180, dpr: 2, theme: 'dark', touch: true },
  zoom: { width: 2018, height: 1200, dpr: 2.2, theme: 'light' },
  phone: { width: 390, height: 844, dpr: 3, theme: 'light', touch: true },
  compact: { width: 320, height: 568, dpr: 2, theme: 'dark', touch: true },
  landscape: { width: 844, height: 390, dpr: 3, theme: 'dark', touch: true },
}
const base = option('--base', 'http://localhost:5179/').split('#')[0]
const output = option('--out', 'artifacts/qa/station-prints')
const stations = option('--ids', Array.from({ length: 39 }, (_, i) => i + 1).join(',')).split(',').map(Number)
const selectedProfiles = option('--profiles', 'desktop,phone').split(',')
const engine = option('--engine', 'chromium')
const locale = option('--locale', 'vi')
const results = []
const errors = []
await mkdir(output, { recursive: true })

const browser = engine === 'webkit'
  ? await webkit.launch()
  : await chromium.launch({ channel: 'chromium', args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] })
try {
  for (const name of selectedProfiles) {
    const profile = profiles[name]
    assert.ok(profile, 'unknown viewport ' + name)
    const { width, height, dpr, theme, touch = false } = profile
    const context = await browser.newContext({
      viewport: { width, height }, deviceScaleFactor: dpr, isMobile: touch, hasTouch: touch,
      reducedMotion: 'reduce', colorScheme: theme,
    })
    await context.addInitScript(() => {
      if (!localStorage.getItem('aizen:progress')) localStorage.setItem('aizen:progress', JSON.stringify({ visited: [], passed: [], hints: ['part2-advice'] }))
    })
    const tab = await context.newPage()
    tab.setDefaultTimeout(12000)
    tab.on('pageerror', e => errors.push({ profile: name, route: tab.url(), error: String(e) }))
    const press = locator => touch ? locator.tap() : locator.click()
    const drawn = new Set()
    tab.on('request', req => {
      if (/station-(prints|masks)|\d{2}-(entry|quiz|recap)(-mask)?(-[\w-]+)?\.webp/.test(req.url())) {
        errors.push({ profile: name, route: tab.url(), error: 'Fetched raster artwork on a drawn page' })
      }
    })

    async function inspect(id, kind) {
      const key = String(id).padStart(2, '0') + '-' + kind
      const art = tab.locator('canvas.station-ink[data-illustration="' + key + '"]')
      await art.waitFor()
      const result = await art.evaluate(async canvas => {
        await document.fonts.ready
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        const rect = canvas.getBoundingClientRect()
        const frame = canvas.parentElement
        const spread = frame.parentElement
        const scroll = spread.closest('.scene-art,.chapter')
        const style = getComputedStyle(canvas)
        let intersection = 0
        const selector = '.chapter-script,.lesson-question,.lesson-options,.lesson-quiz-actions,.lesson-kicker,.summary-text,.summary-actions'
        for (const node of spread.querySelectorAll(selector)) {
          const t = node.getBoundingClientRect()
          intersection += Math.max(0, Math.min(t.right, rect.right) - Math.max(t.left, rect.left)) *
            Math.max(0, Math.min(t.bottom, rect.bottom) - Math.max(t.top, rect.top))
        }
        const sample = document.createElement('canvas')
        sample.width = 96
        sample.height = 64
        const ctx = sample.getContext('2d', { willReadFrequently:true })
        ctx.drawImage(canvas, 0, 0, 96, 64)
        const rgba = ctx.getImageData(0, 0, 96, 64).data
        let marks = 0
        for (let i = 3; i < rgba.length; i += 4) if (rgba[i] > 12) marks++
        const hash = await crypto.subtle.digest('SHA-256', rgba)
        return {
          signature: [...new Uint8Array(hash)].map(n => n.toString(16).padStart(2,'0')).join(''),
          backing: [canvas.width, canvas.height], painted: [rect.width, rect.height],
          position: [rect.left, rect.top], devicePixelRatio,
          pixelsPerDevicePixel: Math.min(canvas.width / rect.width, canvas.height / rect.height) / devicePixelRatio,
          inkFraction: marks / (96 * 64), intersection, overflowX: scroll.scrollWidth - scroll.clientWidth,
          horizontalFit: rect.left >= -1 && rect.right <= innerWidth + 1,
          theme: document.documentElement.dataset.theme, filter: style.filter, mask: style.maskImage,
          rasterElements: frame.querySelectorAll('img,picture,image').length,
        }
      })
      results.push({ profile: name, id, kind, ...result })
      assert.ok(result.painted.every(n => n >= 60), key + ' drawing is too small')
      assert.ok(result.pixelsPerDevicePixel >= .99, key + ' drawing is upscaled')
      assert.ok(result.inkFraction > .005, key + ' drawing is blank')
      assert.ok(!drawn.has(result.signature), key + ' has a duplicate drawing')
      drawn.add(result.signature)
      assert.ok(result.intersection < 1 && result.overflowX <= 1 && result.horizontalFit, key + ' overlaps or overflows')
      assert.equal(result.theme, theme)
      assert.equal(result.mask, 'none')
      assert.equal(result.filter, 'none')
      assert.equal(result.rasterElements, 0)
      if (args.includes('--capture')) {
        await tab.screenshot({ path: path.join(output, name + '-' + key + '.jpg'), quality: 84, scale: 'css' })
      }
      // Inspect the actual composite as well as the drawing buffer.
      const pixels = await art.screenshot({ type: 'png', scale: 'css' })
      const paintedFraction = await tab.evaluate(async data => {
        const rendered = new Image()
        rendered.src = 'data:image/png;base64,' + data
        await rendered.decode()
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 64
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        ctx.drawImage(rendered, 0, 0, 64, 64)
        const rgba = ctx.getImageData(0, 0, 64, 64).data
        const backdrop = [0, 1, 2].map(c => {
          const corners = [0, 63, 4032, 4095].map(i => rgba[i * 4 + c]).sort((a,b) => a-b)
          return (corners[1] + corners[2]) / 2
        })
        let marks = 0
        for (let i = 0; i < rgba.length; i += 4) {
          if (backdrop.some((color,c) => Math.abs(rgba[i+c] - color) > 18)) marks++
        }
        return marks / 4096
      }, pixels.toString('base64'))
      results.at(-1).paintedFraction = paintedFraction
      assert.ok(paintedFraction > .006, key + ' was invisible in the screenshot')
    }

    async function checkFeedback(button) {
      const note = tab.locator('.lesson-feedback')
      assert.equal(await button.getAttribute('aria-describedby'), await note.getAttribute('id'))
      assert.ok((await note.innerText()).trim().length > 0)
      const readable = await note.evaluate(node => {
        const surface = node.closest('.scene-art').getBoundingClientRect()
        const rect = node.getBoundingClientRect()
        const choice = node.previousElementSibling.getBoundingClientRect()
        return rect.width > 0 && rect.height > 0 && rect.left >= surface.left - 1 &&
          rect.right <= surface.right + 1 && rect.top >= choice.bottom - 1 &&
          rect.top < surface.bottom && rect.bottom > surface.top
      })
      assert.ok(readable, 'Answer explanation is clipped, covered, or out of view')
    }

    async function checkLiveDrawing() {
      const art = tab.locator('canvas.station-ink')
      async function pixels() {
        return art.evaluate(async c => {
          await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
          const probe = document.createElement('canvas')
          probe.width = 64; probe.height = 48
          const ctx = probe.getContext('2d', { willReadFrequently:true })
          ctx.drawImage(c, 0, 0, 64, 48)
          return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', ctx.getImageData(0,0,64,48).data))).join(',')
        })
      }
      const first = await pixels()
      await press(tab.locator('.settings-trigger'))
      const themeOption = tab.locator('.settings-option').first()
      await press(themeOption)
      assert.notEqual(await pixels(), first, 'Mounted drawing did not follow live color change')
      await press(themeOption)
      assert.equal(await pixels(), first, 'Original ink palette was not restored')
      await press(tab.locator('.settings-trigger'))
      const initial = await art.evaluate(c => [c.width, c.height])
      await tab.setViewportSize({ width: 690, height: 430 })
      await pixels()
      assert.notDeepEqual(await art.evaluate(c => [c.width,c.height]), initial, 'Backing surface did not resize')
      await tab.setViewportSize({ width, height })
      await pixels()
      assert.deepEqual(await art.evaluate(c => [c.width,c.height]), initial)
    }

    for (const id of stations) {
      try {
        const quizData = path.join('src/content', 'tram-' + String(id).padStart(2, '0') + (locale === 'en' ? '.en' : '') + '.json')
        const { quiz } = JSON.parse(await readFile(quizData, 'utf8'))
        await tab.goto(base + '#/tram/' + id, { waitUntil: 'domcontentloaded' })
        await inspect(id, 'entry')
        if (id === stations[0]) await checkLiveDrawing()
        assert.equal(await tab.locator('.scenes .scene').count(), 0, 'gameplay mounted over the station entrance')
        await press(tab.locator('.chapter-skip'))
        await tab.locator('.chapter').waitFor({ state: 'detached' })
        await press(tab.locator('.rail-dot.is-quiz'))
        await inspect(id, 'quiz')
        const options = tab.locator('.lesson-choice')
        const labels = await options.locator('.p2q-text,.qstone-text').allTextContents()
        const answer = labels.indexOf(quiz.options[quiz.answer])
        assert.notEqual(answer, -1)
        for (let i = 0; i < labels.length; i++) {
          if (i === answer) continue
          await press(options.nth(i))
          assert.ok(await options.nth(i).evaluate(b => b.classList.contains('wrong')))
          await checkFeedback(options.nth(i))
        }
        await press(options.nth(answer))
        assert.ok((await tab.locator('.lesson-feedback').innerText()).includes(quiz.explain))
        await checkFeedback(options.nth(answer))
        await press(tab.locator('.lesson-retry'))
        assert.equal(await tab.locator('.lesson-feedback').count(), 0)
        await press(options.nth(answer))
        await press(tab.locator('.lesson-primary'))
        await inspect(id, 'recap')
        const actions = tab.locator('.summary-actions a')
        assert.ok(await actions.count() > 0)
        const recap = tab.url()
        for (const action of await actions.all()) {
          await action.scrollIntoViewIfNeeded()
          assert.ok(await action.evaluate(node => {
            const rect = node.getBoundingClientRect()
            return node.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))
          }), 'summary action is covered')
          const target = await action.getAttribute('href')
          await press(action)
          await tab.waitForFunction(hash => location.hash === hash, target)
          await tab.locator('[data-layout="recap"]').waitFor({ state: 'detached' })
          await tab.goBack({ waitUntil: 'commit' })
          await tab.locator('[data-layout="recap"]').waitFor()
          assert.equal(tab.url(), recap, 'Back did not restore the summary')
        }
      } catch (error) {
        errors.push({ profile: name, id, route: tab.url(), error: String(error) })
      }
    }
    console.log(name, results.filter(row => row.profile === name).length, 'pages,', errors.filter(row => row.profile === name).length, 'errors')
    await context.close()
  }
} finally {
  await browser.close()
}
await writeFile(path.join(output, 'results.json'), JSON.stringify({ engine, base, results, errors }, null, 2))
if (errors.length) {
  console.error(errors.slice(0, 8))
  process.exitCode = 1
}
