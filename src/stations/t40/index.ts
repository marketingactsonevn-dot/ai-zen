import raw from '../../content/tram-40.json'
import type { StationContent } from '../../core/content'
import type { StationModule } from '../types'
import { casesScene } from './cases'
import { doorsScene } from './doors'
import { labelsScene } from './labels'
import { plotScene } from './plot'
import { shedsScene } from './sheds'
import { threadScene } from './thread'

const S = raw.scenes

/** III·01 A place for the worker: which door to open, clear labels, sheds for each kind of thing, a stone before a big job. */
const station: StationModule = {
  content: raw as unknown as StationContent,
  scenes: [
    { label: S.doors.label, mount: doorsScene },
    { label: S.labels.label, mount: labelsScene },
    { label: S.sheds.label, mount: shedsScene },
    { label: S.thread.label, mount: threadScene },
    { label: S.cases.label, mount: casesScene },
    { label: S.plot.label, mount: plotScene },
  ],
}
export default station
