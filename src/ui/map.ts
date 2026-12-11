import { fill, h, s } from '../core/dom'
import mapCopy from '../content/map-ui.json'
import { ALL_STATIONS, L, PARTS, SITE, displayNo, gardensOfPart, stationsOfPart } from '../core/content'
import type { StationMeta } from '../core/content'
import { STATIONS } from '../stations/registry'
import { progress } from '../core/progress'
import { cssVar, onMotionPreference, onPrefs, prefs } from '../core/prefs'
import { gsap } from '../core/anim'
import { createLoop } from '../core/loop'
import { chime } from '../core/sound'
import { prefetchStation, whenIdle } from './prefetch'
import { icon } from './icons'
import { bridgeLink, crossBridge } from './moon-garden'
import { gardenScenery, touchedGround } from './garden-scenery'
import { computeIntroLayout, createIntroMotes, isInIntroSand, paintIntroBackdrop, paintIntroGarden, paintIntroLiveAccents, type IntroLayout } from './intro-art'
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
    s('ellipse', { class: 'walk-marker-ring', cx: 25, cy: 44, rx: 21, ry: 4.6 }),
    s('ellipse', { class: 'walk-marker-shadow', cx: 25, cy: 44, rx: 19, ry: 3 }),
    s('path', { class: 'walk-marker-body', d: body }),
    s('path', { class: 'walk-marker-facet', d: moon
      ? 'M25 13Q33 17 42 17L40 20L27 19ZM28 20H33V31L28 33ZM27 35l2 5 7 2-9 1Z'
      : 'M30 9L33 7L36 15L34 41L27 43L29 27L27 22Z' }),
    s('path', { class: 'walk-marker-glint', d: moon
      ? 'M10 17Q20 15 24 11M16 42l7-2M19 31l5 2'
      : 'M16 17l2-5 10-5M18 33l1 6m1 3 5-1' }),
    s('path', { class: 'walk-marker-cut', d: etching }),
    s('path', { class: 'walk-marker-light', d: moon ? 'M20 21h10v9H20Z' : 'M21 19l5-2-.7 6-4.8 2z' }),
    s('path', { class: 'walk-marker-cut', d: moon ? 'M25 21v9m-5-5h10' : 'M22 23l3-4' }))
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
    trail.append(carp, h('i', { class: 'walk-water-ring' }), h('i', { class: 'walk-water-ring second' }), h('i', { class: 'walk-water-ring third' }))
  } else if (terrain === 'sand') {
    trail.append(
      s('svg', { class: 'walk-sand-arc', viewBox: '0 0 112 44' },
        ...[7, 13, 19, 25, 31].map(dy => s('path', { d: `M4 ${dy + 9}Q54 ${dy - 11} 108 ${dy + 4}` }))),
      h('i', { class: 'walk-sand-ring' }),
    )
  } else if (moon) {
    // Cluster of luminous moonlit firefly glints drifting skyward
    trail.append(s('svg', { class: 'walk-air', viewBox: '0 0 78 48' },
      s('circle', { cx: 24, cy: 30, r: 2.3 }),
      s('circle', { cx: 42, cy: 18, r: 1.8, opacity: '.86' }),
      s('circle', { cx: 14, cy: 16, r: 1.3, opacity: '.72' }),
      s('circle', { cx: 56, cy: 26, r: 1.5, opacity: '.78' }),
      s('path', { d: 'M32 23l1.6-4.2L35.2 23l4.2 1.6-4.2 1.6-1.6 4.2-1.6-4.2-4.2-1.6Z', opacity: '.92' })))
  } else {
    // Graceful swallows & a vermilion blossom petal lifting across the Day sky
    const bird = 'M-11 1Q-6-3-1 0Q3-7 10-7Q4-3 1 3Q-4 1-11 1Z'
    trail.append(s('svg', { class: 'walk-air', viewBox: '0 0 74 44' },
      s('path', { d: bird, transform: 'translate(26,26)' }),
      s('path', { d: bird, transform: 'translate(48,15) scale(.72)' }),
      s('path', { d: bird, transform: 'translate(14,14) scale(.48)' }),
      s('ellipse', { class: 'walk-air-petal', cx: 36, cy: 32, rx: 3.1, ry: 1.6, transform: 'rotate(-24 36 32)' })))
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
  // the path's end crosses to the next garden: Day → Moon → Dawn → Day
  const bridge = bridgeLink(part === 1 ? 2 : part === 2 ? 3 : 1)
  const place = h('h1', { id: 'walk-title', tabindex: '-1' })
  const chapter = h('span', { class: 'walk-chapter' })
  const tagline = h('p', { class: 'walk-deck' })
  const heading = h('header', { class: 'walk-heading garden-overview' },
    h('p', { class: 'walk-kicker' }, icon(['sun', 'moon', 'dawn'][part - 1]), gardenName, h('i', { 'aria-hidden': 'true' }), chapter), place, tagline)
  const tools = h('div', { class: 'walk-tools' }, directory.browse, resources.trigger)
  const nextLabel = visited === stations.length ? mapCopy.revisit : visited ? mapCopy.continue : mapCopy.start
  const enter = h('a', { class: 'garden-preview-enter garden-continue walk-resume', href: `#/tram/${next.id}`,
    'aria-label': `${nextLabel} · ${displayNo(next.id)} · ${next.title}` }, nextLabel, h('span', null, displayNo(next.id)), icon('arrowR', 'icon sm'))
  const footer = h('footer', { class: 'walk-footer' })
  const regionNav = h('nav', { class: 'walk-regions', 'aria-label': mapCopy.itinerary })
  const navigation = regions.map((region, n) => {
    const done = region.stations.filter(st => progress.isPassed(st.id)).length
    const seen = region.stations.filter(st => progress.isVisited(st.id)).length
    const regState = done === region.stations.length ? 'done' : seen > 0 ? 'part' : 'new'
    const b = h('button', { class: 'walk-region', type: 'button', 'data-region': region.id, 'data-state': regState,
      'aria-label': `${fill(L.gardenOf, { n: region.id })} · ${region.name}` },
      h('span', { class: 'walk-region-no', 'aria-hidden': 'true' },
        String(n + 1).padStart(2, '0'),
        h('i', { class: 'walk-region-dot', 'aria-hidden': 'true' })),
      h('span', { class: 'walk-region-name' }, region.name))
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
    const group = h('div', {
      class: 'walk-waypoint',
      'data-next': st.id === next.id,
      'data-passed': passed,
      'data-visited': seen && !passed,
    }, anchor, info)
    anchor.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') showTip(anchor, st) })
    anchor.addEventListener('focus', () => { if (anchor.matches(':focus-visible')) showTip(anchor, st) })
    for (const type of ['pointerenter', 'focus']) anchor.addEventListener(type, () => prefetchStation(st.id))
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

  const offMotion = onMotionPreference(() => {
    if (!prefs.reduced) return
    entrance?.cancel()
    disposeLayer(departing)
    departing = null
    footprints.replaceChildren()
    canvas.querySelectorAll('.walk-touch').forEach(effect => effect.remove())
  })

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
    const destination = regions[i + 1]?.name ?? [L.partTwo, L.partThree, L.partOne][part - 1]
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
    if (prefs.sound) chime('soft')
  })
  const escape = (e: KeyboardEvent) => { if(e.key==='Escape') hideTip() }
  garden.addEventListener('keydown', escape)
  garden.addEventListener('scroll', positionTip, { passive: true })
  const observer = new ResizeObserver(layout)
  for (const el of [canvas, heading, footer]) observer.observe(el)
  const cancelIdle = whenIdle(() => prefetchStation(next.id))
  let closeIntro: (() => void) | undefined
  const ctx = gsap.context(() => {
    if (withIntro) {
      canvas.inert = true
      closeIntro = intro(garden, () => { canvas.inert = false; place.focus({ preventScroll: true }) })
    }
  }, root)
  return () => {
    offMotion()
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
    : h('nav', { class: 'garden-extras', 'aria-label': part === 2 ? `${L.glossary} · ${L.examTwo} · ${L.toolkit}` : `${L.glossary} · ${L.toolkit}` },
        glossary,
        part === 2 ? h('a', { class: 'gx', href: '#/bai-thi-trang', title: L.examTwoHint }, icon('gate'), h('span', null, L.examTwo)) : null,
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
 * First arrival. Pure Kyoto Karesansui dry-stone garden & Shakkei panorama:
 * luminous washi sky, distant misty hills, low Ryōan-ji garden wall, granite Tōrō lantern,
 * perspective-raked white gravel sea, and sculpted volcanic basalt islands.
 * Minimalist editorial UI with zero boxed clutter; visitors can rake/ripple the sand or enter either garden.
 */
function intro(garden: HTMLElement, then: () => void): () => void {
  const fx = h('canvas', { class: 'intro-fx', 'aria-hidden': 'true' })
  const kicker = h('p', { class: 'intro-kicker' },
    h('span', { class: 'intro-kicker-dot', 'aria-hidden': 'true' }),
    h('span', null, SITE.hero.kicker))
  const letters = [...SITE.title].map((ch) => h('span', { class: 'intro-ch', 'aria-hidden': 'true' }, ch === ' ' ? ' ' : ch))
  const dot = h('span', { class: 'dot', 'aria-hidden': 'true' })
  const title = h('h1', { class: 'intro-title', tabindex: '-1', 'aria-label': SITE.title }, ...letters, dot)
  const tag = h('p', { class: 'intro-tag' }, SITE.hero.tagline)
  const btn = h('button', { class: 'btn primary intro-btn', type: 'button' }, h('span', null, SITE.hero.enter), icon('arrowR', 'icon sm'))

  // the other gardens, each a quiet link beside the main button: its name and, once begun, its progress
  const altFor = (part: 2 | 3) => {
    const sts = stationsOfPart(part)
    const seen = sts.filter((st) => progress.isVisited(st.id)).length
    return h('button', { class: 'intro-alt', type: 'button', 'data-part': part },
      icon(part === 2 ? 'moon' : 'dawn', 'icon sm'),
      h('span', null, PARTS[part - 1].name.split(' · ')[1] ?? (part === 2 ? L.partTwo : L.partThree)),
      seen ? h('span', { class: 'intro-alt-stat' }, `${seen}/${sts.length}`) : null,
      icon('arrowR', 'icon sm intro-alt-go'))
  }
  const moonAlt = altFor(2), dawnAlt = altFor(3)
  const actions = h('div', { class: 'intro-actions' }, btn, moonAlt, dawnAlt)

  const hint = h('p', { class: 'intro-hint' }, SITE.hero.sandHint)
  const drop = h('span', { class: 'intro-drop', 'aria-hidden': 'true' })
  const veil = h('div', { class: 'intro' },
    fx,
    h('div', { class: 'intro-copy' }, kicker, title, tag, actions),
    hint, drop)
  garden.append(veil)
  title.focus({ preventScroll: true })

  // ── offscreen pre-rendered layers (painted only on resize/theme change) + lightweight rAF overlay ──
  const ctx2 = fx.getContext('2d')!
  const backdrop = document.createElement('canvas')
  const gardenArt = document.createElement('canvas')
  const state = { reveal: 0 }
  const ripples: { x: number; y: number; t: number; big: boolean; user?: boolean; sand?: boolean }[] = []
  const trail: { x: number; y: number; t: number }[] = []
  const motes = createIntroMotes(prefs.quality === 'high')
  let layout: IntroLayout | null = null
  let W = 1, H = 1, d = 1, cx = 0, cy = 0, fullR = 600
  let paintedTheme = '', paintedQuality = ''
  let idleSeconds = 0
  let settled = false
  let leaving = false
  let touchedSand = false

  function size() {
    const vr = veil.getBoundingClientRect()
    const width = Math.max(1, vr.width), height = Math.max(1, vr.height)
    const density = Math.min(devicePixelRatio || 1, prefs.quality === 'high' ? 2 : 1)
    const dr = dot.getBoundingClientRect()
    const centerX = dr.left - vr.left + dr.width / 2, centerY = dr.top - vr.top + dr.height / 2
    if (
      width === W && height === H && density === d &&
      Math.abs(centerX - cx) < 0.5 && Math.abs(centerY - cy) < 0.5 &&
      paintedTheme === prefs.theme && paintedQuality === prefs.quality
    ) return
    W = width
    H = height
    d = density
    cx = centerX
    cy = centerY
    paintedTheme = prefs.theme
    paintedQuality = prefs.quality
    fx.width = Math.round(W * d)
    fx.height = Math.round(H * d)
    fullR = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) + 24
    if (settled) state.reveal = fullR
    drop.style.left = `${cx}px`
    drop.style.top = `${cy}px`

    layout = computeIntroLayout(W, H, d, prefs.theme === 'dark', {
      ink: cssVar('--ink'),
      ver: cssVar('--vermilion'),
      moss: cssVar('--moss'),
      rake: cssVar('--rake'),
      rakeHi: cssVar('--rake-hi'),
    })
    paintIntroBackdrop(backdrop, layout)
    paintIntroGarden(gardenArt, layout)
  }

  // Lightweight interactive rAF loop: composites cached canvases + lantern breath, motes, rake wake & sand ripples
  const loop = createLoop(veil, (_t, dt) => {
    if (!layout) return
    const L0 = layout
    const now = performance.now()
    if (settled && !leaving && !prefs.reduced) {
      idleSeconds += dt
      if (idleSeconds >= 6.4) {
        ripples.push({ x: L0.islandX, y: L0.islandY + 6 * L0.islandS, t: now, big: false, sand: true })
        idleSeconds = 0
      }
    }
    ctx2.setTransform(d, 0, 0, d, 0, 0)
    ctx2.clearRect(0, 0, W, H)
    ctx2.drawImage(backdrop, 0, 0, W, H)

    if (state.reveal > 0) {
      if (state.reveal >= fullR - 2) {
        ctx2.drawImage(gardenArt, 0, 0, W, H)
      } else {
        ctx2.save()
        ctx2.beginPath()
        ctx2.arc(cx, cy, state.reveal, 0, Math.PI * 2)
        ctx2.clip()
        ctx2.drawImage(gardenArt, 0, 0, W, H)
        ctx2.restore()
      }
    }

    if (state.reveal > fullR * 0.35 || settled) {
      paintIntroLiveAccents(ctx2, L0, now, prefs.reduced ? 0 : dt, motes, prefs.quality === 'high')
    }

    // Delicate 3-prong bamboo kumade rake wake across the Karesansui sand plane
    if (trail.length > 1) {
      const life = 1100
      while (trail.length && now - trail[0].t > life) trail.shift()
      if (trail.length > 1) {
        ctx2.save()
        ctx2.beginPath()
        ctx2.rect(0, L0.sandTop, W, H - L0.sandTop)
        ctx2.clip()
        ctx2.lineCap = 'round'
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1], p1 = trail[i]
          const age = (now - p1.t) / life
          if (age >= 1) continue
          const fade = (1 - age) * (1 - age)
          ctx2.globalAlpha = fade * (L0.isDark ? 0.24 : 0.22)
          ctx2.strokeStyle = L0.isDark ? '#bcd3e8' : L0.ink
          ctx2.lineWidth = 0.95
          ctx2.beginPath()
          for (const dy of [-4.5, 0, 4.5]) {
            ctx2.moveTo(p0.x, p0.y + dy)
            ctx2.lineTo(p1.x, p1.y + dy)
          }
          ctx2.stroke()
        }
        ctx2.restore()
      }
    }

    // Ripples (perspective elliptical sand waves on gravel; quiet circular drop on opening title dot)
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i]
      const life = rp.big ? 1.5 : rp.user ? 2.1 : 2.2
      const age = (now - rp.t) / 1000 / life
      if (age >= 1) {
        ripples.splice(i, 1)
        continue
      }
      const reach = rp.big
        ? Math.hypot(W, H)
        : rp.sand
          ? Math.min(W, H) * (rp.user ? 0.20 : 0.26)
          : Math.min(W, H) * 0.18
      const rings = rp.user || rp.sand ? 3 : 2
      for (let k = 0; k < rings; k++) {
        const a = age - k * 0.11
        if (a <= 0) continue
        const ease = 1 - Math.pow(1 - a, 2.3)
        const rad = (rp.sand && !rp.user ? 84 * L0.islandS : 5) + ease * reach
        ctx2.globalAlpha = (1 - a) * (1 - a) * (k === 0 ? (rp.user ? 0.48 : 0.26) : 0.14)
        ctx2.strokeStyle = rp.sand
          ? (L0.isDark ? '#d8c7a0' : (k === 0 ? L0.ver : L0.ink))
          : (k === 0 ? L0.ver : L0.ink)
        ctx2.lineWidth = k === 0 ? (rp.user ? 1.25 : 0.95) : 0.7
        ctx2.beginPath()
        if (rp.sand) ctx2.ellipse(rp.x, rp.y, rad, rad * 0.32, 0, 0, Math.PI * 2)
        else ctx2.arc(rp.x, rp.y, rad, 0, Math.PI * 2)
        ctx2.stroke()
      }
    }
    ctx2.globalAlpha = 1
  })
  const kick = () => (prefs.reduced ? loop.wake() : loop.start())
  const offPrefs = onPrefs(() => { size(); kick() })
  const ripple = (big = false, x = cx, y = cy, user = false, sand = false) => {
    if (ripples.length > 8) ripples.shift()
    ripples.push({ x, y, t: performance.now(), big, user, sand })
    kick()
  }

  // Direct garden interactivity: tap or glide across the Karesansui sand to rake & ripple
  veil.addEventListener('pointerdown', (e) => {
    if (leaving || prefs.reduced || !layout) return
    if ((e.target as Element).closest('button, a')) return
    const vr = veil.getBoundingClientRect()
    const x = e.clientX - vr.left, y = e.clientY - vr.top
    const onSand = isInIntroSand(layout, x, y)
    ripple(false, x, y, true, onSand)
    if (prefs.sound) chime(onSand ? 'soft' : 'tap')
    if (!touchedSand) {
      touchedSand = true
      hint.classList.add('is-quiet')
    }
  })
  veil.addEventListener('pointermove', (e) => {
    if (leaving || prefs.reduced || prefs.quality === 'low' || !layout) return
    if (e.pointerType === 'touch' && !e.buttons) return
    const vr = veil.getBoundingClientRect()
    const x = e.clientX - vr.left, y = e.clientY - vr.top
    if (!isInIntroSand(layout, x, y)) return
    const prev = trail.at(-1)
    if (prev && Math.hypot(x - prev.x, y - prev.y) < 14) return
    if (trail.length >= 22) trail.shift()
    trail.push({ x, y, t: performance.now() })
    kick()
  }, { passive: true })

  size()
  const ro = new ResizeObserver(() => {
    size()
    kick()
  })
  ro.observe(veil)
  ro.observe(title)

  let opening: gsap.core.Timeline | undefined
  let closing: gsap.core.Timeline | undefined
  function settle() {
    opening?.progress(1, true).kill()
    opening = undefined
    settled = true
    state.reveal = fullR
    ripples.length = 0
    trail.length = 0
    idleSeconds = 0
    kick()
  }
  const offMotion = onMotionPreference(() => {
    if (prefs.reduced && closing) { closing.progress(1); return }
    if (prefs.reduced) settle()
    else kick()
  })
  if (prefs.reduced) {
    settle()
  } else {
    opening = gsap.timeline({ onComplete: () => { settled = true; state.reveal = fullR } })
    opening
      .fromTo(drop, { y: -cy - 60, scaleY: 2.2, scaleX: 0.7, opacity: 1 }, { y: 0, scaleY: 1, scaleX: 1, duration: 0.72, ease: 'power2.in' }, 0.2)
      .set(drop, { opacity: 0 }, 0.92)
      .fromTo(dot, { scale: 0 }, { scale: 1, duration: 0.85, ease: 'elastic.out(1, 0.45)', clearProps: 'transform' }, 0.92)
      .add(() => ripple(), 0.92)
      .to(state, { reveal: fullR, duration: 2.1, ease: 'power2.out' }, 0.92)
      .fromTo(kicker, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.65)
      .fromTo(letters, { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: 0.052, duration: 0.85, ease: 'power3.out', clearProps: 'transform,opacity' }, 0.75)
      .fromTo(tag, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity' }, 1.02)
      .fromTo(actions, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out', clearProps: 'transform,opacity' }, 1.18)
      .fromTo(hint, { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.65, ease: 'power2.out', clearProps: 'transform,opacity' }, 1.48)
    kick()
  }

  function enterDay() {
    if (leaving) return
    leaving = true
    settle()
    history.pushState(null, '', '#/vuon') // back button returns to the title; no re-render now
    if (prefs.reduced) { finish(); return }
    ripple(true)
    closing = gsap.timeline({ onComplete: finish })
      .to([kicker, ...letters, dot], { opacity: 0, y: -8, stagger: 0.02, duration: 0.34, ease: 'power2.in' }, 0)
      .to([tag, actions, hint], { opacity: 0, y: -5, duration: 0.3 }, 0)
      .to(veil, { opacity: 0, duration: 0.52, ease: 'sine.inOut' }, 0.16)
  }

  btn.addEventListener('click', enterDay)
  const crossTo = (part: 2 | 3) => () => {
    if (leaving) return
    leaving = true
    settle()
    const route = PARTS[part - 1].route
    if (prefs.reduced) {
      dispose()
      veil.remove()
      location.hash = route
      return
    }
    ripple(true)
    crossBridge(route, part, false)
  }
  moonAlt.addEventListener('click', crossTo(2))
  dawnAlt.addEventListener('click', crossTo(3))

  function finish() {
    dispose()
    veil.remove()
    then()
  }
  function dispose() {
    closing?.kill()
    opening?.kill()
    offMotion()
    loop.dispose()
    offPrefs()
    ro.disconnect()
  }
  return dispose
}
