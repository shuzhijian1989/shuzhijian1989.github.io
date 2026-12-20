import assert from 'node:assert/strict'
import { buildQuizReport, gradeQuizAnswer, quizHint, quizQuestions } from '../src/domain/midterm-quiz.js'
import { readQuizWrongs, saveQuizWrong } from '../src/domain/quiz-wrongs.js'
import { questionBank } from '../src/domain/question-bank.js'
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
assert.equal(dailyTotal, 10)
const expectedOrder = Array.from({ length: 10 }, (_, i) => ['语文', '数学', '英语'][i % 3])
function checkDaily(order) {
  assert.equal(order.length, 10)
  assert.equal(new Set(order.map(questionId)).size, 10)
  assert.ok(order.every(q => q.score === 5))
  for (const [subject, count] of Object.entries({ 语文: 4, 数学: 3, 英语: 3 })) {
    const topics = order.filter(q => q.subject === subject).map(q => q.topic)
    assert.equal(topics.length, count)
    assert.equal(new Set(topics).size, count)
  }
}
for (let i = 0; i < 100; i++) {
  const set = start('daily')
  assert.deepEqual(set.map(q => q.subject), expectedOrder)
  checkDaily(set)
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
assert.equal(perfect.totalScore, 50)
assert.equal(perfect.wrongCount, 0)
assert.deepEqual(perfect.subjects.map(s => [s.name, s.score, s.full]), [
  ['语文', 20, 20], ['数学', 15, 15], ['英语', 15, 15]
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
checkDaily(upgraded.order)

// 还原旧版 20 题的顺序和分科配额，验证缩短试卷前后的存档边界。
const twenty = daily.slice()
for (let i = 10; i < 20; i++) {
  const subject = ['语文', '数学', '英语'][i % 3]
  const pool = subject === '英语' ? questionBank : quizQuestions
  twenty.push(pool.find(q => q.subject === subject && !twenty.some(p => p.subject === subject && p.topic === q.topic)))
}
function legacyStorage(order, count) {
  const records = order.slice(0, count).map(q => record(q, q.answer))
  const data = {
    rounds: { daily: { order: order.map(questionId), records, at: now } },
    attempts: records.map(r => ({ id: questionId(r), correct: true, at: now })),
    history: [{ id: 'old', at: now - 1, text: '已有记录' }]
  }
  let raw = JSON.stringify(data)
  return { getStorageSync: () => raw, setStorageSync: (_, value) => { raw = value } }
}
for (const order of [oldOrder, twenty]) {
  const archive = readStudy(legacyStorage(order, order.length))
  const completed = savedRound(archive, 'daily')
  assert.equal(completed.finished, true)
  assert.deepEqual(completed.order, order)
  assert.equal(buildQuizReport(completed.records).totalScore, order.length * 5)
  assert.equal(archive.previousDaily, undefined)
}
for (const count of [0, 5, 9]) {
  const storage = legacyStorage(twenty, count)
  const initial = readStudy(storage)
  const resumed = savedRound(initial, 'daily')
  assert.deepEqual(resumed.order, daily)
  assert.deepEqual(resumed.records, initial.rounds.daily.records)
  assert.equal(resumed.finished, false)
  for (const q of resumed.order.slice(count)) {
    resumed.records.push(record(q, q.answer))
    saveAnswer('daily', resumed.order, resumed.records, { storage, at: now })
  }
  const after = readStudy(storage)
  assert.equal(savedRound(after, 'daily').finished, true)
  assert.equal(after.attempts.length, 10)
  assert.equal(after.history.length, 2)
  assert.match(after.history[0].text, /每日小练.*50 \/ 50/)
}
for (const count of [10, 14, 19]) {
  const storage = legacyStorage(twenty, count)
  const before = JSON.parse(storage.getStorageSync())
  const migrated = readStudy(storage)
  assert.equal(savedRound(migrated, 'daily'), null)
  assert.equal(savedRound(before, 'daily'), null)
  const next = startRound('daily', '', migrated, [])
  checkDaily(next)
  saveAnswer('daily', next, [record(next[0], next[0].answer)], { storage, at: now })
  const after = readStudy(storage)
  assert.deepEqual(after.previousDaily, before.rounds.daily)
  assert.deepEqual(after.attempts.slice(0, count), before.attempts)
  assert.equal(after.attempts.length, count + 1)
  assert.deepEqual(after.history, before.history)
  assert.equal(savedRound(after, 'daily').records.length, 1)
}

const answers = []
daily.forEach((q, i) => {
  // 判断题的正确答案可能恰好是“错”，用不可能命中的输入固定一次失分。
  answers.push(record(q, i ? q.answer : '未作答'))
  saveAnswer('daily', daily, answers, { storage, at: now - dailyTotal + i })
  const saved = savedRound(study(), 'daily')
  assert.deepEqual(saved.order.map(questionId), daily.map(questionId))
  assert.equal(saved.records.length, i + 1)
  assert.equal(saved.finished, i === dailyTotal - 1)
  assert.equal(saved.records[0].handwriting, undefined)
})
const exam = start('midterm')
saveAnswer('midterm', exam, [record(exam[0], '未作答')], { storage, at: now })
assert.equal(savedRound(study(), 'midterm').records.length, 1)
assert.equal(savedRound(study(), 'daily').records.length, 10)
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
assert.equal(report.count, 12)
assert.equal(report.correct, 10)
assert.equal(report.today.count, 11)
assert.equal(report.today.correct, 9)
assert.equal(report.today.at, dayStart(now))
assert.equal(report.activeDays, 2)
assert.equal(report.topics.length, 1)
assert.equal(report.records.at(-1).text, '旧记录')
assert.match(report.records[0].text, /每日小练.*45 \/ 50/)
assert.equal(savedRound({ rounds: { daily: { records: [], order: ['bad'] } } }, 'daily'), null)
clearStudy(storage)
assert.equal(study().attempts.length, 0)
assert.equal(wrongs().length, 2)
console.log('通过：每日小练、易错点推荐、原题和同类题、分卷续答、跨年七天统计及旧记录兼容。')
