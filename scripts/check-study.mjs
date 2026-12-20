import assert from 'node:assert/strict'
import { buildQuizReport, gradeQuizAnswer, quizHint, quizQuestions } from '../src/domain/midterm-quiz.js'
import { readQuizWrongs, saveQuizWrong } from '../src/domain/quiz-wrongs.js'
import { clearStudy, dailyTotal, dayStart, learningSummary, questionId, readStudy, savedRound, saveAnswer, startRound } from '../src/domain/study.js'

const memory = new Map()
const storage = {
  setStorageSync: (key, value) => memory.set(key, value),
  getStorageSync: key => memory.get(key),
  removeStorageSync: key => memory.delete(key)
}
const study = () => readStudy(storage)
const wrongs = () => readQuizWrongs(storage)
const now = new Date(2026, 0, 3, 19).getTime()
const state = { attempts: [], wrongs: [], recordRows: [] }
const stats = () => learningSummary(study(), wrongs(), state, now)
const start = (mode, id) => startRound(mode, id, study(), wrongs())
const record = (q, input) => {
  const result = gradeQuizAnswer(q, input)
  return { subject: q.subject, no: q.no, topic: q.topic, result, score: result.score, full: q.score, handwriting: [[{ x: 2, y: 3 }]] }
}

assert.equal(stats().count, 0)
assert.equal(savedRound(study(), 'daily'), null)
for (const q of quizQuestions) assert.ok(quizHint(q.topic), q.topic)
assert.equal(dailyTotal, 20)
const expectedOrder = Array.from({ length: 20 }, (_, i) => ['语文', '数学', '英语'][i % 3])
for (let i = 0; i < 100; i++) {
  const set = start('daily')
  assert.deepEqual(set.map(q => q.subject), expectedOrder)
  assert.equal(new Set(set.map(questionId)).size, 20)
  assert.ok(set.every(q => q.score === 5))
  for (const [subject, count] of Object.entries({ 语文: 7, 数学: 7, 英语: 6 })) {
    const topics = set.filter(q => q.subject === subject).map(q => q.topic)
    assert.equal(topics.length, count)
    assert.equal(new Set(topics).size, count)
  }
}

const source = quizQuestions.find(q => q.topic === '加法')
const id = questionId(source)
assert.throws(() => start('retry', id), /找不到/)
saveQuizWrong(record(source, '错'), storage)
assert.deepEqual(start('retry', id), [source])
const similar = start('similar', id)
assert.equal(new Set(similar.map(questionId)).size, 3)
assert.ok(similar.every(q => q.subject === source.subject && q.no !== source.no && q.topic === source.topic))
const daily = start('daily')
assert.equal(daily[1].topic, '加法')
assert.notEqual(daily[1].no, source.no)
const perfect = buildQuizReport(daily.map(q => record(q, q.answer)))
assert.equal(perfect.totalScore, 100)
assert.equal(perfect.wrongCount, 0)
assert.deepEqual(perfect.subjects.map(s => [s.name, s.score, s.full]), [
  ['语文', 35, 35], ['数学', 35, 35], ['英语', 30, 30]
])
// 从旧版未完成的六题小练续答，原顺序和已批答案保持不变。
const oldOrder = daily.filter(q => q.subject !== '英语').slice(0, 6)
const oldRecords = oldOrder.slice(0, 3).map(q => record(q, q.answer))
const oldStudy = { rounds: { daily: { order: oldOrder.map(questionId), records: oldRecords, at: now } }, attempts: [] }
const upgraded = savedRound(oldStudy, 'daily')
assert.deepEqual(upgraded.order.slice(0, 6), oldOrder)
assert.deepEqual(upgraded.records, oldRecords)
assert.equal(upgraded.finished, false)
assert.deepEqual(upgraded.order, savedRound(oldStudy, 'daily').order)
assert.equal(new Set(upgraded.order.map(questionId)).size, 20)
for (const [subject, size] of Object.entries({ 语文: 7, 数学: 7, 英语: 6 })) {
  assert.equal(new Set(upgraded.order.filter(q => q.subject === subject).map(q => q.topic)).size, size)
}
const answers = []
daily.forEach((q, i) => {
  // 判断题的正确答案可能恰好是“错”，用不可能命中的输入固定一次失分。
  answers.push(record(q, i ? q.answer : '未作答'))
  saveAnswer('daily', daily, answers, { storage, at: now - 20 + i })
  const saved = savedRound(study(), 'daily')
  assert.deepEqual(saved.order.map(questionId), daily.map(questionId))
  assert.equal(saved.records.length, i + 1)
  assert.equal(saved.finished, i === 19)
  assert.equal(saved.records[0].handwriting, undefined)
})
const exam = start('midterm')
saveAnswer('midterm', exam, [record(exam[0], '未作答')], { storage, at: now })
assert.equal(savedRound(study(), 'midterm').records.length, 1)
assert.equal(savedRound(study(), 'daily').records.length, 20)
saveQuizWrong(record(source, source.answer), storage)
assert.equal(wrongs()[0].corrected, true)
assert.ok(wrongs()[0].handwriting.length)
const only = quizQuestions.find(q => q.grade === 'write')
saveQuizWrong(record(only, '错'), storage)
assert.throws(() => start('similar', questionId(only)), /暂时没有同类题/)

// 跨年、旧记录、窗口边界和两类错题。
state.attempts = [
  { correct: true }, { at: now + 1, correct: true },
  { at: new Date(2025, 11, 27, 23, 59).getTime(), correct: true },
  { at: new Date(2025, 11, 28).getTime(), correct: true }
]
state.wrongs = [{ corrected: true }, {}]
state.recordRows = [{ id: '1', text: '旧记录' }]
const report = stats()
assert.deepEqual(report.wrongs, { total: 4, corrected: 2, pending: 2 })
assert.equal(report.count, 22)
assert.equal(report.correct, 20)
assert.equal(report.today.count, 21)
assert.equal(report.today.correct, 19)
assert.equal(report.today.at, dayStart(now))
assert.equal(report.activeDays, 2)
assert.equal(report.topics.length, 1)
assert.equal(report.records.at(-1).text, '旧记录')
assert.match(report.records[0].text, /每日小练.*95 \/ 100/)
assert.equal(savedRound({ rounds: { daily: { records: [], order: ['bad'] } } }, 'daily'), null)
clearStudy(storage)
assert.equal(study().attempts.length, 0)
assert.equal(wrongs().length, 2)
console.log('通过：每日小练、易错点推荐、原题和同类题、分卷续答、跨年七天统计及旧记录兼容。')
