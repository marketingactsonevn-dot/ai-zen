import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, gatePosts, mai, notebook } from '../../ui/part3/art'
import { moveTo } from '../../ui/part3/kit'
import { sheetScene, type SheetCopy } from '../../ui/part3/sheet'
import { T } from './content'

const R = T.sheet
const MAI: Pt = [380, 600]
const sealAt = (i: number): Pt => [480 + i * 140, 662]

/** Take home: one page of the notebook for your kind of work, answering five questions; the real file is folded underneath. */
export function bookScene(ctx: SceneCtx) {
  const mi = mai('is-writing')
  moveTo(mi, ...MAI, 1.25)
  sheetScene(ctx, R as SheetCopy, {
    cls: 'p3-book-scene', band: [330, 870],
    art: [backdrop({ fence: [[-400, 870], [1010, 1600]], maple: true }), gatePosts(880, 1000), notebook(1004, 354, 40, true), mi],
    speaker: [MAI[0] + 10, MAI[1] - 118], sealAt, mark: 2,
    codeTitle: (i) => `CLAUDE.md · ${R.levels[i].name}`,
  })
}
