#!/usr/bin/env node
/** Targeted runtime regressions. Start Vite first; BASE_URL overrides http://localhost:5179. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'

const browser = await chromium.launch({ headless: true })
try {
  const page = await browser.newPage({ deviceScaleFactor: 2, reducedMotion: 'no-preference' })
  // Test the runtime independently of whichever lesson happens to be the user's last open route.
  await page.route('**/src/main.ts', route => route.fulfill({ contentType: 'text/javascript', body: '' }))
  await page.route('**/@vite/client', route => route.fulfill({ contentType: 'text/javascript', body: '' }))
  await page.goto(process.env.BASE_URL || 'http://localhost:5179/')
  const result = await page.evaluate(async () => {
    const { createStage } = await import('/src/core/three-stage.ts')
    // Vite may append HMR versions while other files are being edited. Import the same singleton
    // modules as the stage, rather than a second prefs/counter instance without that version.
    const source = await fetch('/src/core/three-stage.ts').then(response => response.text())
    const dependency = name => source.match(new RegExp(`from ["']([^"']*/${name}\\.ts[^"']*)["']`))?.[1]
    const { setAutoLow, setQuality } = await import(dependency('prefs') || '/src/core/prefs.ts')
    const { counters } = await import(dependency('perf') || '/src/core/perf.ts')
    const delay = ms => new Promise(resolve => setTimeout(resolve, ms))
    const host = document.createElement('div')
    host.style.cssText = 'position:fixed;left:0;top:0;width:320px;height:240px'
    document.body.append(host)
    const before = { ...counters }
    const stage = createStage(host)
    if (!stage) throw new Error('WebGL is required for the stage regression')
    let geometryDisposals = 0, materialDisposals = 0
    const geometry = { dispose: () => geometryDisposals++ }
    const material = { dispose: () => materialDisposals++ }
    for (let i = 0; i < 32; i++) {
      const object = stage.scene.clone(false)
      object.geometry = geometry
      object.material = material
      stage.scene.add(object)
    }
    let resolveCompile
    stage.renderer.compileAsync = () => new Promise(resolve => { resolveCompile = resolve })
    let callbacks = 0, resizes = 0
    stage.onFrame(() => callbacks++)
    const setSize = stage.renderer.setSize.bind(stage.renderer)
    stage.renderer.setSize = (...args) => { resizes++; return setSize(...args) }
    await delay(200)
    const pendingCallbacks = callbacks
    const duplicateResize = resizes
    const highDpr = stage.renderer.getPixelRatio()
    const autoLow = setAutoLow()
    const lowDpr = stage.renderer.getPixelRatio()
    stage.dispose()
    stage.dispose()
    resolveCompile?.()
    await delay(50)
    const callbacksAfterDispose = callbacks
    const after = { ...counters }
    const custom = createStage(host, { animate: false, dpr: [1.5, 1] })
    if (!custom) throw new Error('WebGL unavailable for custom DPR regression')
    const customLow = custom.renderer.getPixelRatio()
    setQuality('high')
    const customHigh = custom.renderer.getPixelRatio()
    custom.dispose()
    host.remove()
    return { pendingCallbacks, duplicateResize, highDpr, autoLow, lowDpr, callbacksAfterDispose, before, after, customLow, customHigh, geometryDisposals, materialDisposals }
  })
  assert.equal(result.pendingCallbacks, 1, 'The scene must sleep while the first shaders compile')
  assert.equal(result.duplicateResize, 0, 'The first ResizeObserver report must not reallocate an unchanged canvas')
  assert.equal(result.highDpr, 2)
  assert.equal(result.autoLow, true)
  assert.equal(result.lowDpr, 1.25, 'Auto-low must lower the active GPU buffer immediately')
  assert.equal(result.callbacksAfterDispose, result.pendingCallbacks)
  assert.deepEqual(result.after, result.before, 'Disposal must return all stage/loop counters to baseline')
  assert.equal(result.customLow, 1)
  assert.equal(result.customHigh, 1.5, 'Part 2 custom DPR caps must follow quality changes')
  assert.equal(result.geometryDisposals, 1, 'Shared geometry must be released once')
  assert.equal(result.materialDisposals, 1, 'Shared material must be released once')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.evaluate(async () => {
    const { createStage } = await import('/src/core/three-stage.ts')
    const host = document.createElement('div')
    host.style.cssText = 'position:fixed;left:0;top:0;width:320px;height:240px'
    document.body.append(host)
    window.stageRegression = { host, stage: createStage(host), frames: 0 }
    window.stageRegression.stage.onFrame(() => window.stageRegression.frames++)
  })
  await page.waitForTimeout(150)
  const reducedFrames = await page.evaluate(() => window.stageRegression.frames)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.waitForTimeout(200)
  const resumedFrames = await page.evaluate(() => {
    const state = window.stageRegression
    state.stage.dispose()
    state.host.remove()
    return state.frames
  })
  assert.ok(reducedFrames <= 2, 'Reduced motion should only render the initial still frame')
  assert.ok(resumedFrames > reducedFrames + 2, 'Animation must resume if reduced motion is disabled after mount')
  const report = JSON.stringify({ passed: true, ...result, reducedFrames, resumedFrames }, null, 2)
  const output = process.env.CORE_OUT || 'artifacts/qa/core-runtime.json'
  fs.mkdirSync(path.dirname(output), { recursive: true })
  fs.writeFileSync(output, report + '\n')
  console.log(report)
} finally {
  await browser.close()
}
