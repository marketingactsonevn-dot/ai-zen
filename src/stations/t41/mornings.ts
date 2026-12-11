import { fill, h, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, gatePosts, mai, notebook, worker } from '../../ui/part3/art'
import { act, asDetail, asFact, inked, moveTo, stage, timers, voice } from '../../ui/part3/kit'
import { T } from './content'

const M = T.mornings
const GATE: [number, number] = [330, 440]
const BOOK: Pt = [452, 352]
const MAI: Pt = [590, 606]
const WK: Pt = [820, 596]
const wispAt = (i: number): Pt => [WK[0] - 70 - i * 18, 452 - i * 34]

/** Three mornings: rules said aloud blow away overnight; rules written in the notebook at the gate are read the next day. */
export function morningsScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const wk = worker(), mi = mai()
  const book = notebook(BOOK[0], BOOK[1], 40, true)
  const night = s('rect', { class: 'p3-night', x: -400, y: -800, width: 2000, height: 2400 })
  const st = stage(ctx, {
    cls: 'p3-mornings-scene', band: [300, 900], aria: M.aria,
    art: [backdrop({ fence: [[-400, GATE[0] - 30], [GATE[1] + 30, 1600]], maple: true }), gatePosts(...GATE), book, mi, wk, night],
  })
  moveTo(mi, ...MAI, 1.25)
  moveTo(wk, ...WK, 1.25)
  st.put(inked('', M.book, 'p3-under'), BOOK[0] + 20, BOOK[1] + 70)
  const v = voice(st)
  const nightBtn = act(M.night, () => pass())
  let day = 0
  const show = (prompt: string) => {
    v.kicker(fill(M.count, { n: day + 1 }))
    v.task(prompt)
    ctx.prompt(prompt)
  }

  // Mai's three rules are what she can say (or write) this morning
  const wisps: HTMLElement[] = []
  const rules = M.rules.map((r, i) => act(r, () => use(i), 'p3-say'))
  const left = () => rules.filter((b) => b.isConnected)
  function offer() {
    v.acts(...rules)
    rules[0].focus({ preventScroll: true })
  }

  function use(i: number) {
    rules[i].remove()
    if (day === 0) {
      // said aloud: the words float by the worker's head, and he nods
      v.say(M.rules[i], 'mai')
      const w = h('p', { class: 'p3-wisp' }, M.rules[i])
      st.put(w, ...wispAt(wisps.length))
      wisps.push(w)
      later(() => v.say(M.heard, 'wk'), ctx.reduced ? 0 : 700)
      ctx.chime('soft')
    } else {
      // written: Mai inks it into the notebook at the gate
      if (left().length === 2) moveTo(mi, BOOK[0] + 84, 560, 1.25)
      book.classList.remove('is-catch')
      void book.getBoundingClientRect()
      book.classList.add('is-catch')
      v.say(M.rules[i], 'mai')
      ctx.chime('tap')
    }
    if (left().length) return left()[0].focus({ preventScroll: true })
    v.acts(nightBtn)
    nightBtn.focus({ preventScroll: true })
    show(M.promptNight)
  }

  function pass() {
    v.acts()
    v.clear()
    st.root.classList.add('is-night')
    wisps.forEach((w) => w.classList.add('is-gone'))
    moveTo(mi, ...MAI, 1.25)
    ctx.chime('low')
    const step = ctx.reduced ? 0 : 1600
    later(() => {
      st.root.classList.remove('is-night')
      wisps.forEach((w) => w.remove())
      wisps.length = 0
      day++
      // a new morning: the worker comes in through the gate knowing nothing but what is written there
      wk.classList.add('is-walk')
      moveTo(wk, GATE[0] - 60, 500, 1.25)
      later(() => moveTo(wk, BOOK[0] + 24, 520, 1.25), step * 0.4)
      later(() => {
        wk.classList.toggle('is-asking', day === 2)
        moveTo(wk, ...WK, 1.25)
      }, step * (day === 2 ? 1.2 : 0.8))
      later(() => {
        wk.classList.remove('is-walk', 'is-asking')
        if (day === 1) {
          v.say(M.forgot, 'wk', 'no')
          show(M.promptWrite)
          return offer()
        }
        v.say(M.read, 'wk', 'yes')
        v.kicker(fill(M.count, { n: 3 }))
        v.task('')
        ctx.chime('ok')
        ctx.insight(asFact(M.insight), asDetail(M.detail))
      }, step * (day === 2 ? 2 : 1.4))
    }, step)
  }

  v.say(M.open, 'wk')
  show(M.prompt)
  offer()
}
