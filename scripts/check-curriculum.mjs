import assert from 'node:assert/strict'
import { books, curriculum, findQuestion, practiceScope, questionBank, questionId, semester } from '../src/domain/question-bank.js'
import { relatedNumbers } from '../src/domain/curriculum/related.js'
import { buildQuizReport, gradeQuizAnswer, quizQuestions } from '../src/domain/midterm-quiz.js'
import { clearQuizWrongs, isSimilarQuizQuestion, readQuizWrongs, saveQuizWrong } from '../src/domain/quiz-wrongs.js'
import { clearStudy, learningSummary, readStudy, saveAnswer, savedRound, startRound } from '../src/domain/study.js'

const memory = new Map()
const storage = {
  getStorageSync: key => memory.get(key),
  setStorageSync: (key, value) => memory.set(key, value),
  removeStorageSync: key => memory.delete(key)
}
const study = () => readStudy(storage)
const wrongs = () => readQuizWrongs(storage)
const start = (id, mode = 'curriculum') => startRound(mode, id, study(), wrongs())
const at = new Date(2026, 8, 15, 11).getTime()
function record(q, input) {
  const result = gradeQuizAnswer(q, input)
  return {
    subject: q.subject, topic: q.topic, no: q.no, input,
    ...(q.pointId ? { pointId: q.pointId } : {}),
    full: q.score, score: result.score, result
  }
}
function submit(scopeId, order, answers, input) {
  const row = record(order[answers.length], input)
  answers.push(row)
  saveAnswer('curriculum', order, answers, { scopeId, storage, at })
  saveQuizWrong(row, storage)
}

assert.deepEqual(semester, { year: 2026, season: '秋季', grade: 1, volume: '上册' })
assert.deepEqual(books.map(b => [b.subject, b.edition, b.units.length, b.modules.length, b.questions.length]), [
  ['语文', '统编版', 9, 6, 54], ['数学', '人教版', 7, 6, 47], ['英语', '人教PEP版（一年级起点）', 6, 5, 36]
])
const expected = [
  ['我上学了', '识字', '汉语拼音', '汉语拼音', '汉语拼音', '四季之美', '识字', '儿童生活', '观察与想象'],
  ['数学游戏', '5以内数', '6～10', '立体图形', '11～20', '进位加法', '复习与关联'],
  ['Hello!', 'My first class', 'Look, listen and learn', 'Ready for school', 'People around me', 'A robot show']
]
const points = books.flatMap(b => b.questions)
const unique = list => assert.equal(new Set(list).size, list.length)
unique(points.map(q => q.pointId))
unique(points.map(q => q.stem))
unique(questionBank.map(questionId))
assert.equal(questionBank.length, quizQuestions.length + points.length)
for (const [index, b] of books.entries()) {
  assert.ok(b.basis && b.sources.length && b.sources.every(s => s.title && s.url.startsWith('https://')))
  assert.deepEqual(b.modules.flatMap(m => m.questions.map(questionId)).sort(), b.questions.map(questionId).sort())
  unique(b.questions.flatMap(q => q.relatedNos))
  for (const [i, u] of b.units.entries()) {
    assert.ok(u.title.includes(expected[index][i]), u.title)
    assert.ok(u.lessons.length && u.questions.length)
    assert.deepEqual(start(u.id), u.questions)
    for (const [j, q] of u.questions.entries()) {
      const point = curriculum[index].units[i].points[j]
      assert.ok(q.pointId.startsWith(u.id + '-'))
      assert.equal(q.unit, u.title)
      assert.equal(q.subject, b.subject)
      assert.equal(findQuestion(questionId(q)), q)
      assert.deepEqual(start(q.pointId), [q])
      for (const key of ['topic', 'goal', 'module', 'stem', 'hint', 'explain']) assert.ok(q[key]?.trim(), q.no + key)
      assert.equal(q.options.length, 3)
      unique(q.options.map(o => o.text.trim()))
      for (const [k, option] of q.options.entries()) {
        assert.ok(option.text.trim())
        const score = point.answer === k ? 5 : 0
        assert.equal(gradeQuizAnswer(q, option.key).score, score, q.no)
        assert.equal(gradeQuizAnswer(q, option.text).score, score, q.no)
      }
      assert.equal(gradeQuizAnswer(q, q.answer).correct, true)
      if (!q.relatedNos.length) continue
      const extra = start(q.pointId + '-extra')
      assert.deepEqual(extra.map(item => item.no), q.relatedNos)
      for (const item of extra) {
        assert.ok(quizQuestions.includes(item))
        assert.ok(isSimilarQuizQuestion(q, item))
        assert.equal(item.subject, q.subject)
        assert.ok(!['整时', '半时', '图形分解', '单双数'].includes(item.topic))
      }
    }
  }
  for (const m of b.modules) {
    assert.deepEqual(start(m.id), m.questions)
    assert.ok(m.questions.every(q => q.module === m.title && q.subject === b.subject))
  }
}
for (const key of Object.keys(relatedNumbers)) assert.ok(practiceScope(key + '-extra'), key)
assert.throws(() => start('missing'), /找不到/)
const daily = start('', 'daily')
assert.equal(daily.length, 20)
const english = daily.filter(item => item.subject === '英语')
assert.equal(english.length, 6)
unique(english.map(item => item.pointId))
assert.ok(english.every(item => books[2].questions.includes(item)))
assert.equal(start('', 'midterm').length, 40)

// 同一个考点可以出现在三种练习中。分组续答互不覆盖，订正只更新一次最新状态。
const unit = books[2].units[0]
const section = books[2].modules[0]
const order = start(unit.id)
const q = order[0]
const rows = []
submit(unit.id, order, rows, '错')
assert.equal(study().pointResults[q.pointId], false)
assert.equal(wrongs()[0].id, questionId(q))
assert.deepEqual(start(questionId(q), 'retry'), [q])
assert.throws(() => start(questionId(q), 'similar'), /暂时没有同类题/)
assert.equal(savedRound(study(), 'curriculum', section.id), null)
submit(section.id, start(section.id), [], q.answer)
assert.equal(savedRound(study(), 'curriculum', section.id).records.length, 1)
assert.equal(study().pointResults[q.pointId], true)
assert.equal(wrongs()[0].corrected, true)
const resumed = savedRound(study(), 'curriculum', unit.id)
assert.equal(resumed.records[0].score, 0)
for (const next of resumed.order.slice(1)) submit(unit.id, resumed.order, resumed.records, next.answer)
assert.equal(savedRound(study(), 'curriculum', unit.id), null)
assert.equal(savedRound(study(), 'curriculum', section.id).records.length, 1)
assert.equal(Object.keys(study().pointResults).length, order.length)
const report = buildQuizReport(resumed.records)
assert.equal(report.wrongCount, 1)
assert.equal(report.totalScore, 25)
assert.deepEqual(report.subjects.map(s => [s.name, s.full, s.weak]), [['英语', 30, [q.topic]]])
const summary = learningSummary(study(), wrongs(), { attempts: [], wrongs: [], recordRows: [] }, at)
assert.equal(summary.count, 7)
assert.equal(summary.correct, 6)
assert.match(summary.records[0].text, /英语.*Hello!.*25 \/ 30/)
const linked = points.find(p => p.subject === '数学' && p.relatedNos.length > 2)
submit(linked.pointId, [linked], [], '错')
const similar = start(questionId(linked), 'similar')
assert.equal(similar.length, 3)
assert.ok(similar.every(item => linked.relatedNos.includes(item.no) && item.subject === '数学'))
const previous = study().pointResults
const extraId = linked.pointId + '-extra'
submit(extraId, start(extraId), [], '错')
assert.deepEqual(study().pointResults, previous)
assert.equal(savedRound(study(), 'curriculum', extraId).records.length, 1)
clearStudy(storage)
assert.equal(study().pointResults, undefined)
clearQuizWrongs(storage)

// 每日小练在第一道英语题失分后离开。重新加载，核对续答、错题和各科得分。
const firstEnglish = english[0]
assert.equal(daily[2], firstEnglish)
const dailyRows = []
for (const item of daily.slice(0, 3)) {
  const input = item === firstEnglish ? item.options.find(o => o.key !== item.answer).key : item.answer
  const row = record(item, input)
  dailyRows.push(row)
  saveAnswer('daily', daily, dailyRows, { storage, at })
  saveQuizWrong(row, storage)
}
const ongoing = savedRound(study(), 'daily')
assert.equal(ongoing.finished, false)
assert.deepEqual(ongoing.order, daily)
assert.deepEqual(ongoing.records, dailyRows)
assert.equal(study().pointResults[firstEnglish.pointId], false)
assert.equal(wrongs()[0].id, questionId(firstEnglish))
assert.deepEqual(start(questionId(firstEnglish), 'retry'), [firstEnglish])
const nextDaily = start('', 'daily')
assert.equal(nextDaily[2].module, firstEnglish.module)
assert.notEqual(nextDaily[2].pointId, firstEnglish.pointId)
for (const item of ongoing.order.slice(ongoing.records.length)) {
  ongoing.records.push(record(item, item.answer))
  saveAnswer('daily', ongoing.order, ongoing.records, { storage, at })
}
const completed = savedRound(study(), 'daily')
assert.equal(completed.finished, true)
assert.equal(completed.records.length, 20)
for (const item of english) assert.equal(study().pointResults[item.pointId], item !== firstEnglish)
const dailyReport = buildQuizReport(completed.records)
assert.equal(dailyReport.wrongCount, 1)
assert.equal(dailyReport.totalScore, 95)
assert.deepEqual(dailyReport.subjects.map(s => [s.name, s.score, s.full, s.weak]), [
  ['语文', 35, 35, []], ['数学', 35, 35, []], ['英语', 25, 30, [firstEnglish.topic]]
])
const dailyStats = () => learningSummary(study(), wrongs(), { attempts: [], wrongs: [], recordRows: [] }, at)
const dailySummary = dailyStats()
assert.equal(dailySummary.count, 20)
assert.equal(dailySummary.correct, 19)
assert.deepEqual(dailySummary.wrongs, { total: 1, pending: 1, corrected: 0 })
assert.deepEqual(dailySummary.topics, [{ subject: '英语', topic: firstEnglish.topic, count: 1, id: questionId(firstEnglish) }])
assert.match(dailySummary.records[0].text, /每日小练.*95 \/ 100/)
const corrected = record(firstEnglish, firstEnglish.answer)
saveAnswer('retry', [firstEnglish], [corrected], { storage, at })
saveQuizWrong(corrected, storage)
assert.equal(study().pointResults[firstEnglish.pointId], true)
assert.deepEqual(dailyStats().wrongs, { total: 1, pending: 0, corrected: 1 })
assert.equal(buildQuizReport(savedRound(study(), 'daily').records).totalScore, 95)
console.log(`通过：三科 ${points.length} 个考点、${points.length * 3} 个选项判分、${points.flatMap(q => q.relatedNos).length} 道关联题、分组续答、20 题每日小练、英语报告与错题订正。`)
