import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import {
  classLabel, currentGrade, gradeName, isGirl, loadStudents, normalizeStudent,
  saveStudent, selectStudent, student, students
} from '../src/domain/student.js'
import { currentBank, findQuestion, practiceScope, questionId } from '../src/domain/question-bank.js'
import { buildQuizReport, gradeQuizAnswer } from '../src/domain/midterm-quiz.js'
import { midtermPaper, paperForGrade } from '../src/domain/midterm-paper.js'
import { clearQuizWrongs, readQuizWrongs, saveQuizWrong } from '../src/domain/quiz-wrongs.js'
import { challenge, portrait, robotState, stages } from '../src/domain/robot.js'
import { answerGate, clearStudy, feedRobot, readStudy, saveAnswer, savedRound, startRound } from '../src/domain/study.js'

// 只模拟 uni 底层，保留真实的学生、年级分区和存档读写逻辑。
const memory = new Map()
globalThis.uni = {
  getStorageSync: key => memory.get(key),
  setStorageSync: (key, value) => memory.set(key, value),
  removeStorageSync: key => memory.delete(key)
}
const subjects = ['语文', '数学', '英语']
const unique = items => assert.equal(new Set(items).size, items.length)
const start = (mode, id = '') => startRound(mode, id, readStudy(), readQuizWrongs(), () => 0.5)
const resume = (mode, id) => savedRound(readStudy(), mode, id)
const robot = () => robotState(readStudy().robot)
const wrongKey = q => q.options.find(o => o.key !== q.answer).key
let at = new Date(2026, 10, 2, 12).getTime()

function reloadStudents() {
  student.value = null
  students.value = []
  loadStudents()
}

function submit(mode, order, records, input, scopeId) {
  const q = order[records.length]
  input ??= q.answer
  const result = gradeQuizAnswer(q, input)
  const row = {
    subject: q.subject, no: q.no, topic: q.topic, pointId: q.pointId, input,
    full: q.score, score: result.score, result
  }
  records.push(row)
  saveAnswer(mode, order, records, { scopeId, at: ++at })
  saveQuizWrong(row)
}

function checkAsset(path) {
  assert.match(path, /^\/static\//)
  assert.ok(statSync(new URL('../src' + path, import.meta.url)).size > 0, path)
}

function checkGrade2Bank() {
  const { semester, books, questionBank, curriculum } = currentBank()
  assert.deepEqual(semester, { year: 2026, season: '秋季', grade: 2, volume: '上册' })
  assert.deepEqual(books.map(b => [b.subject, b.edition, b.units.length, b.modules.length, b.questions.length]), [
    ['语文', '统编版', 8, 6, 56], ['数学', '人教版', 8, 6, 54], ['英语', '人教PEP版（一年级起点）', 6, 5, 42]
  ])
  assert.equal(questionBank.length, 152)
  unique(questionBank.map(q => q.pointId))
  unique(questionBank.map(q => q.stem))
  const titles = [
    ['大自然的秘密', '识字', '儿童生活', '家乡美景', '故事里的道理', '难忘的人和事', '想象与自然', '友好相处'],
    ['分类与整理', '表内乘法', '表内除法', '校园小导游', '厘米和米', '身体上的尺子', '表内乘、除法', '复习与关联'],
    ['Fun numbers and letters', 'A great picture', 'Helpful hands', "I'm happy!", 'Work time', 'Happy time!']
  ]
  for (const [i, book] of books.entries()) {
    assert.ok(book.basis && book.sources.length && book.sources.every(s => s.title && s.url.startsWith('https://')))
    assert.deepEqual(book.modules.flatMap(m => m.questions.map(questionId)).sort(), book.questions.map(questionId).sort())
    for (const m of book.modules) {
      assert.deepEqual(start('curriculum', m.id), m.questions)
      assert.ok(m.questions.every(q => q.module === m.title && q.subject === book.subject))
    }
    for (const [j, unit] of book.units.entries()) {
      assert.ok(unit.title.includes(titles[i][j]), unit.title)
      assert.ok(unit.lessons.length && unit.questions.length)
      assert.deepEqual(start('curriculum', unit.id), unit.questions)
      for (const [k, q] of unit.questions.entries()) {
        const point = curriculum[i].units[j].points[k]
        assert.ok(q.pointId.startsWith(unit.id + '-') && q.pointId.startsWith('g2-' + book.id + '-'))
        assert.equal(findQuestion(questionId(q)), q)
        assert.deepEqual(start('curriculum', q.pointId), [q])
        for (const key of ['stem', 'topic', 'module', 'goal', 'hint', 'explain']) assert.ok(q[key]?.trim(), q.no + key)
        assert.deepEqual(q.options.map(o => o.key), ['A', 'B', 'C'])
        unique(q.options.map(o => o.text.trim()))
        for (const [n, option] of q.options.entries()) {
          const score = n === point.answer ? 5 : 0
          assert.equal(gradeQuizAnswer(q, option.key).score, score, q.no)
          assert.equal(gradeQuizAnswer(q, option.text).score, score, q.no)
        }
        // 加练优先取本单元同模块的其他题，不够三题才跨单元补齐。
        const extra = start('curriculum', q.pointId + '-extra')
        assert.equal(extra.length, 3)
        unique(q.relatedNos)
        assert.deepEqual(extra.map(item => item.no), q.relatedNos)
        assert.ok(extra.every(item => item !== q && item.subject === q.subject && item.module === q.module))
        const local = unit.questions.filter(item => item !== q && item.module === q.module)
        assert.ok(extra.slice(0, Math.min(3, local.length)).every(item => local.includes(item)))
      }
    }
  }
}

function checkGrade2Paper() {
  const paper = paperForGrade(2)
  assert.equal(paper.title, '二年级上册期中试卷')
  assert.deepEqual(paper.pages.map(p => p.subject), subjects)
  assert.deepEqual(paper.pages.map(p => p.id), ['cn', 'ma', 'en'])
  for (const [index, page] of paper.pages.entries()) {
    assert.notDeepEqual(page.sections, midtermPaper.pages[index].sections)
    assert.equal(page.sections.length, 10)
    assert.equal(page.sections.flatMap(section => section.items).length, 30)
    for (const [i, section] of page.sections.entries()) {
      assert.ok(section.title.startsWith('一二三四五六七八九十'[i] + '、') && section.items.length)
      for (const [j, item] of section.items.entries()) {
        assert.ok(item.stem.startsWith((j + 1) + '. ') && item.answer.trim(), item.stem)
        if (item.image) checkAsset(item.image)
        if (item.audio) checkAsset(item.audio)
        if (item.options) {
          assert.deepEqual(item.options.map(o => o.key), ['A', 'B', 'C'])
          assert.ok(item.options.some(o => o.key === item.answer))
          unique(item.options.map(o => o.text || o.image))
          for (const o of item.options) {
            if (o.image) checkAsset(o.image)
            else assert.ok(o.text.trim())
          }
        }
      }
    }
  }
  const [cn, ma, en] = paper.pages.map(p => p.sections)
  assert.ok(cn[8].passage && cn[9].items[0].image)
  assert.ok(ma[9].items.every(item => item.lines > 0))
  const listening = en.slice(0, 3).flatMap(s => s.items)
  assert.equal(listening.length, 9)
  unique(listening.map(q => q.audio))
  assert.ok(listening.every(q => q.audio && q.transcript.trim()))
  assert.ok(en[8].dialogue.length && en[9].items.every(item => item.rubric.trim()))
  assert.deepEqual(paperForGrade(1), midtermPaper)
}

// 首次使用必须填写完整资料。输入稍有差异的同一人不重复建档。
loadStudents()
assert.equal(student.value, null)
assert.deepEqual(students.value, [])
const first = { name: ' 林星 ', gender: '男', grade: '1', className: '一年级 3 班 ' }
const second = { name: '小溪', gender: '女', grade: 2, className: '2' }
for (const [key, value, error] of [
  ['name', ' ', /姓名/], ['name', '星'.repeat(21), /姓名/], ['gender', '', /性别/],
  ['grade', 0, /年级/], ['grade', 3, /年级/], ['className', '班', /班级/],
  ['className', '00', /班级/], ['className', '星'.repeat(17), /班级/]
]) assert.throws(() => saveStudent({ ...first, [key]: value }), error)
assert.equal(memory.size, 0)
assert.deepEqual(normalizeStudent(first), { name: '林星', gender: '男', grade: 1, className: '3班' })
assert.throws(() => selectStudent(99), /没有找到/)

// 第一位同学承接设备原有的学习数据。留下两份进行中的卷子和一道答错的闯关题。
const legacy = { id: '语文-1', at: at - 1, correct: true }
memory.set('study-rounds-v1', JSON.stringify({ rounds: {}, attempts: [legacy], history: [] }))
saveStudent(first)
saveStudent({ ...first, name: '林星', className: '3' })
assert.equal(students.value.length, 1)
assert.equal(student.value.id, 1)
assert.equal(classLabel.value, '一年级3班')
assert.equal(isGirl.value, false)
assert.deepEqual(readStudy().attempts, [legacy])
assert.throws(() => saveStudent({ ...first, gender: '女' }), /同名同班/)
const one = currentBank()
assert.equal(one.semester.grade, 1)
const firstDaily = start('daily')
const firstExam = start('midterm')
submit('daily', firstDaily, [])
submit('midterm', firstExam, [])
for (let i = 0; i < 2; i++) {
  const q = challenge(robot()).question
  assert.equal(q, one.books[i].questions[0])
  assert.ok(answerGate(i, q.answer, { at: ++at }).correct)
}
feedRobot('gear')
const missed = challenge(robot()).question
assert.equal(answerGate(2, wrongKey(missed), { at: ++at }).correct, false)
const firstStudy = readStudy()
const firstWrongs = readQuizWrongs()
const firstRobot = robot()
assert.deepEqual(firstWrongs.map(item => item.id), [questionId(missed)])
assert.deepEqual(firstRobot.tried, [wrongKey(missed)])
assert.ok(firstRobot.stars > 0 && firstRobot.energy > 0)
const poses = [...stages.map(s => s.pose), 2]
const boys = poses.map(pose => portrait(pose))
boys.forEach(checkAsset)

// 另一人从二上开始。重载后仍应命中她的资料、题库和头像。
saveStudent(second)
reloadStudents()
assert.equal(student.value.id, 2)
assert.equal(students.value.length, 2)
assert.equal(classLabel.value, '二年级2班')
assert.equal(gradeName.value, '二年级')
assert.equal(isGirl.value, true)
assert.throws(() => saveStudent(first, true), /同名同班/)
assert.deepEqual(readStudy().attempts, [])
assert.deepEqual(readQuizWrongs(), [])
assert.deepEqual(robot(), robotState())
for (const [i, pose] of poses.entries()) {
  const girl = portrait(pose)
  assert.notEqual(girl, boys[i])
  assert.equal(girl, portrait(pose, '女'))
  assert.equal(boys[i], portrait(pose, '男'))
  checkAsset(girl)
}
checkGrade2Bank()
checkGrade2Paper()
const two = currentBank()
for (const bank of [one, two]) {
  const units = bank.books.flatMap(b => b.units)
  assert.equal(units.length, 22)
  for (const unit of units) {
    for (const field of ['title', 'explain', 'ask', 'answer']) {
      assert.ok(unit.lesson?.[field]?.trim(), unit.id + ' 互动课缺少 ' + field)
    }
  }
}
assert.equal(findQuestion(questionId(missed)), undefined)
assert.equal(practiceScope(one.books[0].units[0].id), undefined)
assert.throws(() => start('retry', questionId(missed)), /找不到/)
assert.equal(challenge(robot()).question, two.books[0].questions[0])
for (let cleared = 0; cleared < 12; cleared++) {
  const q = challenge({ ...robot(), cleared }).question
  assert.equal(q, two.books[cleared % 3].questions[Math.floor(cleared / 3)])
}

// 三种练习分别续答，试卷只从二上语文前四单元和数学前三单元抽题。
const daily = start('daily')
const exam = start('midterm')
assert.equal(daily.length, 10)
assert.deepEqual(daily.map(q => q.subject), Array.from({ length: 10 }, (_, i) => subjects[i % 3]))
unique(daily.map(q => q.subject + q.topic))
assert.ok(daily.every(q => two.questionBank.includes(q)))
assert.equal(exam.length, 40)
unique(exam.map(questionId))
for (const [i, units] of [4, 3].entries()) {
  const allowed = two.books[i].units.slice(0, units).flatMap(u => u.questions)
  const selected = exam.filter(q => q.subject === subjects[i])
  assert.equal(selected.length, 20)
  assert.ok(selected.every(q => allowed.includes(q)))
}
const rows = []
const english = daily[2]
for (const q of daily.slice(0, 3)) submit('daily', daily, rows, q === english ? wrongKey(q) : q.answer)
submit('midterm', exam, [])
const unit = two.books[1].units[0]
submit('curriculum', start('curriculum', unit.id), [], undefined, unit.id)
assert.equal(readStudy().pointResults[english.pointId], false)
const secondWrongs = readQuizWrongs()
assert.deepEqual(secondWrongs.map(item => item.id), [questionId(english)])

selectStudent(1)
assert.deepEqual(readStudy(), firstStudy)
assert.deepEqual(readQuizWrongs(), firstWrongs)
assert.deepEqual(robot(), firstRobot)
assert.deepEqual(resume('daily').order, firstDaily)
assert.deepEqual(resume('midterm').order, firstExam)
assert.equal(resume('curriculum', unit.id), null)
selectStudent(2)
reloadStudents()
assert.deepEqual(resume('daily').records, rows)
assert.deepEqual(readQuizWrongs(), secondWrongs)
assert.equal(resume('curriculum', unit.id).records.length, 1)
for (const [mode, order, answered, score] of [['daily', daily, 3, 45], ['midterm', exam, 1, 200]]) {
  const ongoing = resume(mode)
  assert.deepEqual(ongoing.order, order)
  assert.equal(ongoing.records.length, answered)
  assert.equal(ongoing.finished, false)
  while (ongoing.records.length < order.length) submit(mode, order, ongoing.records)
  const completed = resume(mode)
  assert.equal(completed.finished, true)
  assert.equal(buildQuizReport(completed.records).totalScore, score)
}
assert.equal(resume('daily').starsEarned, 5)
assert.equal(robot().stars, 7)
assert.equal(readStudy().attempts.length, 51)
assert.equal(readStudy().history.length, 2)
assert.ok(readStudy().history.every(item => item.text.includes('二年级')))
const id = questionId(english)
assert.deepEqual(start('retry', id), [english])
assert.deepEqual(start('similar', id).map(q => q.no).sort(), [...english.relatedNos].sort())
submit('retry', start('retry', id), [])
assert.equal(readStudy().pointResults[english.pointId], true)
assert.equal(readQuizWrongs()[0].corrected, true)
assert.equal(resume('daily').records[2].score, 0)
const secondStudy = readStudy()
const corrected = readQuizWrongs()

// 升级不换学生编号。星星与成长跟随本人，日练、期中、闯关进度和错题按年级切换。
selectStudent(1)
saveStudent({ ...first, name: '林小星', grade: 2, className: '二年级5班' }, true)
reloadStudents()
assert.equal(student.value.id, 1)
assert.equal(students.value.length, 2)
assert.equal(currentGrade(), 2)
assert.equal(classLabel.value, '二年级5班')
assert.deepEqual(readStudy().attempts, firstStudy.attempts)
assert.deepEqual(readQuizWrongs(), [])
assert.throws(() => start('retry', id), /找不到/)
for (const mode of ['daily', 'midterm']) assert.equal(resume(mode), null)
for (const key of ['stars', 'energy', 'feeds']) assert.equal(robot()[key], firstRobot[key])
assert.equal(robot().cleared, 0)
assert.deepEqual(robot().tried, [])
const firstGate = challenge(robot()).question
assert.equal(firstGate, two.books[0].questions[0])
assert.ok(answerGate(0, firstGate.answer, { at: ++at }).correct)
const nextGate = challenge(robot()).question
assert.equal(nextGate, two.books[1].questions[0])
assert.equal(answerGate(1, wrongKey(nextGate), { at: ++at }).correct, false)
const promoted = robot()
assert.equal(promoted.stars, firstRobot.stars + 1)
submit('daily', start('daily'), [])
submit('midterm', start('midterm'), [])
saveStudent(first, true)
assert.equal(currentGrade(), 1)
assert.deepEqual(resume('daily').order, firstDaily)
assert.deepEqual(resume('midterm').order, firstExam)
assert.deepEqual(readQuizWrongs(), firstWrongs)
assert.equal(robot().stars, promoted.stars)
assert.equal(robot().cleared, firstRobot.cleared)
assert.deepEqual(robot().tried, firstRobot.tried)
assert.equal(challenge(robot()).question, missed)
assert.ok(answerGate(2, missed.answer, { at: ++at }).correct)
saveStudent({ ...first, grade: 2 }, true)
assert.equal(robot().stars, promoted.stars + 1)
assert.equal(robot().cleared, promoted.cleared)
assert.deepEqual(robot().tried, promoted.tried)
assert.equal(challenge(robot()).question, nextGate)
assert.deepEqual(readQuizWrongs().map(item => item.id), [questionId(nextGate)])
assert.equal(resume('daily').records.length, 1)
assert.equal(resume('midterm').records.length, 1)

// 同年级也不能串档，清空当前同学的数据不影响另一人。
clearStudy()
clearQuizWrongs()
assert.deepEqual(readStudy().attempts, [])
assert.deepEqual(readQuizWrongs(), [])
saveStudent(first, true)
assert.deepEqual(readQuizWrongs(), [])
selectStudent(2)
assert.deepEqual(readStudy(), secondStudy)
assert.deepEqual(readQuizWrongs(), corrected)
loadStudents({ getStorageSync: () => '{invalid' })
assert.equal(student.value, null)
assert.throws(() => saveStudent(first), /无法读取/)
reloadStudents()
assert.equal(student.value.id, 2)
assert.deepEqual(readStudy(), secondStudy)
console.log('通过：首次资料、双学生隔离、升年切换、二上 152 题与加练、日练和期中续答、错题订正、机器人与星星、头像及固定试卷图音资源。')
