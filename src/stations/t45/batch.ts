import { h } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, worker } from '../../ui/part3/art'
import { act, asDetail, asFact, placeAt, stage, timers, voice } from '../../ui/part3/kit'
import { giftStacks, SUN } from './art'
import { T } from './content'

const B = T.batch
const LEVER: Pt = [640, 614]
/** wide: the card pair opens left of the stand, beside the first four boxes, and the worker waits on the right;
 * on a phone the sky above the stand is too short: the pair is laid on the sand in the locked lever's place */
const WK = { wide: [952, 486] as Pt, tall: [532, 484] as Pt }, PAIR = { wide: [392, 404] as Pt, tall: [615, 606] as Pt }

/** Forty gift boxes to re-card: run them all at once, or the first four, look at the change, and only then the rest. */
export function batchScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const ms = (n: number) => (ctx.reduced ? 0 : n)
  const wk = worker()
  const gifts = giftStacks()
  const st = stage(ctx, {
    cls: 'p3-batch-scene', band: [330, 900], aria: B.aria,
    art: [backdrop({ sun: SUN, fence: [[-400, 560], [920, 1600]] }), gifts.g, wk],
  })
  const v = voice(st)

  // the lever: a real two-notch slider (arrows move it, Enter starts), its two ends named under it
  const range = h('input', { class: 'range p3-lever-range', type: 'range', min: 0, max: 1, step: 1, value: 0, 'aria-label': B.leverName }) as HTMLInputElement
  const ends = B.lever.map((t, i) => h('button', { type: 'button', class: 'p3-lever-end', tabindex: -1, onClick: () => ((range.value = String(i)), notch()) }, t))
  const goBtn = h('button', { type: 'button', class: 'p3-next p3-lever-go', onClick: () => run() }, B.go)
  const lever = h('div', { class: 'p3-lever' }, h('div', { class: 'p3-lever-row' }, ends[0], range, ends[1]), goBtn)
  st.put(lever, ...LEVER)
  const notch = () => {
    const n = +range.value
    range.setAttribute('aria-valuetext', B.lever[n])
    ends.forEach((b, i) => b.classList.toggle('is-on', i === n))
    gifts.batch.forEach((g) => g.classList.toggle('is-batch', n === 1))
  }
  range.addEventListener('input', notch)
  range.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return
    e.preventDefault()
    run()
  })
  notch()

  // the card before and after, side by side; on the new one, each change is a button to check
  const chg = B.changes.map((_, k) => h('button', { type: 'button', class: `p3-chg c${k}`, onClick: () => check(k) },
    k === 0 ? B.greet : k === 1 ? B.sign : B.price))
  const card = (head: string, ...kids: HTMLElement[]) => h('div', { class: 'p3-card' }, h('small', null, head), ...kids)
  const pair = h('div', { class: 'p3-cardpair', hidden: true },
    card(B.before, h('p', { class: 'p3-chg is-old' }, B.greetOld), h('p', { class: 'p3-chg is-old' }, B.signOld)),
    card(B.after, ...chg))
  st.onFit((tall) => {
    placeAt(wk, ...(tall ? WK.tall : WK.wide), 1.05)
    st.put(pair, ...(tall ? PAIR.tall : PAIR.wide))
  })

  let phase: 'idle' | 'check' | 'done' = 'idle', busy = false, found = false
  const more = act(B.more, () => rest())

  function reset() {
    gifts.cards.forEach((c) => c.classList.remove('is-new', 'is-price'))
    chg.forEach((b) => b.classList.remove('is-ok', 'is-found'))
    pair.hidden = true
    found = false
  }

  function run() {
    if (busy || phase !== 'idle') return
    busy = true
    reset()
    const n = +range.value ? 4 : 40
    const gap = n === 40 ? 45 : 260
    gifts.cards.slice(0, n).forEach((c, k) => later(() => c.classList.add('is-new', 'is-price'), ms(k * gap)))
    v.say(B.lever[+range.value], 'wk')
    ctx.chime('tap')
    later(() => {
      busy = false
      if (n === 40) {
        v.say(B.all, 'mai', 'no')
        ctx.chime('low')
        return void ctx.prompt(B.promptAgain, 'wrong')
      }
      phase = 'check'
      lever.classList.add('is-locked')
      pair.hidden = false
      v.say(B.first, 'wk')
      v.acts(more)
      ctx.prompt(B.promptFind)
      chg[0].focus({ preventScroll: true })
    }, ms(n * gap + 400))
  }

  function check(k: number) {
    if (phase !== 'check' || busy) return
    const odd = k === 2
    chg[k].classList.add(odd ? 'is-found' : 'is-ok')
    if (odd) found = true
    v.say(B.changes[k].say, 'mai', odd ? 'no' : 'yes')
    ctx.chime(odd ? 'ok' : 'soft')
  }

  /** The other 36: clean if the price was caught and the instruction fixed, priced like the first four if not. */
  function rest() {
    if (busy || phase !== 'check') return
    busy = true
    v.acts()
    const left = gifts.cards.slice(4)
    if (!found) {
      left.forEach((c, k) => later(() => c.classList.add('is-new', 'is-price'), ms(k * 40)))
      later(() => {
        busy = false
        phase = 'idle'
        lever.classList.remove('is-locked')
        pair.hidden = true
        v.say(B.leak, 'mai', 'no')
        ctx.chime('low')
        ctx.prompt(B.promptAgain, 'wrong')
      }, ms(36 * 40 + 400))
      return
    }
    // only the first four are redone; the 36 follow the fixed instruction
    gifts.cards.slice(0, 4).forEach((c) => c.classList.remove('is-price'))
    left.forEach((c, k) => later(() => c.classList.add('is-new'), ms(300 + k * 40)))
    later(() => {
      busy = false
      phase = 'done'
      // the job is done: the lever leaves the sand to the summary
      lever.classList.add('is-done')
      v.say(B.rest, 'wk', 'yes')
      ctx.chime('ok')
      ctx.insight(asFact(B.insight), asDetail(B.detail))
    }, ms(300 + 36 * 40 + 400))
  }

  v.task(B.job, B.kicker)
  v.say(B.open, 'mai')
  ctx.prompt(B.prompt)
}
