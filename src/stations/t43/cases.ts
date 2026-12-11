import { s } from '../../core/dom'
import type { SceneCtx } from '../types'
import { brushD, tone } from '../../ui/part3/art'
import { casesScene as cases } from '../../ui/part3/cases'
import { T } from './content'

const C = T.cases

/** What lies on the counter each morning: the basket of messages, a cooling cup and the one page to fix, the customer ledger. */
function props(day: number) {
  if (day === 0) return s('g', { class: 'p3-prop' },
    ...[[438, 478, -8], [452, 472, 4], [466, 476, 10], [480, 480, -5]].map(([x, y, r]) => s('rect', { class: 'p3-prop-paper', x, y, width: 18, height: 22, rx: 1, transform: `rotate(${r} ${x + 9} ${y + 11})` })),
    tone('M428 494L436 516H500L508 494Z', 'k', 0.4),
    tone(brushD([[426, 494], [510, 494]], 2.4, 0.05, 0.05, 0.5, 0) + brushD([[432, 505], [504, 505]], 0.8, 0.1, 0.1, 0.5, 0), 'k', 0.8))
  if (day === 1) return s('g', { class: 'p3-prop' },
    s('rect', { class: 'p3-prop-paper', x: 470, y: 482, width: 34, height: 30, rx: 1.5 }),
    s('path', { class: 'p3-prop-mark', d: 'M474 496h26' }),
    tone('M432 496h24l-3 18h-18Z', 'k', 0.55),
    tone(brushD([[440, 490], [437, 480], [442, 470]], 1, 0.2, 0.3, 0.3, 0) + brushD([[449, 490], [452, 478], [448, 468]], 1, 0.2, 0.3, 0.3, 0), 'k2', 0.5))
  return s('g', { class: 'p3-prop' },
    s('rect', { class: 'p3-prop-paper', x: 428, y: 480, width: 80, height: 34, rx: 1.5 }),
    s('rect', { class: 'p3-prop-cols', x: 468, y: 482, width: 26, height: 30 }),
    s('path', { class: 'p3-prop-rule', d: 'M468 480V514M481 480V514M494 480V514M428 491H508M428 502H508' }))
}

/** Three mornings at Mai's shop: the daily heap of messages, a customer at the counter, a ledger with private details. */
export const casesScene = (ctx: SceneCtx) => cases(ctx, C, props)
