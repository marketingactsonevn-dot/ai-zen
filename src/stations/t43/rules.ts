import { s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, mai, shop, tone } from '../../ui/part3/art'
import { moveTo } from '../../ui/part3/kit'
import { sheetScene, type SheetCopy } from '../../ui/part3/sheet'
import { hat, riceJar } from './art'
import { T } from './content'

const R = T.rules
const MAI: Pt = [396, 600]
const sealAt = (i: number): Pt => [480 + i * 140, 662]

/** Take home: by the rice jar and the three hats on their pegs, Mai writes the shop's sheet of who does what. */
export function rulesScene(ctx: SceneCtx) {
  const mi = mai('is-writing')
  const jar = riceJar(828, 520)
  jar.level(0.62)
  // a post with three pegs, a hat on each: the shop's three workers, off duty
  const pegs = s('g', { class: 'p3-pegs' },
    tone(brushD([[1000, 522], [1002, 300]], 9, 0.03, 0.05, 0.7, 0.08), 'k', 0.8),
    ...[0, 1, 2].map((i) => s('g', { transform: `translate(1001 ${330 + i * 62}) rotate(-8)` }, tone(brushD([[-2, -4], [14, -4]], 2.4, 0.05, 0.1, 0.5, 0), 'k', 0.8), s('g', { transform: 'translate(10 6) scale(.62)' }, hat(i)))))
  moveTo(mi, ...MAI, 1.25)
  sheetScene(ctx, R as SheetCopy, {
    cls: 'p3-rules-scene', band: [330, 900], art: [backdrop({ fence: [[-400, 300], [1100, 1600]] }), shop(-260, 420), jar.g, pegs, mi],
    speaker: [MAI[0] + 10, MAI[1] - 118], sealAt, mark: 3,
    codeTitle: (i) => R.files[i],
  })
}
