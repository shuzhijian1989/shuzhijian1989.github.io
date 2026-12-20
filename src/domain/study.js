// 同步练习和数学拓展各自判题。这里只汇总有时间的作答，不把期中分数换算成掌握度。
import { createQuiz, gradeQuizAnswer } from './midterm-quiz.js'
import { currentBank, findQuestion, practiceScope, questionId } from './question-bank.js'
import { currentGrade } from './student.js'
import { isSimilarQuizQuestion, quizWrongStats, saveQuizWrong } from './quiz-wrongs.js'
import { challenge, feed, robotState } from './robot.js'
import { deviceStorage } from './storage.js'

const KEY = 'study-rounds-v1'
const dailyPlan = { 语文: 4, 数学: 3, 英语: 3 }
export const dailyTotal = Object.values(dailyPlan).reduce((sum, count) => sum + count, 0)
export const roundNames = { daily: '每日小练', midterm: '期中练习', curriculum: '考点练习', retry: '错题订正', similar: '举一反三' }
export { questionId }

export function readStudy(storage = deviceStorage) {
  const raw = storage.getStorageSync(KEY)
  if (raw) {
    try {
      const data = typeof raw === 'string' ? JSON.parse(raw) : raw
      if (data && data.rounds && Array.isArray(data.attempts) && Array.isArray(data.history)) {
        const { daily, ...otherRounds } = data.rounds
        // 旧版已答 10～19 题时，另存未交卷的原始答案，保留已有作答统计，不生成完成记录。
        if (Array.isArray(daily?.order) && daily.order.length === 20 && Array.isArray(daily.records) &&
            daily.records.length >= dailyTotal && daily.records.length < 20) {
          return { ...data, rounds: otherRounds, previousDaily: daily }
        }
        return data
      }
    } catch { /* 单独的错题和精准学存档不受影响 */ }
  }
  return { rounds: {}, attempts: [], history: [] }
}

export function clearStudy(storage = deviceStorage) {
  storage.removeStorageSync(KEY)
}

/** 星星、关卡和成长共用学习存档，每次按最新余额结算。 */
export function feedRobot(id, storage = deviceStorage) {
  const study = readStudy(storage)
  const robot = robotState(study.robot)
  feed(robot, id)
  study.robot = robot
  storage.setStorageSync(KEY, JSON.stringify(study))
  return robot
}

export function answerGate(cleared, key, { at = Date.now(), storage = deviceStorage } = {}) {
  const study = readStudy(storage)
  const robot = robotState(study.robot)
  const { question: q, gate, round, bonus } = challenge(robot)
  if (robot.cleared !== cleared || robot.tried.includes(key) || !q.options.some(o => o.key === key)) return null
  const result = gradeQuizAnswer(q, key)
  const first = !robot.tried.length
  if (first) {
    study.attempts.push({ id: questionId(q), at, correct: result.correct })
    study.attempts = study.attempts.slice(-2000)
  }
  study.pointResults ||= {}
  study.pointResults[q.pointId] = result.correct
  if (result.correct) {
    robot.cleared++
    robot.tried = []
    robot.stars += 1 + bonus
    if (bonus) {
      const prefix = currentGrade() === 2 ? '二年级 · ' : ''
      study.history.unshift({ id: (prefix ? 'g2-' : '') + 'gate-' + robot.cleared, at, text: `${prefix}星星闯关 · 第 ${round} 轮闯过第 ${gate} 关` })
      study.history = study.history.slice(0, 100)
    }
  } else robot.tried.push(key)
  study.robot = robot
  storage.setStorageSync(KEY, JSON.stringify(study))
  if (first || result.correct) {
    saveQuizWrong({
      subject: q.subject, no: q.no, pointId: q.pointId, type: q.type, stem: q.stem, topic: q.topic,
      input: key, answer: result.answer, score: result.score, full: q.score, result, reason: q.explain
    }, storage)
  }
  return { robot, correct: result.correct }
}

/** 看图英语每张卡只统计第一次选择，重试不重复累计。各玩法的进度随学习记录一起清空。 */
export function savePictureStudy(pictures, { attempt, completion } = {}, storage = deviceStorage) {
  const study = readStudy(storage)
  study.pictures = pictures
  if (attempt && !study.attempts.some(a => a.id === attempt.id && a.at === attempt.at)) {
    if (attempt.correct) {
      study.robot = robotState(study.robot)
      study.robot.stars++
    }
    study.attempts.push(attempt)
    study.attempts = study.attempts.slice(-2000)
  }
  if (completion && !study.history.some(entry => entry.id === completion.id)) {
    study.history.unshift(completion)
    study.history = study.history.slice(0, 100)
  }
  storage.setStorageSync(KEY, JSON.stringify(study))
}

/** 三科交替出题，同科不重复考点。英语每个考点只有一道题，优先复习同模块的其他题。 */
function dailyQuestions(wrongs, attempts, random, previous = []) {
  const dailyPool = currentBank().daily
  const lastSeen = new Map()
  const topicSeen = new Map()
  for (const { id, at } of attempts) {
    const q = findQuestion(id)
    if (!q) continue
    lastSeen.set(id, at)
    topicSeen.set(q.subject + q.topic, at)
  }
  const sets = Object.entries(dailyPlan).map(([subject, count]) => {
    const used = new Set(previous.filter(q => q.subject === subject).map(q => q.topic))
    // 六题版已有三道数学，不再为该科补题。
    if (used.size >= count) return []
    const pending = wrongs.filter(item => item.subject === subject && !item.corrected)
      .map(item => findQuestion(item.id) || item)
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
  if (mode === 'midterm') return createQuiz(random, currentBank().exam)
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
  const pool = currentBank().questionBank.filter(q => isSimilarQuizQuestion(question, q))
  if (!pool.length) throw new Error('暂时没有同类题')
  const selected = []
  while (pool.length && selected.length < 3) {
    selected.push(...pool.splice(Math.floor(random() * pool.length), 1))
  }
  return selected
}

function roundKey(mode, id) {
  if (mode === 'curriculum') return `curriculum/${id}`
  return currentGrade() === 2 ? 'g2/' + mode : mode
}

export function savedRound(study, mode, id) {
  const round = study.rounds[roundKey(mode, id)]
  if (!round || !Array.isArray(round.order) || !Array.isArray(round.records)) return null
  let order = round.order.map(findQuestion)
  const expected = mode === 'curriculum' ? practiceScope(id)?.questions : null
  let size = mode === 'curriculum' ? expected?.length : 40
  if (mode === 'daily') {
    size = dailyTotal
    const answered = round.records.length
    if (order.length === 6) {
      if (answered > 6 || !order.every((q, i) => q?.subject === (i % 2 ? '数学' : '语文')) ||
          new Set(order.map(q => q.subject + q.topic)).size !== 6) return null
      // 已完成的旧卷保留原题数和成绩。未完成的按固定顺序补足，下一次答题时写回。
      if (answered === 6) size = 6
      else order = dailyQuestions([], study.attempts, () => 0, order)
    } else if (order.length === 20) {
      if (answered === 20) size = 20
      else if (answered < dailyTotal) order = order.slice(0, dailyTotal)
      else return null
    }
  }
  if (order.length !== size || order.some((q, i) => !q || (expected && q !== expected[i])) ||
      new Set(order.map(questionId)).size !== order.length || round.records.length > order.length ||
      !round.records.every((r, i) => r && r.result && questionId(r) === round.order[i])) return null
  return { order, records: round.records, finished: order.length === round.records.length, at: round.at, starsEarned: round.starsEarned || 0 }
}

/** 同步题库分组续答，完成后释放分组存档。错题笔迹由错题库单独保存。 */
export function saveAnswer(mode, order, records, { storage = deviceStorage, at = Date.now(), scopeId } = {}) {
  const study = readStudy(storage)
  const last = records.at(-1)
  const key = roundKey(mode, scopeId)
  const previous = study.rounds[key]
  if (mode === 'daily' && previous?.at === at && previous.records.length === records.length &&
      previous.order[records.length - 1] === questionId(last)) return
  study.attempts.push({ id: questionId(last), correct: last.score === last.full, at })
  study.attempts = study.attempts.slice(-2000)
  const q = findQuestion(questionId(last))
  if (q?.pointId) {
    study.pointResults ||= {}
    study.pointResults[q.pointId] = last.score === last.full
  }
  if (mode === 'curriculum' && records.length === order.length) {
    delete study.rounds[key]
  } else if (mode === 'midterm' || mode === 'daily' || mode === 'curriculum') {
    study.rounds[key] = {
      at, order: order.map(questionId),
      records: records.map(({ handwriting, ...record }) => record)
    }
  }
  if (records.length === order.length) {
    if (mode === 'daily' && order.length === dailyTotal) {
      const robot = robotState(study.robot)
      if (robot.dailyAt < dayStart(at)) {
        robot.dailyAt = at
        robot.stars += 5
        study.rounds[key].starsEarned = 5
      }
      study.robot = robot
    }
    const score = records.reduce((sum, r) => sum + r.score, 0)
    const total = records.reduce((sum, r) => sum + r.full, 0)
    const label = mode === 'curriculum' ? `${last.subject} · ${practiceScope(scopeId).title}` : roundNames[mode]
    const prefix = currentGrade() === 2 ? '二年级 · ' : ''
    study.history.unshift({ id: 'quiz-' + at, at, text: `${prefix}${label} · ${score} / ${total} 分` })
    study.history = study.history.slice(0, 100)
  }
  storage.setStorageSync(KEY, JSON.stringify(study))
  return study.rounds[key]?.starsEarned || 0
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
