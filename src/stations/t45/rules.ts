import type { Pt } from '../../ui/part2/ink'
import type { SceneCtx } from '../types'
import { backdrop, mai, shop, worker } from '../../ui/part3/art'
import { placeAt } from '../../ui/part3/kit'
import { sheetScene, type SheetCopy } from '../../ui/part3/sheet'
import { pathStone, SUN } from './art'
import { T } from './content'

const R = T.rules
const MAI: Pt = [396, 600]
/** on a phone the seals spread over the whole sand: Mai steps back to the porch line, the worker onto the last stone, both above the seals */
const TALL = { mai: [372, 488] as Pt, wk: [862, 496] as Pt }
const sealAt = (i: number): Pt => [480 + i * 140, 662]
/** the six stones from the shop's porch out to the worker, who waits at the head of the path */
const STONES: Pt[] = [[478, 500], [556, 516], [636, 500], [716, 516], [796, 500], [874, 516]]
const WK: Pt = [940, 506]

/** Take home: Mai writes the six-line instruction for one kind of job; the path's six stones light up and the worker waits at its head. */
export function rulesScene(ctx: SceneCtx) {
  const mi = mai('is-writing')
  const wk = worker()
  const stones = STONES.map(([x, y], i) => pathStone(x, y, 31 + i * 3, i))
  const st = sheetScene(ctx, R as SheetCopy, {
    cls: 'p3-rules-scene', band: [330, 900], art: [backdrop({ sun: SUN, fence: [[-400, 300], [1000, 1600]] }), shop(-260, 420), ...stones, wk, mi],
    speaker: [MAI[0] + 10, MAI[1] - 118], sealAt, mark: 2,
    codeTitle: (i) => R.files[i],
    onChoose: () => {
      stones.forEach((g) => g.classList.add('is-lit'))
      wk.classList.add('is-carry')
    },
  })
  st.onFit((tall) => {
    placeAt(mi, ...(tall ? TALL.mai : MAI), tall ? 1.05 : 1.25)
    placeAt(wk, ...(tall ? TALL.wk : WK), tall ? 0.95 : 1.05)
  })
}
