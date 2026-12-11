import { fill, h, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, handLantern, shelf, tone, wash, worker } from '../../ui/part3/art'
import { act, asDetail, asFact, moveTo, stage, timers, voice } from '../../ui/part3/kit'
import { T } from './content'

const L = T.labels
const SH = shelf(620, 3, 2, 140, 84)
const START: Pt = [820, 600]
const BOWL: Pt = [500, 610]

/** The worker's bowl: whatever he has read lands in it (the scene adds slips). */
function bowl() {
  const [x, y] = BOWL
  const slips = s('g', { class: 'p3-slips' })
  return {
    slips,
    g: s('g', { class: 'p3-bowl' },
      s('ellipse', { class: 'p3-shadow', cx: x + 6, cy: y + 30, rx: 50, ry: 6 }),
      slips,
      wash(tone(`M${x - 46} ${y}Q${x - 42} ${y + 30} ${x} ${y + 30}Q${x + 42} ${y + 30} ${x + 46} ${y}Z`, 'k', 0.42)),
      tone(`M${x - 46} ${y}a46 7 0 1 0 92 0a46 7 0 1 0 -92 0Z`, 'k', 0.2),
      tone(brushD([[x - 46, y], [x - 30, y + 24], [x, y + 30], [x + 30, y + 25]], 2.4, 0.05, 0.2, 0.4, 0.05), 'k', 0.85)),
  }
}

/** Dusk over the yard, with a hole of light around the worker's lantern that follows him (the scene moves `hole`). */
function dusk() {
  const hole = s('circle', { class: 'p3-dusk-hole', r: 150, fill: 'url(#p3-hole)' })
  return {
    hole,
    g: s('g', { class: 'p3-dusk', 'aria-hidden': 'true' },
      s('defs', null,
        s('radialGradient', { id: 'p3-hole' }, s('stop', { offset: 0, 'stop-color': 'black' }), s('stop', { offset: 0.45, 'stop-color': 'black' }), s('stop', { offset: 1, 'stop-color': 'white' })),
        s('mask', { id: 'p3-dusk-mask', maskUnits: 'userSpaceOnUse', x: -600, y: -1000, width: 2400, height: 2800 },
          s('rect', { x: -600, y: -1000, width: 2400, height: 2800, fill: 'white' }), hole)),
      s('rect', { class: 'p3-dusk-fill', x: -600, y: -1000, width: 2400, height: 2800, mask: 'url(#p3-dusk-mask)' })),
  }
}

/**
 * Find the brief by the box labels, at dusk, by the light of the worker's lantern: vague labels make him open every
 * box in turn; clear ones take him straight to it, and the dusk lifts.
 */
export function labelsScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const wk = worker()
  wk.append(handLantern())
  const bw = bowl()
  const dk = dusk()
  const st = stage(ctx, {
    cls: 'p3-labels-scene', band: [380, 900], aria: L.aria,
    art: [backdrop({ fence: [[-400, 380], [870, 1600]], maple: true }), SH.g, bw.g, wk, dk.g],
  })
  // the lantern hangs at the worker's right hand: the light follows it
  const stand = (p: Pt) => {
    moveTo(wk, ...p, 1.25)
    dk.hole.style.transform = `translate(${p[0] + 31}px, ${p[1] - 81}px)`
  }
  stand(START)
  const v = voice(st)
  v.task(L.want)
  // wide: the bowl's name sits beside it, so a short screen keeps it; a phone has sand to spare under it
  const bowlName = h('p', { class: 'p3-label' }, L.bowl)
  st.onFit((tall) => st.put(bowlName, ...((tall ? [BOWL[0], BOWL[1] + 52] : [BOWL[0] - 136, BOWL[1] + 10]) as Pt)))

  const find = act(L.find, () => (round === 1 && renamed === 0 ? startRename() : search()))
  v.acts(find)
  let opened = 0
  const tally = (n: number) => v.kicker(fill(L.opened, { n: (opened = n) }))
  tally(0)

  let round = 0, renamed = 0
  const tags = L.boxes.map((b, i) => {
    const el = h('button', { type: 'button', class: 'p3-boxtag', disabled: true, 'aria-label': fill(L.renameLabel, { name: b.vague }), onClick: () => rename(i) }, b.vague)
    st.put(el, SH.spots[i][0], SH.spots[i][1] + 6)
    return el
  })
  const target = L.boxes.length - 1

  function search() {
    find.disabled = true
    v.clear()
    bw.slips.replaceChildren()
    SH.boxes.forEach((b) => b.classList.remove('is-open', 'is-found'))
    tags.forEach((x) => x.classList.remove('is-lit'))
    wk.classList.remove('is-carry')
    tally(0)
    const clear = round > 0
    const order = clear ? [target] : L.boxes.map((_, i) => i)
    const step = ctx.reduced ? 0 : 900
    wk.classList.add('is-walk')
    order.forEach((i, k) => later(() => {
      stand([SH.spots[i][0] - 30, 566])
      later(() => {
        SH.boxes[i].classList.add('is-open')
        tags[i].classList.add('is-lit')
        ctx.chime('tap')
        tally(opened + 1)
        if (i !== target) bw.slips.append(s('rect', { class: 'p3-in-paper', x: BOWL[0] - 30 + (k % 4) * 15, y: BOWL[1] - 14 - Math.floor(k / 4) * 6, width: 20, height: 14, rx: 1, transform: `rotate(${(k * 37) % 30 - 15} ${BOWL[0] - 20 + (k % 4) * 15} ${BOWL[1] - 7})` }))
      }, step * 0.5)
    }, step * k))
    later(() => {
      wk.classList.remove('is-walk')
      wk.classList.add('is-carry')
      SH.boxes[target].classList.add('is-found')
      if (clear) {
        st.root.classList.add('is-dawn')
        v.say(L.clear, 'wk', 'yes')
        ctx.chime('ok')
        ctx.insight(asFact(L.insight), asDetail(L.detail))
        return
      }
      v.say(L.vague, 'wk', 'no')
      ctx.chime('low')
      ctx.prompt(L.promptRename, 'wrong')
      round = 1
      find.textContent = L.renameBtn
      find.disabled = false
      find.focus({ preventScroll: true })
    }, step * order.length + (ctx.reduced ? 0 : 200))
  }

  // the report covers the shelf: it goes when Mai takes up the brush
  function startRename() {
    v.clear()
    find.disabled = true
    tags.forEach((t) => (t.disabled = false))
    st.root.classList.add('is-renaming')
    tags[0].focus({ preventScroll: true })
    ctx.prompt(L.promptRename)
  }

  function rename(i: number) {
    const t = tags[i]
    t.removeAttribute('aria-label')
    t.disabled = true
    // the old slip turns over and the new name is written on its back
    t.classList.add('is-clear')
    later(() => (t.textContent = L.boxes[i].clear), ctx.reduced ? 0 : 180)
    SH.boxes[i].classList.remove('is-open', 'is-found')
    ctx.chime('tap')
    if (++renamed < tags.length) {
      tags.find((x) => !x.disabled)?.focus({ preventScroll: true })
      return ctx.prompt(L.promptRename, 'ok')
    }
    st.root.classList.remove('is-renaming')
    find.textContent = L.findAgain
    find.disabled = false
    find.focus({ preventScroll: true })
    ctx.prompt(L.promptAgain, 'ok')
  }

  v.say(L.open, 'wk')
  ctx.prompt(L.prompt)
}
