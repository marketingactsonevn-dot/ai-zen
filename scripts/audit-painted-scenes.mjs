/** Exercise the three Moon Garden comparisons in the actual standalone editions. */
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import { chromium, webkit } from 'playwright'

for (const [engine, device] of [[chromium, 'desktop'], [webkit, 'phone']]) {
  const browser = await engine.launch(engine === chromium ? { channel: 'chromium' } : {})
  try {
    for (const [filename, language] of [['AI-Zen.html', 'vi'], ['AI-Zen-English.html', 'en']]) {
      const file = pathToFileURL(path.resolve('deliverables/current', filename))
      const phone = device === 'phone'
      const context = await browser.newContext({
        offline: true, reducedMotion: 'reduce', hasTouch: phone, isMobile: phone,
        viewport: phone ? { width: 375, height: 812 } : { width: 1440, height: 900 },
      })
      try {
        const page = await context.newPage()
        const errors = []
        page.on('pageerror', e => errors.push(e.message))
        const go = async hash => {
          await page.goto(file.href + '?perf=1' + hash)
          await page.locator('.rail-dot').first().waitFor()
          assert.equal(await page.locator('html').getAttribute('lang'), language)
        }
        const painted = async () => assert.equal(await page.evaluate(() => window.__aizen.perf.snapshot().glMade), 0)
        await go('#/tram/26/1')
        const lamps = page.locator('.t26l-lamp')
        async function checkLampLayout() {
          await page.locator('.t26l-sand').waitFor()
          const layout = await page.evaluate(async () => {
            await document.fonts.ready
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
            const bounds = selector => document.querySelector(selector).getBoundingClientRect()
            const center = r => (r.left + r.right) / 2
            const sand = bounds('.t26l-sand'), card = bounds('.t26l-card')
            const statue = document.querySelector('.t26l-folds').getScreenCTM().e
            const hits = [...document.querySelectorAll('.t26l-lamp')].map(el => center(el.getBoundingClientRect()))
            return {
              offsets: [statue, center(sand), center(card), (hits[0] + hits[3]) / 2, (hits[1] + hits[2]) / 2].map(x => x - innerWidth / 2),
              belowArt: card.top - sand.bottom, aboveFooter: bounds('.scene-foot').top - card.bottom,
            }
          })
          assert.ok(layout.offsets.every(n => Math.abs(n) <= 1), 'Garden, labels and reading panel must share the screen center')
          assert.ok(layout.belowArt >= 4 && layout.aboveFooter >= -1, 'Reading panel must fit between the garden and the footer: ' + JSON.stringify(layout))
        }
        await checkLampLayout()
        await page.locator('.t26l-key button').nth(0).click()
        await checkLampLayout()
        for (let i = 1; i < 4; i++) {
          if (phone) await lamps.nth(i).tap()
          else await page.keyboard.press(String(i + 1))
          assert.equal(await lamps.nth(i).getAttribute('aria-pressed'), 'true')
        }
        await page.locator('.scene-insight').waitFor()
        await checkLampLayout()
        await painted()

        await go('#/tram/28/2')
        const tools = page.locator('.t28-field-button')
        await page.emulateMedia({ reducedMotion: 'no-preference' })
        await tools.first().click()
        await page.waitForFunction(() => document.querySelector('.t28-field-water')?.getAttribute('stroke-dasharray') !== '0 41')
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.waitForFunction(() => [...document.querySelectorAll('.t28-field-water')].every(p => p.getAttribute('stroke-dasharray') === '40 41'))
        await tools.nth(1).focus()
        await page.keyboard.press('Enter')
        await page.locator('.scene-insight').waitFor()
        assert.equal(await tools.nth(1).getAttribute('aria-pressed'), 'true')
        await painted()

        await go('#/tram/31/4')
        const chips = page.locator('.t31r-chip')
        const choice = page.locator('.t31r-pick')
        await chips.first().click()
        await chips.first().click()
        assert.equal(await choice.first().isVisible(), false)
        await chips.nth(1).click()
        assert.equal(await page.locator('.t31r-chip.read').count(), 2)
        await choice.nth(1).click()
        assert.equal(await page.locator('.scene-insight').count(), 0)
        await choice.first().focus()
        await page.keyboard.press('Enter')
        await page.locator('.scene-insight').waitFor()
        await page.locator('.g11-take').click()
        await page.locator('.g11-sheet:not([hidden])').waitFor()
        await painted()
        // The basket buttons live inside the paper landscape. They must stay reachable
        // by assistive technology while the visitor changes the OS motion preference.
        await go('#/tram/26/4')
        const baskets = page.locator('.p2d-prop .t26s-bin')
        await baskets.first().waitFor()
        assert.equal(await baskets.first().evaluate(el => !!el.closest('[aria-hidden="true"]')), false)
        const world = page.locator('.p2d-world')
        const readTilt = () => world.evaluate(el => el.style.transform)
        const still = await readTilt()
        const landscape = page.locator('.p2d')
        const point = await landscape.evaluate(el => {
          const box = el.getBoundingClientRect()
          return { clientX: box.x + box.width * .8, clientY: box.y + box.height * .6, pointerType: 'mouse' }
        })
        await page.emulateMedia({ reducedMotion: 'no-preference' })
        await page.waitForFunction(() => document.documentElement.dataset.motion === 'standard')
        await landscape.dispatchEvent('pointermove', point)
        await page.waitForFunction(value => document.querySelector('.p2d-world').style.transform !== value, still)
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.waitForFunction(value => document.querySelector('.p2d-world').style.transform === value, still)
        await landscape.dispatchEvent('pointermove', point)
        assert.equal(await readTilt(), still)
        await go('#/tram/36/2')
        const canvasPen = page.locator('.t36p-pen.t36p-canvas')
        const depthPen = page.locator('.t36p-pen.t36p-three')
        await canvasPen.click()
        await page.waitForTimeout(200)
        await painted()
        await page.locator('.t36p-view').focus()
        await page.keyboard.press('ArrowRight')
        // Back to the current flat pen before the delayed brush sweep commits.
        await depthPen.evaluate(el => el.click())
        await canvasPen.evaluate(el => el.click())
        await page.waitForTimeout(220)
        assert.equal(await canvasPen.getAttribute('aria-pressed'), 'true')
        await painted()
        await depthPen.click()
        await page.locator('.t36p-frame.is-3d, .t36p-svgslot svg').first().waitFor()
        if (await page.locator('.t36p-frame.is-3d').count()) {
          assert.equal(await page.evaluate(() => window.__aizen.perf.snapshot().glAlive), 1)
          await page.locator('.t36p-frame .p2s3').focus()
        } else {
          await page.locator('.t36p-view').focus()
        }
        await page.keyboard.press('ArrowRight')
        await page.locator('.scene-insight').waitFor()
        await go('#/tram/31/4')
        assert.equal(await page.evaluate(() => window.__aizen.perf.snapshot().glAlive), 0)
        assert.deepEqual(errors, [])
        console.log(language, device, 'painted scenes, motion preference and depth pen passed offline')
      } finally { await context.close() }
    }
  } finally { await browser.close() }
}
