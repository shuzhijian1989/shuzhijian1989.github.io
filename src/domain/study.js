// 一年级练习和数学拓展各自判题。这里只汇总有时间的作答，不把期中分数换算成掌握度。
import { createQuiz, quizQuestions } from './midterm-quiz.js'
import { findQuestion, practiceScope, questionBank, questionId } from './question-bank.js'
import { isSimilarQuizQuestion, quizWrongStats } from './quiz-wrongs.js'
import { deviceStorage } from './storage.js'

const KEY = 'study-rounds-v1'
const dailyPlan = { 语文: 7, 数学: 7, 英语: 6 }
export const dailyTotal = Object.values(dailyPlan).reduce((sum, count) => sum + count, 0)
const dailyPool = [...quizQuestions, ...questionBank.filter(q => q.subject === '英语')]
export const roundNames = { daily: '每日小练', midterm: '期中练习', curriculum: '考点练习', retry: '错题订正', similar: '举一反三' }
export { questionId }

export function readStudy(storage = deviceStorage) {
  const raw = storage.getStorageSync(KEY)
  if (raw) {
    try {
      const data = typeof raw === 'string' ? JSON.parse(raw) : raw
      if (data && data.rounds && Array.isArray(data.attempts) && Array.isArray(data.history)) return data
    } catch { /* 单独的错题和精准学存档不受影响 */ }
  }
  return { rounds: {}, attempts: [], history: [] }
}

export function clearStudy(storage = deviceStorage) {
  storage.removeStorageSync(KEY)
}

/** 看图英语每张卡只统计第一次选择，重试不重复累计。各玩法的进度随学习记录一起清空。 */
export function savePictureStudy(pictures, { attempt, completion } = {}, storage = deviceStorage) {
  const study = readStudy(storage)
  study.pictures = pictures
  if (attempt) {
    study.attempts.push(attempt)
    study.attempts = study.attempts.slice(-2000)
  }
  if (completion) {
    study.history.unshift(completion)
    study.history = study.history.slice(0, 100)
  }
  storage.setStorageSync(KEY, JSON.stringify(study))
}

/** 三科交替出题，同科不重复考点。英语每个考点只有一道题，优先复习同模块的其他题。 */
function dailyQuestions(wrongs, attempts, random, previous = []) {
  const lastSeen = new Map()
  const topicSeen = new Map()
  for (const { id, at } of attempts) {
    const q = findQuestion(id)
    if (!q) continue
    lastSeen.set(id, at)
    topicSeen.set(q.subject + q.topic, at)
  }
  const sets = Object.entries(dailyPlan).map(([subject, count]) => {
    const pending = wrongs.filter(item => item.subject === subject && !item.corrected)
      .map(item => findQuestion(item.id) || item)
    const used = new Set(previous.filter(q => q.subject === subject).map(q => q.topic))
    const picks = new Map()
    const candidates = dailyPool.filter(q => q.subject === subject && !used.has(q.topic)).map(q => ({
      q,
      weak: pending.some(item => subject === '英语' ? item.module === q.module : isSimilarQuizQuestion(item, q)),
      original: pending.some(item => item.no === q.no),
      topicAt: topicSeen.get(subject + q.topic) || 0,
      seenAt: lastSeen.get(questionId(q)) || 0,
      tie: random()
    }))
    candidates.sort((a, b) => a.original - b.original || b.weak - a.weak ||
      a.topicAt - b.topicAt || a.seenAt - b.seenAt || a.tie - b.tie)
    for (const { q } of candidates) {
      if (!picks.has(q.topic)) picks.set(q.topic, q)
      if (picks.size + used.size === count) break
    }
    return [...picks.values()]
  })
  const order = previous.slice()
  for (let i = 0; sets.some(set => i < set.length); i++) {
    for (const set of sets) if (set[i]) order.push(set[i])
  }
  return order
}

export function startRound(mode, id, study, wrongs, random = Math.random) {
  if (mode === 'midterm') return createQuiz(random)
  if (mode === 'daily') return dailyQuestions(wrongs, study.attempts, random)
  if (mode === 'curriculum') {
    const scope = practiceScope(id)
    if (!scope) throw new Error('找不到这组考点，请返回同步题库重新选择')
    return scope.questions.slice()
  }
  const question = findQuestion(id)
  if (!question || !wrongs.some(item => item.id === id)) throw new Error('找不到这道错题')
  if (mode === 'retry') return [question]
  if (mode !== 'similar') throw new Error('请选择练习类型')
  const pool = quizQuestions.filter(q => isSimilarQuizQuestion(question, q))
  if (!pool.length) throw new Error('暂时没有同类题')
  const selected = []
  while (pool.length && selected.length < 3) {
    selected.push(...pool.splice(Math.floor(random() * pool.length), 1))
  }
  return selected
}

function roundKey(mode, id) {
  return mode === 'curriculum' ? `curriculum/${id}` : mode
}

export function savedRound(study, mode, id) {
  const round = study.rounds[roundKey(mode, id)]
  if (!round || !Array.isArray(round.order) || !Array.isArray(round.records)) return null
  let order = round.order.map(findQuestion)
  // 旧版未完成的小练保留原题序和作答，补题顺序固定，下一次提交时写入新题序。
  if (mode === 'daily' && order.length === 6 && round.records.length < 6 &&
      order.every((q, i) => q?.subject === (i % 2 ? '数学' : '语文')) &&
      new Set(order.map(q => q.subject + q.topic)).size === 6) {
    order = dailyQuestions([], study.attempts, () => 0, order)
  }
  const expected = mode === 'curriculum' ? practiceScope(id)?.questions : null
  const size = mode === 'curriculum' ? expected?.length : mode === 'daily' ? dailyTotal : 40
  if (order.length !== size || order.some((q, i) => !q || (expected && q !== expected[i])) ||
      new Set(order.map(questionId)).size !== order.length || round.records.length > order.length ||
      !round.records.every((r, i) => r && r.result && questionId(r) === round.order[i])) return null
  return { order, records: round.records, finished: order.length === round.records.length, at: round.at }
}

/** 同步题库分组续答，完成后释放分组存档。错题笔迹由错题库单独保存。 */
export function saveAnswer(mode, order, records, { storage = deviceStorage, at = Date.now(), scopeId } = {}) {
  const study = readStudy(storage)
  const last = records.at(-1)
  study.attempts.push({ id: questionId(last), correct: last.score === last.full, at })
  study.attempts = study.attempts.slice(-2000)
  const q = findQuestion(questionId(last))
  if (q?.pointId) {
    study.pointResults ||= {}
    study.pointResults[q.pointId] = last.score === last.full
  }
  const key = roundKey(mode, scopeId)
  if (mode === 'curriculum' && records.length === order.length) {
    delete study.rounds[key]
  } else if (mode === 'midterm' || mode === 'daily' || mode === 'curriculum') {
    study.rounds[key] = {
      at, order: order.map(questionId),
      records: records.map(({ handwriting, ...record }) => record)
    }
  }
  if (records.length === order.length) {
    const score = records.reduce((sum, r) => sum + r.score, 0)
    const total = records.reduce((sum, r) => sum + r.full, 0)
    const label = mode === 'curriculum' ? `${last.subject} · ${practiceScope(scopeId).title}` : roundNames[mode]
    study.history.unshift({ id: 'quiz-' + at, at, text: `${label} · ${score} / ${total} 分` })
    study.history = study.history.slice(0, 100)
  }
  storage.setStorageSync(KEY, JSON.stringify(study))
}

export function dayStart(at) {
  const date = new Date(at)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
}

export function learningSummary(study, quizWrongs, store, now = Date.now()) {
  const today = dayStart(now)
  const date = new Date(today)
  const days = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(today)
    day.setDate(date.getDate() - 6 + i)
    return { at: day.getTime(), label: '日一二三四五六'[day.getDay()], count: 0, correct: 0 }
  })
  for (const attempt of [...study.attempts, ...store.attempts]) {
    if (!Number.isFinite(attempt.at) || attempt.at > now || attempt.at < days[0].at) continue
    const bucket = days.find(day => day.at === dayStart(attempt.at))
    if (!bucket) continue
    bucket.count++
    if (attempt.correct) bucket.correct++
  }
  const count = days.reduce((sum, day) => sum + day.count, 0)
  const correct = days.reduce((sum, day) => sum + day.correct, 0)
  const topics = new Map()
  for (const wrong of quizWrongs) {
    if (wrong.corrected) continue
    const key = wrong.subject + wrong.topic
    if (!topics.has(key)) topics.set(key, { subject: wrong.subject, topic: wrong.topic, count: 0, id: wrong.id })
    topics.get(key).count++
  }
  return {
    days, today: days[6], count, correct,
    activeDays: days.filter(day => day.count).length,
    wrongs: quizWrongStats([...quizWrongs, ...store.wrongs]),
    topics: [...topics.values()].sort((a, b) => b.count - a.count),
    records: study.history.concat(store.recordRows).sort((a, b) => (b.at || 0) - (a.at || 0))
  }
}
