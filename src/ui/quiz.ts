import { h, nextId } from '../core/dom'
import { L, partOfStation, type Quiz } from '../core/content'
import { progress } from '../core/progress'
import { icon } from './icons'
import { seedOf, shuffledIdx } from './part2/ink'
import type { SceneDef } from '../stations/types'
import { mountLessonPage } from './lesson-page'

import copy from '../content/lesson-pages.json'

export function quizScene(id: number, q: Quiz & { wrongExplain?: string[] }, openSummary: () => void): SceneDef {
  return {
    label: L.quizEyebrow,
    mount(ctx) {
      const part = partOfStation(id)
      const darkGarden = part === 2
      const order = darkGarden ? shuffledIdx(q.options.length, seedOf(q.q)) : q.options.map((_, i) => i)
      const qid = nextId('question')
      const feedbackId = nextId('answer-note')
      const groupName = darkGarden ? 'p2q' : 'quiz'
      let locked = progress.isPassed(id)
      let selected = locked ? q.answer : null
      let reviewing = locked

      const title = h('h2', { id: qid, class: 'lesson-question' }, q.q)
      const marker = h('p', { class: 'lesson-kicker' }, L.quizEyebrow)
      const head = h('div', { class: 'lesson-quiz-head' }, marker, title)
      const feedback = h('p', { class: 'lesson-feedback', id: feedbackId })
      const state = h('span', { class: 'visually-hidden', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' })
      const labels = order.map((_, index) => h('span', { class: 'lesson-choice-key', 'aria-hidden': 'true' }, String.fromCharCode(65 + index)))
      const buttons = order.map((option, index) => h('button', {
        type: 'button', class: 'lesson-choice ' + (darkGarden ? 'p2q-stone' : 'qstone'),
        onClick: () => choose(option),
      }, labels[index],
      h('span', { class: darkGarden ? 'p2q-text' : 'qstone-text' }, q.options[option])))
      const rows = buttons.map(b => h('div', { class: 'lesson-choice-row' }, b))
      const note = h('p', { class: 'lesson-solved-note ' + groupName + '-note' })
      const retry = h('button', { type: 'button', class: 'lesson-retry', onClick: reset }, copy.retry)
      const next = h('button', { type: 'button', class: 'lesson-primary', onClick: openSummary },
        copy.showRecap, icon('arrowR', 'icon sm'))
      const actions = h('div', { class: 'lesson-quiz-actions' }, next, retry, note)
      const sheet = h('div', { class: 'lesson-page lesson-quiz-sheet' }, head,
        h('div', { class: 'lesson-options', role: 'group', 'aria-labelledby': qid }, ...rows), actions, state)
      mountLessonPage(ctx, sheet, 'quiz')
      render()
      if (locked) ctx.complete()

      function render() {
        feedback.remove()
        for (const [i, option] of order.entries()) {
          const chosen = selected === option
          const right = chosen && locked
          const wrong = chosen && !locked
          buttons[i].disabled = locked && !chosen
          buttons[i].setAttribute('aria-disabled', String(locked))
          buttons[i].classList.toggle('right', right)
          buttons[i].classList.toggle('wrong', wrong)
          buttons[i].removeAttribute('aria-describedby')
          rows[i].classList.toggle('is-right', right)
          rows[i].classList.toggle('is-wrong', wrong)
          buttons[i].setAttribute('aria-pressed', String(chosen))
          if (!chosen) continue
          const label = locked ? L.quizRight : copy.tryAnother
          const explanation = locked ? q.explain : q.wrongExplain?.[option]
          const prefix = h('strong', null,
            h('span', { class: 'lesson-feedback-ref', 'aria-hidden': 'true' }, labels[i].textContent, ' · '),
            label)
          feedback.replaceChildren(prefix)
          if (explanation) feedback.append(' ', h('span', null, explanation))
          rows[i].append(feedback)
          buttons[i].setAttribute('aria-describedby', feedbackId)
        }
        retry.hidden = !locked
        next.hidden = !locked
        note.hidden = !reviewing
        note.textContent = reviewing ? L.quizPassed : ''
        actions.hidden = !locked
      }

      function choose(option: number) {
        if (locked) return
        selected = option
        locked = option === q.answer
        if (locked) {
          progress.pass(id)
          ctx.complete()
        }
        ctx.chime(locked ? 'ok' : 'low')
        render()
        state.textContent = feedback.textContent
        // Keep the start of a long explanation visible without moving the reader to another scene.
        feedback.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }

      function reset() {
        locked = false
        reviewing = false
        selected = null
        render()
        buttons[0].focus()
        state.textContent = copy.restarted
      }
    },
  }
}
