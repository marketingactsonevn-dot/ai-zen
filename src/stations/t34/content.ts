import raw from '../../content/tram-34.json'
import type { Fact, StationContent } from '../../core/content'

export const C = raw as unknown as StationContent & typeof raw
export const F = (x: unknown) => x as Fact
