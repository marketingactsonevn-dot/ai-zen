import { s } from '../../core/dom'
import type { SceneCtx } from '../types'
import { brushD, tone } from '../../ui/part3/art'
import { casesScene as cases } from '../../ui/part3/cases'
import { T } from './content'

const C = T.cases
const ln = (x: number, y: number, w: number) => brushD([[x, y], [x + w, y]], 0.8, 0.1, 0.1, 0.5, 0)

/** What lies on the counter with each request: three sample pages, description no. 7 with its one word marked, three sales sheets. */
function props(day: number) {
  if (day === 0) return s('g', { class: 'p3-prop' },
    ...[[430, 478, -6], [452, 480, 0], [474, 478, 6]].map(([x, y, r]) => s('g', { transform: `rotate(${r} ${x + 14} ${y + 18})` },
      s('rect', { class: 'p3-prop-paper', x, y, width: 28, height: 36, rx: 1 }),
      s('rect', { class: 'p3-prop-photo', x: x + 4, y: y + 4, width: 20, height: 12 }),
      tone(ln(x + 4, y + 22, 18) + ln(x + 4, y + 28, 14), 'k', 0.5))))
  if (day === 1) return s('g', { class: 'p3-prop' },
    s('rect', { class: 'p3-prop-paper', x: 432, y: 478, width: 70, height: 38, rx: 1.5 }),
    tone(ln(440, 488, 52) + ln(440, 497, 22) + ln(474, 497, 18) + ln(440, 506, 46), 'k', 0.5),
    s('path', { class: 'p3-prop-mark', d: 'M463 500H473' }))
  return s('g', { class: 'p3-prop' },
    ...[0, 1, 2].map((k) => s('g', null,
      s('rect', { class: 'p3-prop-paper', x: 428 + k * 28, y: 482 - k * 3, width: 24, height: 32, rx: 1 }),
      s('path', { class: 'p3-prop-rule', d: `M${428 + k * 28} ${492 - k * 3}h24M${428 + k * 28} ${502 - k * 3}h24M${440 + k * 28} ${482 - k * 3}v32` }))))
}

/** Three requests in a day, each handed over its own way: a big vague one, a one-word fix, a report that must not leave the garden. */
export const casesScene = (ctx: SceneCtx) => cases(ctx, C, props)
