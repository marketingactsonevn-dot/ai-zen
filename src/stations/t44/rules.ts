import { s } from '../../core/dom'
import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, brushD, mai, shop, tone } from '../../ui/part3/art'
import { moveTo } from '../../ui/part3/kit'
import { sheetScene, type SheetCopy } from '../../ui/part3/sheet'
import { flame, hearth } from './art'
import { T } from './content'

const R = T.rules
const MAI: Pt = [396, 600]
const sealAt = (i: number): Pt => [480 + i * 140, 662]
/** the fire each hook holds: today's big one, the everyday medium, a special dish's own small one */
const HUNG = [3, 1, 0]

/** Take home: by the stove and a post with three hooks (today, every day, a special dish), Mai writes the shop's sheet of fires. */
export function rulesScene(ctx: SceneCtx) {
  const mi = mai('is-writing')
  const fire = flame(710, 537)
  fire.set(1)
  // a post with three pegs; on each a wooden tag with the fire it keeps
  const pegs = s('g', { class: 'p3-pegs' },
    tone(brushD([[858, 522], [860, 300]], 9, 0.03, 0.05, 0.7, 0.08), 'k', 0.8),
    ...HUNG.map((n, i) => {
      const f = flame(0, 0)
      f.set(n)
      return s('g', { transform: `translate(859 ${330 + i * 62})` },
        tone(brushD([[-2, -4], [14, -4]], 2.4, 0.05, 0.1, 0.5, 0) + brushD([[12, -4], [12, 4]], 0.8, 0.1, 0.1, 0.5, 0), 'k', 0.8),
        s('rect', { class: 'p3-prop-paper', x: 0, y: 4, width: 24, height: 36, rx: 2 }),
        s('g', { transform: 'translate(12 34) scale(.62)' }, f.g))
    }))
  moveTo(mi, ...MAI, 1.25)
  sheetScene(ctx, R as SheetCopy, {
    cls: 'p3-rules-scene', band: [330, 900], art: [backdrop({ fence: [[-400, 300], [1100, 1600]] }), shop(-260, 420), hearth(640, 780, 492, 50, [710]), fire.g, pegs, mi],
    speaker: [MAI[0] + 10, MAI[1] - 118], sealAt,
    codeTitle: (i) => R.files[i],
  })
}
