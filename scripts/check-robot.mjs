import assert from 'node:assert/strict'
import { books, questionId } from '../src/domain/question-bank.js'
import { gradeQuizAnswer } from '../src/domain/midterm-quiz.js'
import { challenge, growth, robotState, stages, portrait } from '../src/domain/robot.js'
import { statSync } from 'node:fs'
import { choosePicture, nextPicture, pictureCard, pictureState, startPictures } from '../src/domain/picture-session.js'
import { clearQuizWrongs, readQuizWrongs, saveQuizWrong } from '../src/domain/quiz-wrongs.js'
import {
  answerGate, clearStudy, dailyTotal, feedRobot, learningSummary, readStudy,
  saveAnswer, savedRound, savePictureStudy, startRound
} from '../src/domain/study.js'

const memory = new Map()
const storage = {
  getStorageSync: key => memory.get(key),
  setStorageSync: (key, value) => memory.set(key, value),
  removeStorageSync: key => memory.delete(key)
}
const study = () => readStudy(storage)
const robot = () => robotState(study().robot)
const wrongs = () => readQuizWrongs(storage)
const summary = now => learningSummary(study(), wrongs(), { attempts: [], wrongs: [], recordRows: [] }, now)
let at = new Date(2026, 11, 31, 12).getTime()
const answer = (cleared, key) => answerGate(cleared, key, { storage, at: ++at })

// 初见礼只领一次。购物失败或余额用完后重新读取都不能再领。
assert.equal(robot().stars, 2)
assert.throws(() => feedRobot('battery', storage), /星星不够/)
assert.equal(robot().feeds, 0)
const fed = feedRobot('gear', storage)
assert.deepEqual(robot(), fed)
assert.equal(fed.energy, 2)
assert.equal(fed.stars, 0)
assert.throws(() => feedRobot('gear', storage), /星星不够/)
assert.deepEqual(robot(), fed)
assert.equal(stages[0].pose, 'baby')
assert.equal(stages.at(-1).pose, 'titan')
assert.equal(new Set(stages.map(stage => stage.pose)).size, 7)
for (const stage of stages) assert.ok(statSync('src' + portrait(stage.pose)).size)
const boundaries = [0, 5, 15, 30, 50, 80, 120, 170, 230, 300]
for (const [i, boundary] of boundaries.entries()) {
  assert.equal(growth(boundary).level, i + 1)
  assert.equal(growth(boundary).progress, 0)
  assert.equal(growth(boundary).start, boundary)
  if (boundary && i < stages.length) assert.ok(growth(boundary).size > growth(boundary - 1).size)
  if (!boundary) continue
  const before = growth(boundary - 1)
  assert.equal(before.target, boundary)
  assert.equal(before.level, i)
  assert.ok(before.progress > 0 && before.progress < 1)
}
assert.equal(growth(100).progress, 0.5)
assert.equal(growth(80).target - growth(80).start, 40)
// 旧版存档保持原级别和级内进度，重复加载和下一次喂养不会二次换算。
const old = [0, 5, 12, 22, 36, 56, 76, 96, 116, 136]
for (let energy = 0; energy < old.at(-1); energy++) {
  const i = old.findIndex(at => at > energy) - 1
  const migrated = robotState({ energy, stars: 3, feeds: 8, cleared: 6 })
  assert.equal(growth(migrated.energy).level, i + 1)
  assert.equal(migrated.stars, 3)
  assert.equal(migrated.feeds, 8)
  assert.equal(migrated.cleared, 6)
  assert.deepEqual(robotState(migrated), migrated)
}
memory.set('study-rounds-v1', JSON.stringify({ ...study(), robot: { energy: 66, stars: 7 } }))
assert.equal(robot().energy, 100)
assert.equal(feedRobot('chip', storage).energy, 110)
assert.equal(robot().energy, 110)
memory.set('study-rounds-v1', JSON.stringify({ ...study(), robot: fed }))

// 正常闯关、失败换选项、切页重进、过关后的旧按钮连点，都用存储里的真实进度判断。
assert.equal(answer(0, 'D'), null)
for (let n = 0; n < 10; n++) {
  const { question, gate, bonus, round } = challenge(robot())
  assert.equal(gate, n + 1)
  assert.equal(round, 1)
  assert.equal(question, books[n % 3].questions[Math.floor(n / 3)])
  assert.equal(bonus, gate === 5 ? 2 : gate === 10 ? 3 : 0)
  const startStars = robot().stars
  if (gate === 1 || gate === 5) {
    const [first, second] = question.options.filter(o => o.key !== question.answer)
    assert.equal(answer(n, first.key).correct, false)
    assert.equal(answer(n, first.key), null)
    assert.equal(answer(n, second.key).correct, false)
    assert.equal(challenge(robot()).question, question)
    assert.deepEqual(robot().tried, [first.key, second.key])
    assert.equal(robot().stars, startStars)
    assert.equal(study().pointResults[question.pointId], false)
    assert.equal(study().attempts.at(-1).correct, false)
    assert.equal(wrongs()[0].id, questionId(question))
    assert.equal(wrongs()[0].input, first.key)
    assert.equal(wrongs()[0].mistakes, 1)
    assert.equal(wrongs()[0].corrected, false)
  }
  const result = answer(n, question.answer)
  assert.equal(result.correct, true)
  assert.equal(result.robot.cleared, gate)
  assert.equal(result.robot.stars, startStars + 1 + bonus)
  assert.deepEqual(result.robot.tried, [])
  assert.equal(answer(n, question.answer), null)
  assert.deepEqual(robot(), result.robot)
  assert.equal(study().pointResults[question.pointId], true)
  assert.equal(study().attempts.length, gate)
  assert.equal(study().history.length, Math.floor(gate / 5))
}
assert.equal(robot().stars, 15)
assert.deepEqual(study().history.map(item => item.id), ['gate-10', 'gate-5'])
assert.equal(summary(at).today.correct, 8, '订正只更新考点和错题，学情保留首次作答')
assert.deepEqual(summary(at).wrongs, { total: 2, corrected: 2, pending: 0 })
assert.equal(challenge(robot()).round, 2)
assert.equal(challenge(robot()).gate, 1)
assert.equal(challenge(robot()).question, books[1].questions[3], '下一轮接着学')
assert.equal(feedRobot('battery', storage).stars, 11)
assert.equal(feedRobot('chip', storage).stars, 4)
assert.equal(robot().feeds, 3)
assert.equal(robot().energy, 17)
assert.equal(growth(robot().energy).level, 3)

// 取本地跨年零点，测试同日多卷、重复交卷、隔日续答、错题订正。
const midnight = new Date(2027, 0, 1).getTime()
function dailyRound(finishAt) {
  const before = robot().stars
  const order = startRound('daily', '', study(), wrongs(), () => 0.5)
  assert.equal(order.length, dailyTotal)
  const records = []
  for (const [i, q] of order.entries()) {
    const input = i === 0 ? (q.options?.find(o => o.key !== q.answer)?.key ?? '答错') : q.answer
    const result = gradeQuizAnswer(q, input)
    assert.equal(result.correct, i !== 0)
    records.push({ subject: q.subject, no: q.no, full: q.score, score: result.score, input, result })
    saveAnswer('daily', order, records, { storage, at: finishAt - order.length + i + 1 })
    saveQuizWrong(records.at(-1), storage)
    if (records.length < order.length) assert.equal(robot().stars, before, '答完才发奖励')
  }
  const completed = study()
  saveAnswer('daily', order, records, { storage, at: finishAt })
  assert.deepEqual(study(), completed, '交卷回调重入不能重复记分、发星或覆盖本轮所得')
  return order[0]
}
assert.equal(dailyTotal, 10)
dailyRound(midnight - 60000)
assert.equal(robot().stars, 9)
assert.equal(study().rounds.daily.starsEarned, 5)
dailyRound(midnight - 30000)
assert.equal(robot().stars, 9)
assert.equal(robot().dailyAt, midnight - 60000)
assert.equal(study().rounds.daily.starsEarned ?? 0, 0)
const missed = dailyRound(midnight)
assert.equal(robot().stars, 14, '跨天完成的一组按交卷日期发星')
assert.equal(robot().dailyAt, midnight)
assert.equal(summary(midnight).today.count, 1, '跨天作答按每题时间归入当天学情')
assert.equal(summary(midnight).count, 10 + 3 * dailyTotal)
const daily = savedRound(study(), 'daily')
assert.equal(daily.finished, true)
assert.equal(daily.records[0].result.correct, false)
const retry = startRound('retry', questionId(missed), study(), wrongs())
const corrected = { ...daily.records[0], input: missed.answer, score: missed.score, result: gradeQuizAnswer(missed, missed.answer) }
saveAnswer('retry', retry, [corrected], { storage, at: midnight + 1 })
saveQuizWrong(corrected, storage)
assert.equal(robot().stars, 14)
assert.match(study().history[0].text, /错题订正/)
assert.deepEqual(savedRound(study(), 'daily'), daily)
assert.equal(wrongs().find(item => item.id === questionId(missed)).corrected, true)

// 看图英语的首次错选、重试答对、首次答对和最后一张重复保存。
at = midnight + 100
const pictures = pictureState()
startPictures(pictures, 'word', ['cat', 'apple'])
const [cat, apple] = pictures.rounds.word.items
const catAnswer = pictureCard('word', cat.id).answer
const wrong = choosePicture(pictures, cat.options.find(o => o !== catAnswer), ++at)
savePictureStudy(pictures, wrong, storage)
const resumed = pictureState(study().pictures)
savePictureStudy(resumed, choosePicture(resumed, catAnswer, ++at), storage)
assert.equal(robot().stars, 14, '看图重试不额外发星')
nextPicture(resumed)
const last = choosePicture(resumed, pictureCard('word', apple.id).answer, ++at)
savePictureStudy(resumed, last, storage)
assert.equal(robot().stars, 15)
assert.equal(study().history[0].id, last.completion.id)
assert.match(study().history[0].text, /1 \/ 2/)
const finished = study()
savePictureStudy(resumed, last, storage)
assert.deepEqual(study(), finished, '重复保存同一张卡不能重复奖励或写入完成记录')
assert.equal(study().attempts.filter(a => a.id.startsWith('picture-')).length, 2)
assert.deepEqual(savedRound(study(), 'daily'), daily)
assert.equal(feedRobot('gear', storage).stars, 13)
assert.equal(robot().cleared, 10)
assert.equal(robot().dailyAt, midnight)
assert.deepEqual(study().pictures, resumed)

clearStudy(storage)
clearQuizWrongs(storage)
assert.deepEqual(robot(), robotState())
assert.equal(robot().stars, 2)
assert.equal(study().history.length, 0)
assert.equal(study().attempts.length, 0)
assert.equal(study().pictures, undefined)
assert.equal(wrongs().length, 0)
console.log('通过：喂养与升级、十关轮换、失败重试和首答学情、里程碑奖励、跨天日练、看图英语、重复保存与重置。')
