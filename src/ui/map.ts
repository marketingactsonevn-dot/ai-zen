import { fill, h, s } from '../core/dom'
import mapCopy from '../content/map-ui.json'
import { ALL_STATIONS, L, PARTS, SITE, displayNo, gardensOfPart, stationsOfPart } from '../core/content'
import type { StationMeta } from '../core/content'
import { STATIONS } from '../stations/registry'
import { progress } from '../core/progress'
import { cssVar, onPrefs, prefs } from '../core/prefs'
import { gsap } from '../core/anim'
import { createLoop } from '../core/loop'
import { lightNet, prefetchStation, prefetchThree, whenIdle } from './prefetch'
import { icon } from './icons'
import { bridgeLink } from './moon-garden'
import { gardenScenery, touchedGround } from './garden-scenery'
import './map-page.css'

type Point = { x: number; y: number }

// Interpolate through each walking point so every station is physically on the track.
function inkPath(points: Point[]) {
  let path = `M${points[0].x},${points[0].y}`
  for (let i = 1; i < points.length; i++) {
    const last = points[i - 1], point = points[i]
    const before = points[Math.max(0, i - 2)], next = points[Math.min(i + 1, points.length - 1)]
    path += ` C${last.x + (point.x - before.x) / 7},${last.y + (point.y - before.y) / 7} ${point.x - (next.x - last.x) / 7},${point.y - (next.y - last.y) / 7} ${point.x},${point.y}`
  }
  return path
}

function trailMarker(moon: boolean) {
  const body = moon
    ? 'M22 7Q22 3 25 2Q29 4 28 7L28 9Q32 15 43 17L41 20L33 20L33 31L28 34L29 40L36 42L35 45H15L14 43L21 40L22 33L17 31L17 20L8 20L7 17Q18 14 22 9Z'
    : 'M15 44Q17 36 15 29L14 15Q14 11 18 10L27 5Q31 4 34 6L37 14L35 42Q25 47 15 44Z'
  const etching = moon
    ? 'M11 17q13 3 28 0M21 33h8m-6 6h5M17 43h16M25 10v2'
    : 'M18 13l10-5m5 1l-3 4-1 24m3-5l2-9m-15 2l1 11m1 6l8-1'
  return s('svg', { class: 'walk-marker', viewBox: '0 0 50 50', 'aria-hidden': 'true' },
    s('ellipse', { class: 'walk-marker-shadow', cx: 25, cy: 44, rx: 19, ry: 3 }),
    s('path', { class: 'walk-marker-body', d: body }),
    s('path', { class: 'walk-marker-cut', d: etching }),
    s('path', { class: 'walk-marker-light', d: moon ? 'M20 21h10v9H20Z' : 'M21 19l5-2-.7 6-4.8 2z' }),
    s('path', { class: 'walk-marker-cut', d: moon ? 'M25 21v9' : 'M22 23l3-4' }))
}

function trailSign() {
  return s('svg', { class: 'walk-signpost', viewBox: '0 0 54 50', 'aria-hidden': 'true' },
    s('ellipse', { class: 'walk-marker-shadow', cx: 24, cy: 45, rx: 18, ry: 3 }),
    s('path', { class: 'walk-sign-body', d: 'M20 5L23 4L26 44L22 45Z M6 10L39 7L48 13L40 20L7 23Z' }),
    s('path', { class: 'walk-marker-cut', d: 'M11 14l14-1m-11 5l14-1m5-6l7 3-6 4' }))
}

function gardenGesture(terrain: 'sky' | 'sand' | 'water', moon: boolean, x: number, y: number) {
  const trail = h('span', { class: 'walk-touch', 'data-surface': terrain, 'aria-hidden': 'true',
    style: `left:${x}px;top:${y}px;--face:${Math.sin(x) < 0 ? 1 : -1}` })
  if (terrain === 'water') {
    const carp = s('svg', { class: 'walk-koi', viewBox: '0 0 72 31' },
      s('path', { class: 'walk-koi-ink', d: 'M63 13Q55 4 43 6L39 3L33 5L34 8Q26 7 16 13Q10 14 3 7Q5 14 11 17L2 24Q10 22 17 19Q26 21 36 20L34 26L44 20Q57 22 63 15Z' }),
      s('path', { class: 'walk-koi-patch', d: 'M54 7q-6 4-3 11l7-1q4-7-4-10ZM34 10q-4 5-1 9l7-1q-3-3 1-8Z' }),
      s('path', { class: 'walk-koi-fin', d: 'M46 8q-2 5-1 10m-26-2q9-6 18-5' }),
      s('circle', { cx: 58, cy: 11, r: 1.1, class: 'walk-koi-eye' }))
    trail.append(carp, h('i', { class: 'walk-water-ring' }), h('i', { class: 'walk-water-ring second' }))
  } else if (terrain === 'sand') {
    trail.append(s('svg', { class: 'walk-sand-arc', viewBox: '0 0 100 38' },
      ...[9,14,19,24].map(dy => s('path', { d: `M4 ${dy+9}Q48 ${dy-10} 96 ${dy+3}` }))))
  } else {
    const silhouette = moon ? 'M-2 0L0-3L2 0L0 3Z' : 'M-11 1Q-6-3-1 0Q3-7 10-7Q4-3 1 3Q-4 1-11 1Z'
    trail.append(s('svg', { class: 'walk-air', viewBox: '0 0 66 40' },
      s('path', { d: silhouette, transform: 'translate(25,24)' }),
      s('path', { d: silhouette, transform: 'translate(44,14) scale(.72)' }),
      s('path', { d: silhouette, transform: 'translate(13,13) scale(.48)' })))
  }
  trail.onanimationend = event => { if (event.target === trail) trail.remove() }
  return trail
}

export function renderMap(root: HTMLElement, { part, withIntro, fromRegion }: { part: number; withIntro: boolean; fromRegion?: number }): () => void {
  const meta = PARTS.find(item => item.id === part)!
  const [, gardenName] = meta.name.split(' · ')
  const regions = gardensOfPart(part), stations = stationsOfPart(part)
  const next = stations.find(st => st.id in STATIONS && !progress.isVisited(st.id)) ?? stations[0]
  const visited = stations.filter(st => progress.isVisited(st.id)).length
  const directory = stationDirectory(part), resources = resourceMenu(part)
  const bridge = bridgeLink(part === 1 ? 2 : 1)
  const place = h('h1', { id: 'walk-title', tabindex: '-1' })
  const chapter = h('span', { class: 'walk-chapter' })
  const tagline = h('p', { class: 'walk-deck' })
  const heading = h('header', { class: 'walk-heading garden-overview' },
    h('p', { class: 'walk-kicker' }, icon(part === 1 ? 'sun' : 'moon'), gardenName, h('i', { 'aria-hidden': 'true' }), chapter), place, tagline)
  const tools = h('div', { class: 'walk-tools' }, directory.browse, resources.trigger)
  const nextLabel = visited === stations.length ? mapCopy.revisit : visited ? mapCopy.continue : mapCopy.start
  const enter = h('a', { class: 'garden-preview-enter garden-continue walk-resume', href: `#/tram/${next.id}`,
    'aria-label': `${nextLabel} · ${displayNo(next.id)} · ${next.title}` }, nextLabel, h('span', null, displayNo(next.id)), icon('arrowR', 'icon sm'))
  const footer = h('footer', { class: 'walk-footer' })
  const regionNav = h('nav', { class: 'walk-regions', 'aria-label': mapCopy.itinerary })
  const navigation = regions.map((region, n) => {
    const b = h('button', { class: 'walk-region', type: 'button', 'data-region': region.id,
      'aria-label': `${fill(L.gardenOf, { n: region.id })} · ${region.name}` },
      h('span', { class: 'walk-region-no', 'aria-hidden': 'true' }, String(n + 1).padStart(2, '0')), h('span', { class: 'walk-region-name' }, region.name))
    b.addEventListener('click', () => {
      drawRegion(n)
      if (garden.scrollTop) { garden.scrollTop = 0; place.focus({ preventScroll: true }) }
    })
    return b
  })
  regionNav.append(...navigation)
  footer.append(regionNav, h('div', { class: 'walk-links' }, enter, bridge))
  const trail = s('svg', { class: 'walk-trail', 'aria-hidden': 'true', preserveAspectRatio: 'none' })
  const bed = s('path', { class: 'walk-trail-bed' }), edge = s('path', { class: 'walk-trail-edge' }), marks = s('path', { class: 'walk-trail-mark' })
  const footprints = s('g', { class: 'walk-footprints' })
  trail.append(bed, edge, marks, footprints)
  const stops = h('nav', { class: 'walk-stops', 'aria-label': L.station })
  const tip = h('div', { class: 'walk-tip', id: 'walk-tip', role: 'tooltip', hidden: true })
  const gate = h('button', { class: 'walk-gate', type: 'button' })
  const canvas = h('div', { class: 'walk-canvas' }, trail, stops, gate, heading, tools, footer)
  const garden = h('section', { class: 'garden walk', 'aria-labelledby': place.id }, canvas, tip, directory.dialog, resources.dialog)
  root.append(garden)
  const saved = withIntro ? null : history.state?.gardenWalk
  let current = -1, scenery: HTMLElement | null = null
  let departing: HTMLElement | null = null
  let entrance: Animation | undefined
  let waypoints: HTMLElement[] = []
  let tipAnchor: HTMLElement | null = null
  let locked = false

  function hideTip() {
    if (tipAnchor) {
      tipAnchor.removeAttribute('aria-describedby')
      if (tipAnchor.hasAttribute('aria-expanded')) tipAnchor.setAttribute('aria-expanded', 'false')
    }
    tipAnchor = null
    locked = false
    tip.hidden = true
  }

  function positionTip() {
    if (!tipAnchor) return
    const r = tipAnchor.getBoundingClientRect(), size = tip.getBoundingClientRect()
    const top = (document.querySelector('.topbar')?.getBoundingClientRect().bottom ?? 0) + 5
    if (r.bottom <= top || r.top >= innerHeight) { hideTip(); return }
    tip.style.left = `${Math.min(innerWidth - size.width - 8, Math.max(8, r.x + r.width / 2 - size.width / 2))}px`
    const y = r.top - size.height - 7
    tip.style.top = `${Math.max(top, Math.min(innerHeight - size.height - 8, y >= top ? y : r.bottom + 6))}px`
  }

  function showTip(anchor: HTMLElement, st: StationMeta, pin = false) {
    if (!pin && locked) return
    if (pin && locked && tipAnchor === anchor) { hideTip(); return }
    hideTip()
    const kind = st.kind && { concept: L.kindConcept, news: L.kindNews, practice: L.kindPractice }[st.kind]
    const state = progress.isPassed(st.id) ? L.passed : progress.isVisited(st.id) ? L.visited : ''
    tip.replaceChildren(h('small', null, [`${L.station} ${displayNo(st.id)}`, kind, state].filter(Boolean).join(' · ')),
      h('strong', null, st.title), h('p', null, st.teaser))
    if (st.prereq?.length) {
      const related = st.prereq.map(id => `${displayNo(id)} ${ALL_STATIONS.find(item => item.id === id)?.title ?? ''}`).join(', ')
      tip.append(h('small', { class: 'walk-prereq' }, fill(L.prereq, { list: related })))
    }
    tipAnchor = anchor
    locked = pin
    tip.hidden = false
    anchor.setAttribute('aria-describedby', tip.id)
    if (anchor.hasAttribute('aria-expanded')) anchor.setAttribute('aria-expanded', 'true')
    positionTip()
  }

  function waypoint(st: StationMeta) {
    const no = displayNo(st.id)
    const passed = progress.isPassed(st.id), seen = progress.isVisited(st.id)
    const state = passed ? L.passed : seen ? L.visited : ''
    const anchor = h('a', { class: 'pstone walk-station', href: `#/tram/${st.id}`, 'data-here': st.id === next.id,
      'aria-label': [L.openStation, no, st.title, state].filter(Boolean).join(' · ') },
      trailMarker(part === 2),
      h('span', { class: 'walk-stop-no', 'aria-hidden': 'true' }, no, seen ? h('i', null, passed ? '✓' : '•') : null),
      h('strong', null, st.title))
    const info = h('button', { class: 'walk-info', type: 'button', 'aria-label': fill(mapCopy.details, { title: st.title }),
      'aria-controls': tip.id, 'aria-expanded': 'false' }, h('span', { 'aria-hidden': 'true' }, 'i'))
    const group = h('div', { class: 'walk-waypoint', 'data-next': st.id === next.id }, anchor, info)
    anchor.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') showTip(anchor, st) })
    anchor.addEventListener('focus', () => { if (anchor.matches(':focus-visible')) showTip(anchor, st) })
    for (const type of ['pointerenter', 'focus']) anchor.addEventListener(type, () => { if (!lightNet()) prefetchStation(st.id) })
    group.addEventListener('pointerleave', () => { if (!locked && tipAnchor === anchor) hideTip() })
    group.addEventListener('focusout', e => { if (!group.contains(e.relatedTarget as Node | null)) hideTip() })
    info.addEventListener('click', () => showTip(info, st, true))
    return group
  }

  function layout() {
    if (current < 0) return
    const w = canvas.clientWidth, height = canvas.clientHeight
    if (!w || !height) return
    const narrow = w < 740
    const n = waypoints.length
    const headEnd = heading.offsetTop + heading.offsetHeight
    const floor = footer.offsetTop
    const points: Point[] = []
    if (narrow) {
      const start = Math.max(headEnd + 30, height * .36)
      const end = floor - 100
      for (let i = 0; i < n; i++) {
        const x = i % 2 ? .73 : n === 2 ? .27 : .26 + (i % 3) * .019
        points.push({ x: w * x, y: start + (end - start) * i / Math.max(1,n - .40) })
      }
      points.push({ x: w * (n % 2 ? .72 : .26), y: end + 12 })
    } else {
      const x0 = n === 2 ? .23 : n === 3 ? .17 : .105
      const x1 = n === 2 ? .57 : n === 3 ? .67 : .735
      const flow = [.06, -.07, .015, -.055, .05]
      for (let i = 0; i < n; i++) points.push({
        x: w * (x0 + (x1 - x0) * i / (n - 1)),
        y: Math.max(headEnd + 18, Math.min(floor - 116, height * (.61 + flow[(i + current) % flow.length]))),
      })
      points.push({ x: w * .90, y: height * .49 })
    }
    const first = points[0], last = points.at(-1)!
    const path = inkPath([{ x: narrow ? -.13*w : -.04*w, y: first.y + height * .08 }, ...points, { x: w * 1.08, y: last.y - height * .065 }])
    trail.setAttribute('viewBox', `0 0 ${w} ${height}`)
    for (const segment of [bed, edge, marks]) segment.setAttribute('d', path)
    ;[...waypoints, gate].forEach((item, i) => {
      item.style.left = `${points[i].x}px`
      item.style.top = `${points[i].y}px`
    })
    canvas.style.setProperty('--stop-w', `${narrow ? Math.min(192, w * .44) : Math.min(248, w * (n >= 5 ? .148 : .225))}px`)
    positionTip()
  }

  function disposeLayer(layer: HTMLElement | null) {
    if (!layer) return
    layer.getAnimations().forEach(animation => animation.cancel())
    layer.dispatchEvent(new Event('garden:dispose'))
    layer.remove()
  }

  function changeLandscape(region: number, direction: number) {
    const nextLayer = gardenScenery(part, region)
    const previous = scenery
    scenery = nextLayer
    // The two surfaces overlap only while the visitor is walking between clearings.
    // Every link and tooltip remains on the stationary, hit-testable foreground.
    disposeLayer(departing)
    departing = null
    entrance?.cancel()
    if (!previous || !direction || prefs.reduced) {
      disposeLayer(previous)
      canvas.prepend(nextLayer)
      return
    }
    departing = previous
    previous.after(nextLayer)
    const travel = Math.min(124, canvas.clientWidth * .13) * direction
    const duration = prefs.calm ? 350 : 460
    const timing = { duration, easing: 'cubic-bezier(.22,.67,.28,1)' }
    previous.animate([
      { transform: 'translateX(0)' }, { transform: `translateX(${-travel*.52}px)` },
    ], timing)
    entrance = nextLayer.animate([
      { transform: `translateX(${travel}px)`, opacity: 0 },
      { transform: 'translateX(0)', opacity: 1 },
    ], timing)
    entrance.onfinish = () => {
      if (departing === previous) { disposeLayer(previous); departing = null }
    }
  }

  function walkIntoView(direction: number) {
    footprints.replaceChildren()
    if (!direction || prefs.reduced) return
    const length = bed.getTotalLength()
    for (let j = 0; j < 7; j++) {
      const ratio = .025 + .026 * j
      const at = length * (direction > 0 ? ratio : 1-ratio)
      const point = bed.getPointAtLength(at), ahead = bed.getPointAtLength(at+direction*2)
      const angle = Math.atan2(ahead.y-point.y, ahead.x-point.x)*180/Math.PI
      const placement = s('g', { transform: `translate(${point.x} ${point.y}) rotate(${angle})` })
      const trace = s('path', { class: 'walk-step', style: `--delay:${j*48}ms`, transform: `translate(0 ${j%2 ? 2.3 : -2.3})`,
        d: 'M-2.8-.9Q-.1-2 2.3-.9Q3.1-.4 2.6.6Q1.2 1.7-1.6 1.1Q-3 .8-2.8-.9Z' })
      placement.append(trace)
      footprints.append(placement)
    }
    const last = footprints.lastElementChild
    last?.addEventListener('animationend', () => { if (last === footprints.lastElementChild) footprints.replaceChildren() }, { once: true })
  }

  function drawRegion(i: number) {
    if (current === i) return
    hideTip()
    canvas.querySelectorAll('.walk-touch').forEach(effect => effect.remove())
    const region = regions[i]
    const direction = current < 0 ? 0 : Math.sign(i - current)
    current = i
    canvas.dataset.region = String(region.id)
    canvas.dataset.stops = String(region.stations.length)
    changeLandscape(region.id, direction)
    place.textContent = region.name
    chapter.textContent = fill(mapCopy.regionNumber, { n: String(i+1).padStart(2,'0'), total: String(regions.length).padStart(2,'0') })
    tagline.textContent = region.tagline
    waypoints = region.stations.map(waypoint)
    stops.replaceChildren(...waypoints)
    const destination = regions[i + 1]?.name ?? (part === 1 ? L.partTwo : L.partOne)
    gate.replaceChildren(trailSign(),
      h('small', null, regions[i+1] ? mapCopy.onward : mapCopy.crossing), h('strong', null, destination), icon('arrowR', 'icon sm'))
    navigation.forEach((item, n) => {
      item.setAttribute('aria-pressed', String(i === n))
      if (i === n) item.setAttribute('aria-current', 'location')
      else item.removeAttribute('aria-current')
    })
    layout()
    walkIntoView(direction)
  }
  gate.addEventListener('click', () => {
    if (current === regions.length-1) bridge.click()
    else { drawRegion(current+1); place.focus({ preventScroll: true }); garden.scrollTop = 0 }
  })
  const regionFromStation = !withIntro && regions.find(region => region.id === fromRegion)
  const startRegion = saved?.part === part ? saved.region : regionFromStation ? regionFromStation.id : next.garden.id
  drawRegion(Math.max(0, regions.findIndex(region => region.id === startRegion)))
  if (saved?.part === part && Number.isFinite(saved.scroll)) garden.scrollTop = saved.scroll
  garden.addEventListener('click', event => {
    if ((event.target as Element).closest('a[href^="#/"]')) history.replaceState({ ...history.state, gardenWalk: { part, region: regions[current].id, scroll: garden.scrollTop } }, '')
  }, { capture: true })
  canvas.addEventListener('click', event => {
    if ((event.target as Element).closest('a, button')) return
    hideTip()
    if (!event.detail || prefs.reduced || !scenery) return
    const art = scenery.querySelector('canvas')
    if (!art) return
    const box = canvas.getBoundingClientRect()
    const x = event.clientX - box.left, y = event.clientY - box.top
    const terrain = touchedGround(art, regions[current].id, x, y)
    const gestures = canvas.querySelectorAll('.walk-touch')
    if (gestures.length >= 3) gestures[0].remove()
    canvas.append(gardenGesture(terrain, part === 2, x, y))
  })
  const escape = (e: KeyboardEvent) => { if(e.key==='Escape') hideTip() }
  garden.addEventListener('keydown', escape)
  garden.addEventListener('scroll', positionTip, { passive: true })
  const observer = new ResizeObserver(layout)
  for (const el of [canvas, heading, footer]) observer.observe(el)
  const cancelIdle = whenIdle(() => { if (!lightNet()) { prefetchStation(next.id); prefetchThree() } })
  let closeIntro: (() => void) | undefined
  const ctx = gsap.context(() => {
    if (withIntro) {
      canvas.inert = true
      closeIntro = intro(garden, () => { canvas.inert = false; place.focus({ preventScroll: true }) })
    }
  }, root)
  return () => {
    observer.disconnect()
    entrance?.cancel()
    disposeLayer(departing)
    disposeLayer(scenery)
    directory.dialog.close()
    resources.dialog.close()
    cancelIdle()
    closeIntro?.()
    ctx.revert()
  }
}

function resourceMenu(part: number) {
  const note = h('p', { class: 'garden-note' }, part === 1 ? SITE.footer.note : SITE.footer.note2, ' · ', h('a', { href: '#/logos' }, SITE.footer.logos))
  const glossary = h('a', { class: 'gx', href: '#/tu-dien', title: L.glossaryHint }, icon('lantern'), h('span', null, L.glossary))
  const extras = part === 1
    ? h('nav', { class: 'garden-extras', 'aria-label': `${L.glossary} · ${L.exam}` },
        glossary, h('a', { class: 'gx', href: '#/bai-thi', title: L.examHint }, icon('gate'), h('span', null, L.exam)))
    : h('nav', { class: 'garden-extras', 'aria-label': `${L.glossary} · ${L.examTwo} · ${L.toolkit}` },
        glossary,
        h('a', { class: 'gx', href: '#/bai-thi-trang', title: L.examTwoHint }, icon('gate'), h('span', null, L.examTwo)),
        h('a', { class: 'gx', href: '#/do-nghe', title: L.toolkitHint }, icon(''), h('span', null, L.toolkit)))
  // the toolkit's mark: a hanging scroll (icons.ts has no such glyph)
  extras.querySelector('a[href="#/do-nghe"] svg')?.insertAdjacentHTML('beforeend',
    '<path d="M6 4.5h12M7.5 4.5v14h9v-14M5.5 18.5h13M10 8.5h4M10 11.5h4M10 14.5h2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>')
  const resourceTitle = h('h2', { id: 'garden-resource-title' }, mapCopy.resources)
  const resourceClose = h('button', { type: 'button', class: 'icon-btn', 'aria-label': mapCopy.close }, '×')
  const resources = h('dialog', { class: 'garden-resource-sheet', 'aria-labelledby': resourceTitle.id },
    h('div', { class: 'garden-index-head' }, resourceTitle, resourceClose), extras, note)
  const openResources = h('button', { class: 'garden-resource-open', type: 'button', 'aria-haspopup': 'dialog' },
    icon('lantern'), mapCopy.resources)
  openResources.addEventListener('click', () => resources.showModal())
  resourceClose.addEventListener('click', () => resources.close())
  resources.addEventListener('close', () => { if (openResources.isConnected) openResources.focus({ preventScroll: true }) })
  dismissOnBackdrop(resources)
  return { trigger: openResources, dialog: resources }
}

function dismissOnBackdrop(dialog: HTMLDialogElement) {
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return
    const rect = dialog.getBoundingClientRect()
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close()
  })
}

/** A searchable, keyboard-accessible alternative to the spatial stepping-stone map. */
function stationDirectory(part: number) {
  const gardens = gardensOfPart(part)
  const stations = stationsOfPart(part)
  const visited = stations.filter((st) => progress.isVisited(st.id)).length
  const title = h('h2', { id: 'garden-index-title' }, mapCopy.chooseStation)
  const close = h('button', { class: 'icon-btn', type: 'button', 'aria-label': mapCopy.close }, '×')
  const search = h('input', {
    class: 'garden-search', type: 'search', placeholder: mapCopy.searchHint,
    'aria-label': mapCopy.searchLabel, autocomplete: 'off',
  })
  const result = h('p', { class: 'garden-index-result', role: 'status', 'aria-live': 'polite' })
  const fold = (text: string) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
  const entries: { link: HTMLAnchorElement; text: string }[] = []
  const groups = gardens.map((garden) => {
    const group = h('section', { class: 'garden-index-group' }, h('h3', null, garden.name))
    for (const st of garden.stations) {
      const state = progress.isPassed(st.id) ? L.passed : progress.isVisited(st.id) ? L.visited : ''
      const link = h('a', { class: 'garden-index-item', href: `#/tram/${st.id}` },
        h('span', { class: 'garden-index-no' }, displayNo(st.id)),
        h('span', { class: 'garden-index-copy' }, h('strong', null, st.title), h('small', null, st.teaser)),
        h('span', { class: 'garden-index-state' }, state))
      link.addEventListener('pointerenter', () => prefetchStation(st.id))
      link.addEventListener('focus', () => prefetchStation(st.id))
      entries.push({ link, text: fold(`${displayNo(st.id)} ${st.title} ${st.teaser} ${garden.name}`) })
      group.append(link)
    }
    return group
  })
  const list = h('div', { class: 'garden-index-list' }, ...groups)
  const dialog = h('dialog', { class: 'garden-index', 'aria-labelledby': title.id },
    h('div', { class: 'garden-index-head' }, title, close), search, result, list)
  const filter = () => {
    const query = fold(search.value.trim())
    let count = 0
    for (const entry of entries) {
      entry.link.hidden = !entry.text.includes(query)
      if (!entry.link.hidden) count++
    }
    groups.forEach((group) => { group.hidden = !group.querySelector('a:not([hidden])') })
    result.textContent = query ? fill(mapCopy.found, { n: count }) : fill(mapCopy.visited, { n: visited, total: stations.length })
  }
  search.addEventListener('input', filter)
  // A focused search input otherwise consumes Escape to clear a non-empty query.
  search.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return
    event.preventDefault()
    dialog.close()
  })
  const browse = h('button', { class: 'garden-browse', type: 'button', 'aria-haspopup': 'dialog' }, mapCopy.stationList)
  browse.addEventListener('click', () => { filter(); dialog.showModal(); search.focus() })
  close.addEventListener('click', () => dialog.close())
  dialog.addEventListener('close', () => { if (browse.isConnected) browse.focus({ preventScroll: true }) })
  dismissOnBackdrop(dialog)
  return { browse, dialog }
}

/**
 * First arrival. Dawn mist; a single vermilion drop falls and becomes the dot of "AI Zen.";
 * its ripple rakes the sand into rings while the letters bleed in like ink. Stepping in sends
 * one wide ripple across the garden and the mist lifts.
 */
function intro(garden: HTMLElement, then: () => void): () => void {
  const fx = h('canvas', { class: 'intro-fx', 'aria-hidden': 'true' })
  const letters = [...SITE.title].map((ch) => h('span', { class: 'intro-ch', 'aria-hidden': 'true' }, ch === ' ' ? ' ' : ch))
  const dot = h('span', { class: 'dot', 'aria-hidden': 'true' })
  const title = h('h1', { class: 'intro-title', tabindex: '-1', 'aria-label': SITE.title }, ...letters, dot)
  const tag = h('p', { class: 'intro-tag' }, SITE.hero.tagline)
  const btn = h('button', { class: 'btn primary intro-btn', type: 'button' }, SITE.hero.enter)
  const drop = h('span', { class: 'intro-drop', 'aria-hidden': 'true' })
  const mists = [1, 2, 3].map((i) => h('div', { class: `mist m${i}` }))
  const veil = h('div', { class: 'intro' }, fx, ...mists, h('div', { class: 'intro-copy' }, title, tag, btn), drop)
  garden.append(veil)
  title.focus({ preventScroll: true })

  // ── canvas: rings raked around the dot (revealed by the ripple), passing ripples, drifting dust ──
  const ctx2 = fx.getContext('2d')!
  const rake = document.createElement('canvas')
  const state = { reveal: 0 }
  const ripples: { t: number; big: boolean }[] = []
  const motes = Array.from({ length: prefs.quality === 'high' ? 70 : 34 }, (_, i) => ({
    x: Math.random(), y: Math.random(), v: 4 + Math.random() * 10, r: 0.6 + Math.random() * 1.4, ph: i * 1.7,
  }))
  let W = 1, H = 1, d = 1, cx = 0, cy = 0, Rr = 200
  let ink = '', ver = '' // read in size() and on prefs change, never per frame

  function size() {
    const vr = veil.getBoundingClientRect()
    W = Math.max(1, vr.width)
    H = Math.max(1, vr.height)
    d = Math.min(devicePixelRatio, prefs.quality === 'high' ? 2 : 1)
    fx.width = W * d
    fx.height = H * d
    const dr = dot.getBoundingClientRect()
    cx = dr.left - vr.left + dr.width / 2
    cy = dr.top - vr.top + dr.height / 2
    Rr = Math.min(W, H) * 0.46
    drop.style.left = `${cx}px`
    drop.style.top = `${cy}px`
    // pre-render the raked pattern once: rings around the dot, straight rows beyond
    rake.width = W * d
    rake.height = H * d
    ink = cssVar('--ink')
    ver = cssVar('--vermilion')
    const c = rake.getContext('2d')!
    c.setTransform(d, 0, 0, d, 0, 0)
    const gap = Math.max(8, Math.min(12, Math.min(W, H) / 70))
    const r0 = dr.width * 1.6
    for (const [col, dy] of [[cssVar('--rake-hi'), -0.9], [cssVar('--rake'), 0]] as const) {
      c.strokeStyle = col
      c.lineWidth = 1.05
      c.beginPath()
      for (let r = r0; r < Rr; r += gap) {
        c.moveTo(cx + r, cy + dy)
        c.arc(cx, cy + dy, r, 0, Math.PI * 2)
      }
      for (let y = gap * 0.5; y < H; y += gap) {
        let pen = false
        for (let x = 0; x <= W + 4; x += 4) {
          const yy = y + dy + Math.sin(x / 200 + y / 41) * 0.8
          if (Math.hypot(x - cx, yy - cy) > Rr + gap * 0.4) {
            if (pen) c.lineTo(x, yy)
            else c.moveTo(x, yy)
            pen = true
          } else pen = false
        }
      }
      c.stroke()
    }
  }

  // dust drifts while motion is allowed; under reduced motion the loop only draws on wake()
  const loop = createLoop(veil, (_t, dt) => {
    const now = performance.now()
    ctx2.setTransform(d, 0, 0, d, 0, 0)
    ctx2.clearRect(0, 0, W, H)
    if (state.reveal > 0) {
      ctx2.save()
      ctx2.beginPath()
      ctx2.arc(cx, cy, state.reveal, 0, Math.PI * 2)
      ctx2.clip()
      ctx2.drawImage(rake, 0, 0, W, H)
      ctx2.restore()
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i]
      const life = rp.big ? 2.2 : 3.4
      const age = (now - rp.t) / 1000 / life
      if (age >= 1) {
        ripples.splice(i, 1)
        continue
      }
      const reach = rp.big ? Math.hypot(W, H) : Rr * 1.05
      for (let k = 0; k < 3; k++) {
        const a = age - k * 0.08
        if (a <= 0) continue
        const ease = 1 - Math.pow(1 - a, 2.2)
        ctx2.globalAlpha = (1 - a) * (k === 0 ? 0.5 : 0.25)
        ctx2.strokeStyle = k === 0 ? ver : ink
        ctx2.lineWidth = k === 0 ? 1.6 : 1
        ctx2.beginPath()
        ctx2.arc(cx, cy, 6 + ease * reach, 0, Math.PI * 2)
        ctx2.stroke()
      }
    }
    ctx2.globalAlpha = 1
    // dust in dawn light, rising very slowly
    ctx2.fillStyle = ink
    for (const m of motes) {
      m.y -= (m.v * dt) / H
      if (m.y < -0.02) m.y = 1.02
      const x = m.x * W + Math.sin(now / 2400 + m.ph) * 12
      ctx2.globalAlpha = 0.16 * (0.5 + 0.5 * Math.sin(now / 1300 + m.ph))
      ctx2.beginPath()
      ctx2.arc(x, m.y * H, m.r, 0, Math.PI * 2)
      ctx2.fill()
    }
    ctx2.globalAlpha = 1
  })
  const kick = () => (prefs.reduced ? loop.wake() : loop.start())
  const offPrefs = onPrefs(() => {
    ink = cssVar('--ink')
    ver = cssVar('--vermilion')
  })
  const ripple = (big = false) => {
    ripples.push({ t: performance.now(), big })
    kick()
  }

  size()
  const ro = new ResizeObserver(() => {
    size()
    kick()
  })
  ro.observe(veil)

  let idle: gsap.core.Tween | null = null
  if (prefs.reduced) {
    state.reveal = Rr * 1.2
    kick()
  } else {
    const tl = gsap.timeline()
    tl.from(mists, { opacity: 0, duration: 2.4, stagger: 0.2 }, 0)
      .fromTo(drop, { y: -cy - 60, scaleY: 2.2, scaleX: 0.7, opacity: 1 }, { y: 0, scaleY: 1, scaleX: 1, duration: 0.95, ease: 'power2.in' }, 0.35)
      .set(drop, { opacity: 0 }, 1.3)
      .fromTo(dot, { scale: 0 }, { scale: 1, duration: 1.1, ease: 'elastic.out(1, 0.45)' }, 1.3)
      .add(() => ripple(), 1.3)
      .to(state, { reveal: Rr * 1.2, duration: 3.2, ease: 'power2.out' }, 1.3)
      .from(letters, { opacity: 0, filter: 'blur(14px)', y: 12, stagger: 0.08, duration: 1.5, ease: 'power3.out' }, 1.45)
      .from(tag, { opacity: 0, y: 10, filter: 'blur(6px)', duration: 1.3, ease: 'power3.out' }, 2.3)
      .from(btn, { opacity: 0, y: 10, duration: 1.1, ease: 'power3.out' }, 2.8)
      .add(() => {
        idle = gsap.delayedCall(4.6, function again() {
          ripple()
          idle = gsap.delayedCall(4.6, again)
        })
      })
    kick()
  }

  btn.addEventListener('click', () => {
    idle?.kill()
    ripple(true)
    const tl = gsap.timeline({
      onComplete: () => {
        loop.dispose()
        offPrefs()
        ro.disconnect()
        veil.remove()
        then()
      },
    })
    if (prefs.reduced) {
      tl.to(veil, { opacity: 0, duration: 0.01 })
    } else {
      tl.to(letters.concat(dot), { opacity: 0, y: -16, filter: 'blur(10px)', stagger: 0.04, duration: 0.8, ease: 'power2.in' }, 0)
        .to([tag, btn], { opacity: 0, y: -10, duration: 0.6, ease: 'power2.in' }, 0)
        .to(mists, { scale: 1.6, opacity: 0, duration: 1.8, stagger: 0.1, ease: 'power2.out' }, 0.2)
        .to(veil, { backgroundColor: 'transparent', duration: 1.6 }, 0.35)
        .to(fx, { opacity: 0, duration: 1.4 }, 0.7)
    }
    history.pushState(null, '', '#/vuon') // back button returns to the title; no re-render now
  }, { once: true })

  return () => {
    idle?.kill()
    loop.dispose()
    offPrefs()
    ro.disconnect()
  }
}
