import chinese from './curriculum/chinese.js'
import math from './curriculum/math.js'
import english from './curriculum/english.js'
import { relatedNumbers } from './curriculum/related.js'
import { quizQuestions } from './midterm-quiz.js'

// 学期表示适用时间，教材修订及印次的核验范围见各科 basis。
export const semester = { year: 2026, season: '秋季', grade: 1, volume: '上册' }
export const curriculum = [chinese, math, english]
export const questionId = q => `${q.subject}-${q.no}`
const questions = new Map(quizQuestions.map(q => [questionId(q), q]))
const scopes = new Map()

function makeQuestion(book, unit, point) {
  const options = point.choices.map((text, i) => ({ key: 'ABC'[i], text }))
  return {
    no: point.id, pointId: point.id, subject: book.subject, edition: book.edition,
    unitId: unit.id, unit: unit.title, module: point.module, topic: point.name, goal: point.goal,
    type: '选择题', grade: 'choice', score: 5, stem: point.stem, options,
    answer: options[point.answer].key, hint: point.hint, explain: point.explain,
    praise: '答对了！试着说说你的理由吧。', relatedNos: relatedNumbers[point.id] || []
  }
}

// 单元和模块各考查每个考点一次。原题库中相符的题另作加练，保持原有错题身份。
export const books = curriculum.map(book => {
  const modules = new Map()
  const units = book.units.map(unit => {
    const group = { id: unit.id, title: unit.title, lessons: unit.lessons, questions: [] }
    scopes.set(group.id, group)
    for (const point of unit.points) {
      const q = makeQuestion(book, unit, point)
      questions.set(questionId(q), q)
      group.questions.push(q)
      scopes.set(point.id, { id: point.id, title: point.name, questions: [q] })
      if (q.relatedNos.length) {
        const id = point.id + '-extra'
        const extra = q.relatedNos.map(no => questions.get(questionId({ subject: book.subject, no })))
        scopes.set(id, { id, title: point.name + ' · 加练', questions: extra })
      }
      if (!modules.has(q.module)) {
        const section = { id: `${book.id}-m-${q.module}`, title: q.module, questions: [] }
        modules.set(q.module, section)
        scopes.set(section.id, section)
      }
      modules.get(q.module).questions.push(q)
    }
    return group
  })
  return { ...book, units, modules: [...modules.values()], questions: units.flatMap(u => u.questions) }
})

export const questionBank = [...questions.values()]
export const findQuestion = id => questions.get(id)
export const practiceScope = id => scopes.get(id)
