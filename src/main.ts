import './core/perf' // first: the ?perf=1 HUD must see every rAF / WebGL context
import '@fontsource/noto-serif/latin-300.css'
import '@fontsource/noto-serif/latin-400.css'
import '@fontsource/noto-serif/latin-500.css'
import '@fontsource/noto-serif/latin-ext-300.css'
import '@fontsource/noto-serif/latin-ext-400.css'
import '@fontsource/noto-serif/latin-ext-500.css'
import '@fontsource/noto-serif/vietnamese-300.css'
import '@fontsource/noto-serif/vietnamese-400.css'
import '@fontsource/noto-serif/vietnamese-500.css'
import '@fontsource/noto-serif/math-300.css'
import '@fontsource/noto-serif/math-400.css'
import '@fontsource/noto-serif/math-500.css'
import '@fontsource/be-vietnam-pro/400.css'
import '@fontsource/be-vietnam-pro/500.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/ui.css'
import './styles/design-system.css'

import { h } from './core/dom'
import { L, partOfStation } from './core/content'
import { apply, onQualityChoice } from './core/prefs'
import { releasePooledStage } from './core/stage-pool'
import { initGrain } from './core/grain'
import { inkDefs } from './ui/ink'
import { topbar, setCrumb, setPart } from './ui/topbar'
import { renderMap } from './ui/map'
import { renderStation } from './ui/station'
import { partTwoAdvice } from './ui/hint'

apply()
initGrain()

const main = h('main', { id: 'main', tabindex: '-1' })
const skip = h('a', { class: 'skip', href: '#main', onClick: (e: Event) => (e.preventDefault(), main.focus()) }, L.skip)
document.body.append(inkDefs(), skip, topbar(), main)

const PART_TWO = ['#/vuon-trang', '#/bai-thi-trang', '#/do-nghe', '#/xuong-skill']
const PART_THREE = ['#/vuon-binh-minh']
let cleanup: (() => void) | null = null
let token = 0

async function route() {
  const my = ++token
  const stale = () => my !== token
  const fromRegion = Number(document.documentElement.dataset.garden) || undefined
  cleanup?.()
  cleanup = null
  main.replaceChildren()
  main.className = ''
  setCrumb(null)
  delete document.documentElement.dataset.garden

  const m = location.hash.match(/^#\/tram\/(\d+)(?:\/(\d+))?/)
  // Part 2 = its map, stations 19–39, its exam, the toolkit and the skill workshop; everything else (intro, glossary, exam, logos) counts as Part 1
  const on = (routes: string[]) => routes.some((r) => location.hash === r || location.hash.startsWith(`${r}/`))
  const part = m ? partOfStation(Number(m[1])) : on(PART_THREE) ? 3 : on(PART_TWO) ? 2 : 1
  setPart(part)
  // shortcut: Part 3 reuses the Part 2 frame and components (data-part=2) with its own dawn palette (data-world=dawn); give it its own frame keys if the two parts drift apart
  if (part >= 2) document.documentElement.dataset.part = '2'
  else delete document.documentElement.dataset.part
  if (part === 3) document.documentElement.dataset.world = 'dawn'
  else delete document.documentElement.dataset.world

  if (m) {
    const c = await renderStation(main, Number(m[1]), Math.max(0, Number(m[2] ?? 1) - 1), stale)
    if (stale()) c?.()
    else cleanup = c
  } else if (location.hash === '#/tu-dien') {
    const mod = await import('./extras/glossary')
    if (!stale()) cleanup = mod.render(main)
  } else if (location.hash === '#/bai-thi' || location.hash === '#/bai-thi-trang') {
    const mod = await import('./extras/exam')
    if (!stale()) cleanup = mod.render(main, { part })
  } else if (location.hash === '#/do-nghe') {
    main.className = 'scroll-page'
    const mod = await import('./extras/toolkit')
    if (!stale()) cleanup = mod.render(main)
  } else if (/^#\/xuong-skill(\/\d+)?$/.test(location.hash)) {
    main.className = 'scroll-page'
    const mod = await import('./extras/xuong-skill')
    if (!stale()) cleanup = mod.render(main)
  } else if (location.hash === '#/logos') {
    main.className = 'scroll-page'
    const { renderLogos } = await import('./ui/logos-page')
    if (!stale()) cleanup = renderLogos(main)
  } else {
    // '#/' = home (title in the mist, then into the garden); '#/vuon' = the garden map directly; '#/vuon-trang' = Part 2
    cleanup = renderMap(main, { part, fromRegion, withIntro: part === 1 && location.hash !== '#/vuon' })
  }
  releasePooledStage()
  if (location.hash === '#/vuon-trang' && !stale()) partTwoAdvice()
}

addEventListener('hashchange', route)
// Re-mount the current scene when the viewer changes quality (renderer DPR, particle counts…).
// Auto-low updates CSS and active WebGL DPR without remounting; geometry detail changes from the next scene.
onQualityChoice(route)
route()
