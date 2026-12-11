import { fill, s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, desk, tone } from '../../ui/part3/art'
import { asDetail, asFact, placeAt, spot, stage, timers, voice } from '../../ui/part3/kit'
import { hand, riceBowl } from './art'
import { CREW, T } from './content'

const B = T.bowl
/** the low desk with the letter and the brush; the three bowls in a row before it, one per worker */
const DESK: Pt = [600, 470], LETTER: Pt = [500, 438], BRUSH: Pt = [700, 438]
const BOWL_X = [460, 600, 740], BOWL_Y = 610
/** grains for reading a letter and for writing a reply as long: writing costs five times reading, the master twice the craftsman */
const READ = [0.2, 4, 8], WRITE = [1, 20, 40]

/** Paid in rice: pick a worker by its bowl, let it read the letter, then write a reply; the grains show what each part costs. */
export function bowlScene(ctx: SceneCtx) {
  const later = timers(ctx)
  const bowls = BOWL_X.map((x) => riceBowl(x, BOWL_Y, ctx.reduced))
  // all three workers sit at the desk in turn: only the one whose bowl is picked is drawn
  const crew = [0, 1, 2].map((i) => hand(i, i === 1 ? 'is-at-desk' : 'is-at-desk is-away'))
  // the customer's letter lies open on the desk's left end, a few lines of ink on it
  const letterArt = s('g', { class: 'p3-desk-letter' },
    s('path', { d: 'M468 468L476 452H534L540 468Z' }),
    tone(brushD([[482, 458], [528, 458]], 0.8, 0.1, 0.1, 0.5, 0) + brushD([[480, 463], [520, 463]], 0.8, 0.1, 0.1, 0.5, 0), 'k', 0.5))
  const st = stage(ctx, {
    cls: 'p3-bowl-scene', band: [360, 840], aria: B.aria,
    art: [backdrop({ fence: [[-400, 1600]] }), ...crew, desk(DESK[0], DESK[1], 300), letterArt, ...bowls.map((b) => b.g)],
  })
  crew.forEach((g) => placeAt(g, 600, 500, 1.1))
  const v = voice(st)

  const letter = spot(B.letter, '', 'p3-letter-spot')
  const brush = spot(B.brush, '', 'p3-brush-spot')
  st.put(letter, ...LETTER)
  st.put(brush, ...BRUSH)
  // each bowl's tag picks who works now: the worker's name is pressed in, the bowl under it fills
  const tags = CREW.map((c, i) => {
    const b = spot(c.name, '', 'p3-bowltag', fill(B.bowl, { name: c.name }))
    b.setAttribute('aria-pressed', String(i === 1))
    b.addEventListener('click', () => pick(i))
    st.put(b, BOWL_X[i], BOWL_Y + 30)
    return b
  })

  let who = 1, busy = false, done = false
  const read = [false, false, false], wrote = [false, false, false]
  function pick(i: number) {
    if (busy || i === who) return
    who = i
    tags.forEach((t, k) => t.setAttribute('aria-pressed', String(k === i)))
    crew.forEach((g, k) => g.classList.toggle('is-away', k !== i))
    v.kicker(fill(B.who, { name: CREW[i].name }))
    ctx.chime('tap')
    ctx.prompt(B.prompt)
  }
  function work(out: boolean) {
    if (busy) return
    const i = who
    if (out && !read[i]) {
      ctx.chime('low')
      return void v.say(B.needRead, 'wk', 'no')
    }
    if ((out ? wrote : read)[i]) {
      if (read[i] && wrote[i]) return void v.say(B.full, 'mai')
      return void v.say(out ? B.writes[i] : B.reads[i], 'wk')
    }
    busy = true
    crew[i].classList.add(out ? 'is-writing' : 'is-reading')
    bowls[i].pour(out ? WRITE[i] : READ[i], out)
    ;(out ? wrote : read)[i] = true
    v.say(out ? B.writes[i] : B.reads[i], 'wk')
    ctx.chime(out ? 'soft' : 'tap')
    later(() => {
      busy = false
      crew[i].classList.remove('is-writing', 'is-reading')
      const both = read.filter((r, k) => r && wrote[k]).length
      if (both >= 2 && !done) {
        done = true
        v.say(B.done, 'mai', 'yes')
        return void ctx.insight(asFact(B.insight), asDetail(B.detail))
      }
      if (read[i] && wrote[i]) ctx.prompt(B.promptSwap, 'ok')
    }, ctx.reduced ? 120 : 1300)
  }
  letter.addEventListener('click', () => work(false))
  brush.addEventListener('click', () => work(true))

  v.task(B.letterText, fill(B.who, { name: CREW[who].name }))
  ctx.prompt(B.prompt)
}
