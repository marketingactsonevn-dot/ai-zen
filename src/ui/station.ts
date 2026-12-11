import { stationThreshold } from './chapter'
import { insightReader } from './insight-reader'
import './moon-player.css'
import './station-controls.css'
import { h } from '../core/dom'
import { ALL_STATIONS, L, PARTS, addSources, displayNo, gardensOfPart, stationIndex, type Fact } from '../core/content'
import { STATIONS } from '../stations/registry'
import type { Detail, SceneCtx, SceneDef, StationModule, TextZone } from '../stations/types'
import { onMotionPreference, prefs } from '../core/prefs'
import { releasePooledStage } from '../core/stage-pool'
import { progress } from '../core/progress'
import { gsap } from '../core/anim'
import { chime, stopCue } from '../core/sound'
import { fact, tag } from './fact'
import { quizScene } from './quiz'
import { mountLessonPage } from './lesson-page'
import { icon } from './icons'
import { setCrumb, setPart } from './topbar'
import { prefetchStation, whenIdle } from './prefetch'
import { watchScene } from './autolow'
import { mountWorldBackdrop } from './shinhanga-worlds'

const TYPING = 'input, textarea, select, [contenteditable], [role="slider"], [role="listbox"], [role="tab"], [role="radio"], [role="dialog"], dialog'
/** Part 2 (H7): after this long without a touch, key or wheel in the scene, the frame invites again */
const IDLE_MS = 6000
/** Part 2: text zones (TextZone) only from this width; below it the insight stays in the foot */
const ZONES_MQ = '(min-width: 721px)'

/** Station = full-viewport scene player: art → interaction → insight, flipped with ← → or the rail. */
export async function renderStation(root: HTMLElement, id: number, start: number, stale: () => boolean): Promise<(() => void) | null> {
  const requestedHash = location.hash
  const idx = stationIndex(id)
  const demo = import.meta.env.DEV && id === 99 // dev-only playground of the Part 2 components (src/ui/part2/demo.ts)
  if (idx < 0 && !demo) {
    location.hash = '#/vuon'
    return null
  }
  const meta = demo ? { id, title: 'B.7 demo', teaser: '', garden: gardensOfPart(2)[0] } : ALL_STATIONS[idx]
  if (demo) (setPart(2), (document.documentElement.dataset.part = '2'))
  const part = meta.garden.part
  const after = ALL_STATIONS[idx + 1]
  const next = after?.garden.part === part ? after : undefined // "next station" never crosses into the other part
  const mapHref = PARTS.find((p) => p.id === part)?.route ?? '#/vuon'
  document.documentElement.dataset.garden = String(meta.garden.id)
  setCrumb(`${displayNo(id)}  ${meta.title}`)

  const player = h('section', { class: 'player station-player', 'aria-label': `${L.station} ${part === 1 ? id : displayNo(id)}: ${meta.title}` }) // Part 1 aria unchanged
  root.append(player)

  const loader = STATIONS[id]
  if (!loader) {
    player.append(soon(meta.title, mapHref))
    return () => {}
  }
  const loading = h('p', { class: 'player-loading' }, L.loading)
  player.append(loading)
  const p2 = part >= 2
  let mod: StationModule
  try {
    mod = (await loader()).default
  } catch (e) {
    console.error(e)
    loading.textContent = L.error
    return null
  }
  // Back may already have restored the preceding URL while its hashchange
  // is still queued. A late import must not replace that history entry.
  if (stale() || location.hash !== requestedHash) return null
  loading.remove()
  addSources(mod.content.sources)
  if (!demo) progress.visit(id)

  // the last station of a part has no next one: 18's ensō leads over the bridge to Part 2, 39's to its exam and toolkit
  const scenes: SceneDef[] = [...mod.scenes, quizScene(id, mod.content.quiz, () => go(mod.scenes.length + 1)), summaryScene(meta.title, mod.content.summary, part, mapHref, next, mod.content.summaryLink)]
  const explored = new Set<number>()
  const host = h('div', { class: 'scenes' })
  const prevBtn = h('button', { class: 'rail-btn', type: 'button', 'aria-label': L.prevScene, title: L.prevScene, onClick: () => go(cur - 1) }, icon('arrowL'))
  const nextBtn = h('button', { class: 'rail-btn next', type: 'button', 'aria-label': L.nextScene, onClick: advance }, icon('arrowR'))
  const dots = scenes.map((sc, i) =>
    h('button', { class: `rail-dot${i === scenes.length - 2 ? ' is-quiz' : i === scenes.length - 1 ? ' is-end' : ''}`, type: 'button', 'aria-label': `${i + 1}. ${sc.label}`, title: sc.label, onClick: () => go(i) }))
  const sceneCount = h('span', { class: 'rail-count' })
  const sceneTitle = h('span', { class: 'rail-title visually-hidden' })
  const caption = h('p', { class: 'rail-caption', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' }, sceneCount, sceneTitle)
  const rail = h('nav', { class: 'rail station-controls', 'aria-label': L.sceneNav }, prevBtn, h('div', { class: 'rail-center' }, caption, h('div', { class: 'rail-dots' }, ...dots)), nextBtn)
  player.append(host, rail)

  let cur = -1 // the scene the rail points at (where the viewer is going)
  let mounted = -1
  let curEl: HTMLElement | null = null // the scene actually mounted
  let curCleanup: (() => void) | null = null
  let leaving: Animation | null = null // the mounted scene is fading out; the swap then mounts whatever `cur` is by then
  let entering: Animation | null = null
  let exitDirection = 0
  let pendingSwap: number | undefined
  let departingFocus: HTMLElement | null = null
  let disposed = false
  let unwatch: (() => void) | null = null // auto-low watch on the mounted scene
  let atThreshold = start === 0 && !/^#\/tram\/\d+\/\d+/.test(requestedHash)
  const syncAddress = () => {
    const address = `#/tram/${id}/${cur + 1}`
    if (location.hash !== address) history.replaceState(null, '', address)
  }

  function advance() {
    if (cur < scenes.length - 1) return go(cur + 1)
    // Repeated presses during an exit must leave a chance to see the recap.
    if (next && mounted === cur && !leaving && !entering) location.hash = `#/tram/${next.id}`
  }

  function stopTransitions() {
    clearTimeout(pendingSwap)
    pendingSwap = undefined
    leaving?.cancel()
    entering?.cancel()
    leaving = entering = null
  }

  function reveal(el: HTMLElement, from: Keyframe, duration: number) {
    const animation = el.animate([from, { opacity: 1, transform: 'none' }], {
      duration, easing: 'cubic-bezier(.18,.69,.24,1)',
    })
    entering = animation
    animation.onfinish = () => { if (entering === animation) entering = null }
  }

  function restoreFocus(el: HTMLElement) {
    if (departingFocus && document.activeElement === document.body) {
      const target = el.contains(departingFocus) ? departingFocus : el
      target.focus({ preventScroll: true })
    }
    departingFocus = null
  }

  function go(i: number) {
    i = Math.max(0, Math.min(scenes.length - 1, i))
    if (disposed || i === cur) return
    cur = i
    sync()
    if (!atThreshold) syncAddress()
    const dir = Math.sign(cur - mounted)
    const focus = document.activeElement
    if (focus instanceof HTMLElement && curEl?.contains(focus)) departingFocus = focus
    if (!curEl || prefs.reduced) {
      stopTransitions()
      return swap()
    }
    // Requests going in the same direction share the running exit. Its callback
    // mounts the most recent destination, including direct jumps using the index.
    if (leaving && dir === exitDirection) return
    const el = curEl
    const style = entering || leaving ? getComputedStyle(el) : null
    const start = { opacity: style?.opacity ?? 1, transform: style?.transform ?? 'none' }
    stopTransitions()
    if (cur === mounted) {
      // Reversing back to a live game keeps its selections, focus and timers.
      el.inert = false
      restoreFocus(el)
      reveal(el, start, 135)
      return
    }
    el.inert = true
    exitDirection = dir
    const distance = prefs.calm ? 10 : 24
    const exit = el.animate([start, { opacity: 0, transform: `translateX(${-dir * distance}px)` }], {
      duration: prefs.calm ? 110 : 145, easing: 'ease-in', fill: 'forwards',
    })
    leaving = exit
    exit.onfinish = () => {
      // Mount outside the animation tick. An already-queued finish from a
      // cancelled exit must never remove a newer live scene.
      if (leaving !== exit || disposed) return
      pendingSwap = window.setTimeout(() => { if (leaving === exit && !disposed) swap() }, 0)
    }
  }

  function swap() {
    const previous = mounted
    stopTransitions()
    if (curEl && previous === cur) {
      curEl.inert = false
      restoreFocus(curEl)
      return
    }
    unwatch?.()
    curCleanup?.()
    curEl?.remove()
    mounted = cur
    const { el, cleanup } = mountScene(mounted)
    releasePooledStage()
    curEl = el
    curCleanup = cleanup
    restoreFocus(el)
    unwatch = watchScene(el)
    if (previous < 0 || prefs.reduced) return
    const distance = Math.sign(mounted - previous) * (prefs.calm ? 14 : 30)
    reveal(el, { opacity: .18, transform: `translateX(${distance}px)` }, prefs.calm ? 185 : 255)
  }

  const removeMotionListener = onMotionPreference(() => {
    if (!prefs.reduced || (!leaving && !entering)) return
    swap()
  })

  function sync() {
    sceneCount.textContent = `${cur + 1} / ${scenes.length}`
    sceneTitle.textContent = scenes[cur].label
    dots.forEach((d, i) => {
      d.classList.toggle('on', i === cur)
      d.classList.toggle('seen', explored.has(i))
      d.tabIndex = i === cur ? 0 : -1
      if (i === cur) d.setAttribute('aria-current', 'step')
      else d.removeAttribute('aria-current')
    })
    prevBtn.disabled = cur === 0
    nextBtn.disabled = cur === scenes.length - 1 && !next
    nextBtn.classList.toggle('ready', explored.has(cur))
    nextBtn.title = cur === scenes.length - 1 && next ? `${L.next}: ${next.title}` : L.nextScene
    nextBtn.setAttribute('aria-label', nextBtn.title)
  }

  function mountScene(i: number) {
    const art = h('div', { class: 'scene-art' })
    const foot = h('div', { class: 'scene-foot' })
    const el = h('div', { class: p2 && i < mod.scenes.length ? 'scene moon-landscape' : 'scene', 'data-station': id, 'data-scene': i + 1, role: 'group', tabindex: '-1', 'aria-label': scenes[i].label }, art, foot)
    host.append(el)
    const cleanups: (() => void)[] = []
    if (i < mod.scenes.length) {
      cleanups.push(mountWorldBackdrop(el, id, i))
    }
    let active = true
    const promptTimers = new Set<ReturnType<typeof setTimeout>>()
    const gctx = gsap.context(() => {}, el)
    let promptEl: HTMLElement | null = null
    let promptText = '' // Part 2: the step's instruction, said again when the viewer stalls
    let insightEl: HTMLElement | null = null
    let insightObserver: ResizeObserver | null = null
    let closeReader: (() => void) | undefined
    cleanups.push(() => { insightObserver?.disconnect(); closeReader?.() })

    const hidePrompt = () => {
      if (!promptEl) return
      const p = promptEl
      promptEl = null
      p.classList.add('out')
      const timer = setTimeout(() => { p.remove(); promptTimers.delete(timer) }, 500)
      promptTimers.add(timer)
    }
    if (!p2) {
      // The prompt occupies room below the artwork. Collapsing it on pointerdown
      // would move the control before click, or shift the coordinates during a drag.
      art.addEventListener('click', hidePrompt)
      el.addEventListener('keyup', (e) => !['ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key) && hidePrompt())
    }

    const markExplored = () => {
      if (explored.has(i)) return
      explored.add(i)
      if (i === cur) sync()
    }

    // Part 2 · H7: 6 s without input → .is-idle on the scene (guide marks breathe harder and lean the way to go, see
    // part2/guide.ts) and a 'p2:idle' event; an unfinished step gets its prompt back. Any touch, key or wheel re-arms.
    let idleT = 0
    if (p2) {
      const arm = () => {
        clearTimeout(idleT)
        el.classList.remove('is-idle')
        idleT = window.setTimeout(() => {
          el.classList.add('is-idle')
          if (!promptEl && promptText && !explored.has(i)) ctx.prompt(promptText)
          el.dispatchEvent(new CustomEvent('p2:idle'))
        }, IDLE_MS)
      }
      const evs = ['pointerdown', 'keydown', 'wheel'] as const
      evs.forEach((e) => el.addEventListener(e, arm, { passive: true }))
      arm()
      cleanups.push(() => clearTimeout(idleT))
    }

    // Part 2 · text zone: on wide screens the insight sits in a quiet corner of the art instead of the foot
    let zone: TextZone | null = p2 ? (scenes[i].text ?? null) : null
    let zoneEl: HTMLElement | null = null
    const wide = p2 ? matchMedia(ZONES_MQ) : null
    const placeInsight = () => {
      if (!insightEl) return
      if (zone && wide?.matches && !insightEl.querySelector('.insight-detail')) {
        zoneEl ??= h('div', { class: 'scene-zone' })
        zoneEl.dataset.z = zone
        if (!zoneEl.isConnected) art.append(zoneEl)
        if (insightEl.parentElement !== zoneEl) zoneEl.append(insightEl)
      } else {
        if (insightEl.parentElement !== foot) foot.prepend(insightEl)
        zoneEl?.remove()
      }
    }
    const clearInsight = () => {
      closeReader?.()
      closeReader = undefined
      insightObserver?.disconnect()
      insightObserver = null
      insightEl?.remove()
      insightEl = null
      zoneEl?.remove()
    }
    if (wide) {
      wide.addEventListener('change', placeInsight)
      cleanups.push(() => wide.removeEventListener('change', placeInsight))
    }

    const ctx: SceneCtx = {
      get reduced() { return prefs.reduced },
      get quality() { return prefs.quality },
      art,
      el,
      prompt(text, tone) {
        if (!active) return
        if (p2 && promptEl) {
          // Keep the current reading position as the next step replaces the instruction.
          promptEl.lastChild!.textContent = text
          if (tone) promptEl.dataset.tone = tone
          else delete promptEl.dataset.tone
          if (!prefs.reduced) promptEl.animate([{ opacity: 0.35 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' })
        } else {
          promptEl?.remove()
          promptEl = h('p', { class: 'scene-prompt', role: 'status', 'data-tone': tone ?? null }, h('span', null, text))
          foot.append(promptEl)
        }
        if (tone !== 'wrong') promptText = text
      },
      insight(f: Fact | string, detail?: Detail, explored = true) {
        if (!active) return h('div')
        hidePrompt()
        clearInsight()
        const box = h('div', { class: 'scene-insight', 'aria-live': 'polite' }, fact(f, 'p', 'insight-text'))
        if (p2) {
          const text = box.querySelector<HTMLElement>('.insight-text')!
          const hint = h('span', { class: 'insight-scroll-hint', hidden: true }, L.scrollToRead)
          box.append(hint)
          insightObserver = new ResizeObserver(() => {
            const scrollable = box.parentElement !== foot && text.scrollHeight > text.clientHeight + 2
            text.tabIndex = scrollable ? 0 : -1
            hint.hidden = !scrollable
          })
          insightObserver.observe(text)
        }
        const lines = (Array.isArray(detail) ? detail : [detail]).filter((d): d is Fact | string => !!d)
        if (lines.length) {
          const more = lines.length === 1 ? fact(lines[0], 'p', 'insight-detail') : h('div', { class: 'insight-detail' }, ...lines.map((d) => fact(d, 'p')))
          more.hidden = true
          const moreLabel = p2 ? L.moreP2 : L.more
          const btn = h('button', { class: 'insight-more', type: 'button', 'aria-expanded': 'false' }, moreLabel)
          btn.addEventListener('click', () => {
            more.hidden = !more.hidden
            btn.setAttribute('aria-expanded', String(!more.hidden))
            btn.textContent = more.hidden ? moreLabel : L.less
          })
          box.append(btn, more)
        }
        foot.prepend(box)
        insightEl = box
        placeInsight()
        if (p2) closeReader = insightReader(box, foot, () => [
          fact(f, 'p', 'insight-reader-lead'), ...lines.map(line => fact(line, 'p', 'insight-reader-detail'))
        ])
        if (!prefs.reduced) {
          gctx.add(() => p2
            ? gsap.fromTo(box, { opacity: 0.3 }, { opacity: 1, duration: 0.24, ease: 'power2.out', clearProps: 'opacity' })
            : gsap.fromTo(box, { clipPath: 'inset(0 100% 0 0)', opacity: 0.2 }, { clipPath: 'inset(0 -2% 0 0)', opacity: 1, duration: 1.4, ease: 'power2.out', clearProps: 'clipPath' }))
        }
        if (explored) markExplored()
        return box
      },
      clearInsight,
      complete() {
        if (!active) return
        if (p2) hidePrompt()
        markExplored()
      },
      textZone(z) {
        if (!p2) return
        zone = z
        placeInsight()
      },
      fact,
      tag,
      chime,
      anim: (fn) => { if (active) gctx.add(fn) },
      onCleanup: (fn) => { if (active) cleanups.push(fn); else fn() },
    }
    gctx.add(() => {
      try {
        const c = scenes[i].mount(ctx)
        if (typeof c === 'function') cleanups.push(c)
      } catch (e) {
        console.error(e)
        art.append(h('p', { class: 'player-loading' }, L.error))
      }
    })
    return {
      el,
      cleanup: () => {
        stopCue()
        active = false
        promptTimers.forEach(clearTimeout)
        promptTimers.clear()
        el.getAnimations({ subtree: true }).forEach((a) => a.cancel())
        cleanups.reverse().forEach((f) => {
          try {
            f()
          } catch (e) {
            console.error(e)
          }
        })
        gctx.revert()
      },
    }
  }

  const onKey = (e: KeyboardEvent) => {
    if (atThreshold || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return
    const target = e.target instanceof Element ? e.target : null
    if (target?.closest(TYPING + ', .src, .src-pop, .settings') || document.querySelector('.src.open')) return
    const atIndex = target?.closest('.rail-dot') != null
    if (atIndex && (e.key === 'Home' || e.key === 'End')) {
      e.preventDefault()
      go(e.key === 'Home' ? 0 : scenes.length - 1)
      dots[cur].focus({ preventScroll: true })
      return
    }
    if (!['ArrowRight','ArrowLeft','PageDown','PageUp'].includes(e.key)) return
    e.preventDefault()
    if (e.repeat) return
    if (e.key === 'ArrowRight' || e.key === 'PageDown') advance()
    else go(cur - 1)
    if (atIndex) dots[cur].focus({ preventScroll: true })
  }
  addEventListener('keydown', onKey)

  const first = Math.min(start, scenes.length - 1)
  const chapterCleanup = atThreshold ? stationThreshold(player, id, meta.garden.name, displayNo(id), meta.title, mod.content.kicker, () => {
    atThreshold = false
    go(first)
  }) : null
  // Mount floating controls and animations when the visitor enters. Numbered
  // deep links still open the requested scene directly.
  if (!chapterCleanup) go(first)

  return () => {
    disposed = true
    removeMotionListener()
    stopTransitions()
    unwatch?.()
    removeEventListener('keydown', onKey)
    chapterCleanup?.()
    curCleanup?.()
    gsap.killTweensOf(host.children)
  }
}

/** The final thought and its destinations sit together on the shore. */
function summaryScene(title: string, text: string, part: number, mapHref: string, next?: (typeof ALL_STATIONS)[number], link?: { href: string; label: string }): SceneDef {
  return {
    label: L.summaryEyebrow,
    mount(ctx) {
      const destination = next ? `#/tram/${next.id}` : part === 1 ? PARTS[1].route : part === 2 ? '#/do-nghe' : mapHref
      const nextLabel = next ? `${L.next} · ${next.title}` : part === 1 ? L.toPartTwo : part === 2 ? L.openToolkit : L.backToMap
      const actions = h('div', { class: 'summary-actions' },
        h('a', { class: 'lesson-primary', href: destination }, nextLabel, icon('arrowR', 'icon sm')),
        !next && part === 2 ? h('a', { class: 'lesson-link', href: '#/bai-thi-trang' }, L.examTwo) : null,
        link ? h('a', { class: 'lesson-link', href: link.href }, link.label) : null,
        !next && part > 2 ? null : h('a', { class: 'lesson-link', href: mapHref }, L.backToMap))
      const copy = h('div', { class: 'recap-reading' },
        h('div', { class: 'lesson-kicker recap-kicker' },
          h('span', null, L.summaryEyebrow),
          h('span', { class: 'lesson-kicker-break', 'aria-hidden': 'true' }), h('h2', { class: 'recap-title' }, title)),
        h('p', { class: 'summary-text' }, text), actions)
      const length = text.length > 200 ? 'long' : text.length > 95 ? 'medium' : 'short'
      mountLessonPage(ctx, h('div', { class: 'lesson-page recap-sheet summary', 'data-length': length }, copy), 'recap')
      ctx.complete()
      chime('finish')
      ctx.onCleanup(whenIdle(() => prefetchStation(next?.id)))
    },
  }
}

function soon(title: string, mapHref: string) {
  return h('div', { class: 'soon' },
    h('p', { class: 'soon-label' }, L.soon),
    h('h1', { tabindex: '-1' }, title),
    h('p', null, L.soonText),
    h('a', { class: 'btn ghost', href: mapHref }, L.backToMap))
}
