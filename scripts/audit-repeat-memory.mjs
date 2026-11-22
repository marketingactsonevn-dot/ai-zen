/** Follow-up for warm heap growth: identical routes, GC and DOM counts after each return to the map. */
import { chromium } from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import { serveDist } from './serve-dist.mjs'

const server = await serveDist('dist')
const out = process.env.OUT || 'artifacts/qa/memory-five-passes.json'
const browser = await chromium.launch({ channel: 'chromium', args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] })
const result = { mode: 'low / reduced motion; lifecycle diagnostic, not an FPS benchmark', passes: [], errors: [] }
try {
  const context = await browser.newContext({ viewport: { width: 412, height: 823 }, reducedMotion: 'reduce', isMobile: true, hasTouch: true })
  await context.addInitScript(() => {
    localStorage.setItem('aizen:quality', '"low"')
    localStorage.setItem('aizen:progress', JSON.stringify({ visited: [], passed: [], hints: ['part2-advice'] }))
  })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  page.on('pageerror', e => result.errors.push(e.message))
  page.on('console', m => { if (m.type() === 'error' && !m.text().includes('WebGL: CONTEXT_LOST')) result.errors.push(m.text()) })
  page.on('requestfailed', r => result.errors.push(`${r.url()}: ${r.failure()?.errorText}`))
  await page.goto(`${server.url}?perf=1#/vuon-trang`)
  for (let pass = 1; pass <= 5; pass++) {
    for (let id = 20; id <= 25; id++) {
      await page.evaluate(id => { location.hash = `#/tram/${id}/99` }, id)
      await page.locator('.summary-text').waitFor()
      const count = await page.locator('.rail-dot').count()
      for (let i = 0; i < count; i++) {
        await page.locator('.rail-dot').nth(i).click()
        await page.locator(`.scene[data-scene="${i + 1}"]:not([inert])`).waitFor()
        await page.waitForTimeout(400)
      }
    }
    await page.evaluate(() => { location.hash = '#/vuon-trang' })
    await page.locator('.walk-station').first().waitFor()
    await page.waitForTimeout(4500)
    await cdp.send('HeapProfiler.collectGarbage')
    await page.waitForTimeout(800)
    await cdp.send('HeapProfiler.collectGarbage')
    const heap = await cdp.send('Runtime.getHeapUsage')
    const dom = await cdp.send('Memory.getDOMCounters')
    const counters = await page.evaluate(() => {
      const s = window.__aizen.perf.snapshot()
      return { glAlive: s.glAlive, stages: s.stages, loops: s.loops, loopsAlive: s.loopsAlive, loopsTicking: s.loopsTicking }
    })
    const row = { pass, heapMB: Math.round(heap.usedSize / 1048576 * 100) / 100, dom, ...counters }
    result.passes.push(row)
    console.log(JSON.stringify(row))
  }
} finally {
  await browser.close()
  await server.close()
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, JSON.stringify(result, null, 2))
}
if (result.errors.length) process.exitCode = 1
