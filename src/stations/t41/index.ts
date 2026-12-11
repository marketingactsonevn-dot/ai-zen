import raw from '../../content/tram-41.json'
import type { StationContent } from '../../core/content'
import type { StationModule } from '../types'
import { casesScene } from './cases'
import { morningsScene } from './mornings'
import { bookScene } from './sheet'
import { sortScene } from './sort'
import { thickScene } from './thick'
import { threeScene } from './three'

const S = raw.scenes

/** III·02 The notebook of instructions: said aloud vs written down, notebook or shelf, a notebook too thick, three notebooks. */
const station: StationModule = {
  content: raw as unknown as StationContent,
  scenes: [
    { label: S.mornings.label, mount: morningsScene },
    { label: S.sort.label, mount: sortScene },
    { label: S.thick.label, mount: thickScene },
    { label: S.three.label, mount: threeScene },
    { label: S.cases.label, mount: casesScene },
    { label: S.sheet.label, mount: bookScene },
  ],
}
export default station
