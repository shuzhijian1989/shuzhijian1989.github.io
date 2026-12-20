import assert from 'node:assert/strict'
import fs from 'node:fs'
import vm from 'node:vm'
import { quizQuestions, createQuiz, gradeQuizAnswer, buildQuizReport } from '../src/domain/midterm-quiz.js'
import { midtermPaper } from '../src/domain/midterm-paper.js'
import { saveQuizWrong, readQuizWrongs } from '../src/domain/quiz-wrongs.js'
import { readStudy, savedRound, saveAnswer, startRound, roundNames, questionId } from '../src/domain/study.js'

// 固定试卷的结构独立于随机抽题。校验大题顺序、小题编号、参考答案和配图。
assert.deepEqual(midtermPaper.pages.map(p => p.subject), ['语文', '数学', '英语'])
assert.deepEqual(midtermPaper.pages.map(p => p.id), ['cn', 'ma', 'en'])
for (const page of midtermPaper.pages) {
  const numbers = [...'一二三四五六七八九十']
  assert.equal(page.sections.length, numbers.length)
  page.sections.forEach((section, i) => {
    assert.ok(section.title.startsWith(numbers[i] + '、'), section.title)
    assert.ok(section.items.length, section.title)
    section.items.forEach((item, j) => {
      assert.ok(item.stem.startsWith(`${j + 1}. `), item.stem)
      assert.ok(item.answer.trim(), item.stem)
      if (item.options) {
        assert.deepEqual(item.options.map(o => o.key), ['A', 'B', 'C'])
        assert.equal(item.options.filter(o => o.key === item.answer).length, 1)
        assert.equal(new Set(item.options.map(o => o.text || o.image)).size, item.options.length)
        for (const option of item.options) {
          if (option.image) assert.ok(fs.statSync('src' + option.image).size > 0)
          else assert.ok(option.text.trim())
        }
      }
      if (item.image) assert.ok(fs.statSync('src' + item.image).size > 0)
    })
  })
}
assert.ok(midtermPaper.pages[0].sections[8].passage)
assert.ok(midtermPaper.pages[0].sections[9].items[0].image)
const english = midtermPaper.pages[2].sections
assert.ok(english.every(section => section.items.length === 3))
const listening = english.slice(0, 3).flatMap(section => section.items)
assert.equal(new Set(listening.map(item => item.audio)).size, 9)
for (const item of listening) {
  assert.ok(item.transcript.trim())
  assert.ok(fs.statSync('src' + item.audio).size > 0)
}
for (const item of english[0].items) {
  const answer = item.options.find(option => option.key === item.answer)
  assert.equal(answer.image, `/static/english/${item.transcript}.webp`)
  assert.equal(item.audio, `/static/english/audio/${item.transcript}.mp3`)
}
for (const item of english[3].items) {
  const firstLetter = item.options.find(option => option.key === item.answer).text
  const word = item.stem.slice(3).replace('_', firstLetter)
  assert.equal(item.image, `/static/english/${word}.webp`)
}
assert.ok(english[8].dialogue.length > 1)
assert.ok(english[9].items.every(item => item.rubric.trim()))
console.log('通过：语数英固定期中卷各 10 大题，含英语 30 小题、9 段听力、配图、听力原文和口语参考答案。')

assert.equal(quizQuestions.length, 240)
assert.equal(new Set(quizQuestions.map(q => `${q.subject}-${q.no}`)).size, 240)
for (const subject of ['语文', '数学']) {
  const questions = quizQuestions.filter(q => q.subject === subject)
  assert.equal(questions.length, 120)
  assert.equal(questions.filter(q => q.no > 20).length, 100)
  assert.equal(new Set(questions.map(q => `${q.picture || ''}${q.stem}`)).size, 120, `${subject}题干重复`)
}
for (const question of quizQuestions) {
  assert.equal(question.score, 5)
  for (const key of ['type', 'topic', 'stem', 'answer', 'explain', 'praise']) assert.ok(question[key], `${question.subject}-${question.no} 缺少 ${key}`)
  assert.equal(gradeQuizAnswer(question, question.answer).score, 5, `${question.subject}-${question.no}标准答案应满分`)
  if (question.options) assert.equal(question.options.filter(option => option.key === question.answer).length, 1)
  for (const answer of question.accepts || []) assert.equal(gradeQuizAnswer(question, answer).score, 5)
  assert.throws(() => gradeQuizAnswer(question, '  '), /先写一个答案/)
}
const patterns = new Set()
for (let i = 0; i < 200; i++) {
  const questions = createQuiz()
  patterns.add(questions.map(q => `${q.subject}-${q.no}`).join(','))
  assert.equal(questions.length, 40)
  assert.equal(new Set(questions.map(q => `${q.subject}-${q.no}`)).size, 40)
  for (const subject of ['语文', '数学']) {
    assert.equal(questions.filter(q => q.subject === subject).length, 20)
    assert.equal(questions.filter(q => q.subject === subject && (q.level === 'advanced' || ['write', 'apply'].includes(q.grade))).length, 4)
  }
  const records = questions.map((q, index) => ({ ...q, quizNo: index + 1, input: q.answer, full: 5, ...gradeQuizAnswer(q, q.answer) }))
  const report = buildQuizReport(records)
  assert.equal(report.totalScore, 200)
  assert.equal(report.chineseScore, 100)
  assert.equal(report.mathScore, 100)
  assert.ok(report.suggestions.length >= 2 && report.suggestions.length <= 3)
}
assert.equal(patterns.size, 200)
const focused = buildQuizReport(['位置', '加法', '加法'].map(topic => ({ subject: '数学', topic, score: 0, full: 5 })))
assert.deepEqual(focused.mathWeak, ['加法', '位置'])
assert.match(focused.summary, /加法.*2 道/)
assert.match(focused.suggestions[0], /加法/)
const apple = quizQuestions.find(q => q.subject === '数学' && q.no === 12)
assert.equal(gradeQuizAnswer(apple, '15+3=18，一共有18个。').score, 1, '不能把18当成8或15+3当成5+3')
assert.equal(gradeQuizAnswer(apple, '5+3=8').score, 4)
assert.equal(gradeQuizAnswer(apple, '5+3=8，一共有8个。').score, 5)
const queue = quizQuestions.find(q => q.subject === '数学' && q.no === 20)
assert.equal(gradeQuizAnswer(queue, '3+4+1=8，一共有8人。').score, 5)

// 用实际页面脚本和真实评分/存储模块走完40题，不依赖浏览器的渲染。
const memory = {}
const storage = { getStorageSync: key => memory[key], setStorageSync: (key, value) => { memory[key] = value } }
const toasts = []
const timers = new Map()
let timerId = 0
const page = fs.readFileSync('src/pages/today/quiz.vue', 'utf8')
const script = page.split('<script setup>')[1].split('</script>')[0].replace(/^import .*$/gm, '')
const mocks = {
  defineOptions() {},
  questionId,
  readStudy: () => readStudy(storage), savedRound, startRound, roundNames, readQuizWrongs: () => readQuizWrongs(storage),
  saveAnswer: (mode, order, records, options) => saveAnswer(mode, order, records, { ...options, storage }),
  setTimeout: callback => { timers.set(++timerId, callback); return timerId },
  clearTimeout: id => timers.delete(id),
  ref: value => ({ value }), computed: getter => ({ get value() { return getter() } }), watch() {},
  createQuiz, gradeQuizAnswer, buildQuizReport, saveQuizWrong: record => saveQuizWrong(record, storage)
}
function quizPage() {
  const hooks = { urls: [] }
  const context = vm.createContext({
    ...mocks,
    onLoad: fn => { hooks.loadPage = fn }, onShow: fn => { hooks.showPage = fn },
    onHide: fn => { hooks.hidePage = fn }, onBeforeUnmount: fn => { hooks.unmountPage = fn },
    uni: { showToast: toast => toasts.push(toast), navigateTo: ({ url }) => hooks.urls.push(url) }
  })
  vm.runInContext(script, context)
  return { ...hooks, context, run: code => vm.runInContext(code, context) }
}
const { context, run, loadPage, hidePage, unmountPage, urls } = quizPage()
assert.equal(run('phase.value'), 'ready')
loadPage({ mode: 'midterm' })
run('start(); submit()')
assert.equal(run('index.value'), 0)
assert.equal(run('records.value.length'), 0)
assert.equal(toasts.length, 1)
for (let i = 0; i < 40; i++) {
  assert.equal(run('index.value'), i)
  assert.equal(run('phase.value'), 'quiz')
  const question = run('current.value')
  const answer = i === 0 ? '错误答案' : question.answer
  context.testAnswer = answer
  run('if (current.value.options) selected.value = testAnswer; else draft.value = testAnswer; submit()')
  assert.equal(run('records.value.length'), i + 1)
  if (i > 0) {
    assert.equal(run('celebrating.value'), true)
    assert.equal(run('index.value'), i, '烟花结束前不进入下一题')
    run('submit()')
    assert.equal(run('records.value.length'), i + 1, '烟花期间重复提交不重复计分')
    assert.equal(timers.size, 1)
    const callback = [...timers.values()][0]
    callback()
    assert.equal(run('celebrating.value'), false)
    callback()
    assert.equal(run('index.value'), Math.min(i + 1, 39), '重复结束回调不能跳题')
  } else assert.equal(run('celebrating.value'), false, '答错不放烟花')
  if (i < 39) assert.equal(run('phase.value'), 'quiz')
}
assert.equal(run('phase.value'), 'report')
assert.equal(run('report.value.totalScore'), 195)
assert.equal(readStudy(storage).attempts.length, 40)
assert.equal(savedRound(readStudy(storage), 'midterm').finished, true)
assert.equal(readQuizWrongs(storage).length, 1)
assert.equal(run('records.value[0].quizNo'), 1)
assert.ok(run('records.value[0].type'))
run('submit()')
assert.equal(run('records.value.length'), 40)
run('retryDaily(records.value[0])')
assert.equal(urls.length, 0, '期中练习不提供返回重做')
run("start(); if (current.value.options) selected.value = current.value.answer; else draft.value = current.value.answer; submit()")
assert.equal(run('celebrating.value'), true)
hidePage()
assert.equal(run('index.value'), 1)
run('index.value = 0; records.value = []')
loadPage({ mode: 'midterm' })
assert.equal(run('index.value'), 1, '重进时恢复进度')
assert.equal(run('records.value.length'), 1)
assert.equal(timers.size, 0, '离开页面清理定时器')
run("if (current.value.options) selected.value = current.value.answer; else draft.value = current.value.answer; submit()")
unmountPage()
assert.equal(timers.size, 0, '卸载后不保留回调')
console.log('通过：240题结构与答案校验、200轮分科随机抽样、每科4道进阶题、满分报告、部分给分、完整40题流程、空答拦截、错题入库与结束后重复提交拦截。')

// 原页面和订正子页共享本机存储，其他状态各自独立。
const daily = quizPage()
daily.loadPage({ mode: 'daily' })
daily.showPage()
const order = daily.run('quizOrder.value')
function answer(page, correct) {
  const q = page.run('current.value')
  page.context.testAnswer = correct ? q.answer : q.options?.find(o => o.key !== q.answer).key || '错'
  page.run('if (current.value.options) selected.value = testAnswer; else draft.value = testAnswer; submit(); finishCelebration()')
}
function correctInChild(item, fromReport) {
  const saved = readStudy(storage).rounds.daily
  const id = questionId(item)
  daily.run(fromReport
    ? 'retryDaily(report.value.subjects.flatMap(s => s.wrongs).find(r => r.quizNo === quizOrder.value.length))'
    : 'retryDaily(previousWrong.value)')
  daily.hidePage()
  const query = Object.fromEntries(new URL(daily.urls.pop(), 'http://localhost').searchParams)
  assert.deepEqual(query, { mode: 'retry', id, from: 'daily' })
  const child = quizPage()
  child.loadPage(query)
  child.showPage()
  assert.equal(child.run('fromDaily.value'), true)
  assert.equal(child.run('current.value'), item, '打开这一题的原题')
  answer(child, true)
  assert.equal(child.run('phase.value'), 'report')
  child.unmountPage()
  daily.showPage()
  assert.deepEqual(readStudy(storage).rounds.daily, saved, '重做不覆盖首答成绩和题序')
  assert.equal(daily.run('isCorrected(records.value.at(-1))'), true)
  assert.equal(readQuizWrongs(storage).find(r => r.id === id).corrected, true)
}
answer(daily, false)
assert.equal(daily.run('previousWrong.value.quizNo'), 1)
daily.run("draft.value = '草稿'; selected.value = 'B'; changeHandwriting([[{x: 12, y: 34}]])")
correctInChild(order[0], false)
assert.equal(daily.run('current.value'), order[1])
assert.equal(daily.run('draft.value'), '草稿')
assert.equal(daily.run('selected.value'), 'B')
assert.equal(daily.run('handwriting.value[0][0].x'), 12)
daily.run('retryDaily(previousWrong.value)')
assert.equal(daily.urls.length, 0, '已订正不重复跳转')
for (let i = 1; i < order.length; i++) answer(daily, i < order.length - 1)
assert.equal(daily.run('phase.value'), 'report')
assert.equal(daily.run('report.value.wrongCount'), 2)
correctInChild(order.at(-1), true)
assert.equal(daily.run('phase.value'), 'report')
assert.equal(daily.run('report.value.totalScore'), (order.length - 2) * 5)
assert.equal(daily.run('records.value.length'), order.length)
assert.equal(readStudy(storage).history.filter(item => item.text.includes('每日小练')).length, 1)
const restored = quizPage()
restored.loadPage({ mode: 'daily' })
restored.showPage()
assert.equal(restored.run('correctedIds.value.size'), 2)
assert.equal(restored.run('report.value.wrongCount'), 2, '重新查看成绩仍使用首答')
console.log('通过：每日小练上一题重做、当前草稿与笔迹保留、最后一题报告订正、重进后订正状态和首答分数。')
