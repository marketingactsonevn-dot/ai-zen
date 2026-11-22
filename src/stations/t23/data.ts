import raw from '../../content/tram-23.json'
import type { Fact, StationContent } from '../../core/content'
import type { Perspectives } from '../../ui/part2/types'

export interface T23 extends StationContent {
  scenes: {
    bridge: {
      interactionHint: string
      label: string; art: string; prompt: string; prompt2: string; levels: string[]; fish: string; slider: string; stone: string; sliderAria: string; valueText: string; question: string
      answers: string[]; before: string; after: string; answersNote: Fact; real: Fact; insight: Fact; detail: Fact
    }
    lotus: {
      actionLabel: string; label: string; art: string; prompt: string; prompt2: string; progress: string; shakeAria: string; neuron: string; decode: string; meanings: string[]; meaningsNote: Fact; count: Fact; insight: Fact; detail: Fact }
    stream: {
      label: string; art: string; prompt: string; flowing: string; stages: string[]; question: string
      nodes: { id: string; label: string; tier: number; aria: string }[]; edges: [string, string][]
      pourAria: string; lift: string; liftAria: string; drop: string; dropWrong: string; decode: string
      shortcut: string; swapAria: string; swapTo: string; swapResult: string; insight: Fact; detail: Fact; limit: Fact
    }
    circle: { label: string; art: string; prompt: string; question: string; decode: string; left1: string; leftN: string; perspectives: Perspectives; insight: Fact }
  }
}
export const C = raw as unknown as T23
