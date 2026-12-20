import chinese from './curriculum/chinese.js'
import math from './curriculum/math.js'
import english from './curriculum/english.js'
import chinese2 from './curriculum/grade2/chinese.js'
import math2 from './curriculum/grade2/math.js'
import english2 from './curriculum/grade2/english.js'
import { currentGrade } from './student.js'
import { relatedNumbers } from './curriculum/related.js'
import { quizQuestions } from './midterm-quiz.js'

// 学期表示适用时间，教材修订及印次的核验范围见各科 basis。
export const questionId = q => `${q.subject}-${q.no}`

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
function buildBook(book, grade, questions, scopes) {
  const modules = new Map()
  const units = book.units.map(unit => {
    const group = { id: unit.id, title: unit.title, lessons: unit.lessons, lesson: unit.lesson, questions: [] }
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
        const prefix = grade === 1 ? '' : 'g2-'
        const section = { id: `${prefix}${book.id}-m-${q.module}`, title: q.module, questions: [] }
        modules.set(q.module, section)
        scopes.set(section.id, section)
      }
      modules.get(q.module).questions.push(q)
    }
    return group
  })
  const items = units.flatMap(u => u.questions)
  if (grade === 2) {
    // 二年级没有旧题号。先找本单元同模块的题，再从同册该模块里补足。
    for (const q of items) {
      const extra = modules.get(q.module).questions.filter(other => other !== q)
        .sort((a, b) => Number(b.unitId === q.unitId) - Number(a.unitId === q.unitId)).slice(0, 3)
      q.relatedNos = extra.map(item => item.no)
      if (!extra.length) continue
      const id = q.pointId + '-extra'
      scopes.set(id, { id, title: q.topic + ' · 加练', questions: extra })
    }
  }
  return { ...book, units, modules: [...modules.values()], questions: items }
}

function buildBank(grade, curriculum) {
  const semester = { year: 2026, season: '秋季', grade, volume: '上册' }
  const questions = new Map((grade === 1 ? quizQuestions : []).map(q => [questionId(q), q]))
  const scopes = new Map()
  const books = curriculum.map(book => buildBook(book, grade, questions, scopes))
  const questionBank = [...questions.values()]
  const daily = grade === 1 ? [...quizQuestions, ...books[2].questions] : questionBank
  const exam = grade === 1 ? quizQuestions : [
    ...books[0].units.slice(0, 4), ...books[1].units.slice(0, 3)
  ].flatMap(unit => unit.questions)
  return { semester, curriculum, books, questionBank, questions, scopes, daily, exam }
}

const banks = {
  1: buildBank(1, [chinese, math, english]),
  2: buildBank(2, [chinese2, math2, english2])
}
// 沿用原有一年级数据导出，页面和作答逻辑每次按当前学生取对应年级。
export const { semester, curriculum, books, questionBank } = banks[1]
export const currentBank = () => banks[currentGrade()]
export const findQuestion = id => currentBank().questions.get(id)
export const practiceScope = id => currentBank().scopes.get(id)
