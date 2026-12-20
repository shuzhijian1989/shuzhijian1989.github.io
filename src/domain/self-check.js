/**
 * 领域规则自检。不启动页面。
 */
import { items } from './content.js'
import { containsAnswer, judgeUtterance, openBoundTutor, sendTutor } from './tutor.js'
import { difficultyOf, masteryScore, masteryStatus } from './mastery.js'
import {
  advanceLesson, createInitialState, lessonView, openPractice, openTutorForItem, openWrongPractice,
  practiceView, restoreState, startDiagnostic, submitDiagnosticAnswer, submitLessonChoice, submitPracticeAnswer,
  submitTutor, todayView, wrongView
} from './session.js'

/** 断言失败就停下。 */
function assert(condition, message) {
  if (!condition) {
    throw new Error(message)
  }
}

/** 引导和提示不能带最终结果，解析步骤必须带结果。 */
function assertItems() {
  items.forEach((item) => {
    assert(!containsAnswer(item.guideQuestion, item.answerText), `${item.id} 引导泄题`)
    assert(!containsAnswer(item.firstHint, item.answerText), `${item.id} 提示泄题`)
    assert(item.steps.some((step) => containsAnswer(step, item.answerText)), `${item.id} 解析没有结果`)
  })
}

/** 文档里的掌握度例子。 */
function assertMastery() {
  const medium = { level: 3, expectedSeconds: 40 }
  const correct = masteryScore([{ ...medium, correct: true, seconds: 30 }])
  assert(correct === 1, '正常答对应该是 1')
  assert(masteryStatus(correct, false) === '已掌握', '正常答对应该已掌握')
  const wrong = masteryScore([{ ...medium, correct: false, seconds: 30 }])
  assert(wrong === 0, '答错应该是 0')
  assert(masteryStatus(wrong, false) === '薄弱', '答错应该薄弱')
  const fast = masteryScore([{ ...medium, correct: true, seconds: 10 }])
  assert(Math.abs(fast - 0.7) < 0.001, '过快答对应该是 0.7')
  assert(masteryStatus(fast, false) === '学习中', '过快答对应该学习中')
  assert(difficultyOf(3) === 0.6, '3 档难度应该是 0.6')
  assert(masteryScore([]) == null, '未作答不能算出 0')
}

/** 把诊断全部答错，确认会生成微课和练习。 */
function answerAllWrong(state) {
  let current = startDiagnostic(state)
  assert(current.diagnostic.queue.length >= 5 && current.diagnostic.queue.length <= 10, '诊断题量应在 5 到 10')
  while (!current.diagnostic.finished) {
    const question = current.diagnostic.queue[current.diagnostic.cursor]
    const item = items.find((row) => row.id === question.itemId)
    const wrongOption = item.options.find((option) => option.id !== item.answerOptionId)
    current = submitDiagnosticAnswer(current, { optionId: wrongOption.id, seconds: 30 })
  }
  return current
}

/** 路径、降级和问老师泄题。 */
function assertFlow() {
  const learned = answerAllWrong(createInitialState())
  const tasks = todayView(learned).tasks
  assert(tasks.some((task) => task.type === '微课'), '答错后应该有微课')
  const practice = tasks.find((task) => task.type === '练习')
  assert(practice, '答错后应该有练习')
  let state = learned
  let guard = 0
  while (practiceView(state, practice.id).finished !== true && guard < 3) {
    const view = practiceView(state, practice.id)
    const item = items.find((row) => row.id === view.itemId)
    const wrongOption = item.options.find((option) => option.id !== item.answerOptionId)
    state = submitPracticeAnswer(state, { nodeId: practice.id, optionId: wrongOption.id, seconds: 30 })
    guard += 1
  }
  const finished = practiceView(state, practice.id)
  assert(finished.finished === true, '3 题后练习应结束')
  assert(finished.resultText.includes('低于 60%'), '全错应该降级')
  const hour = items.find((item) => item.id === 'hm-2-0-3-bank')
  let tutorState = createInitialState()
  tutorState = submitTutor({ ...tutorState, tutor: openBoundTutor(hour) }, '不知道')
  const hinted = tutorState.tutor.messages[tutorState.tutor.messages.length - 1].text
  assert(tutorState.tutor.state === '提示', '不知道后应进入提示')
  assert(!containsAnswer(hinted, hour.answerText), '提示不能出现最终结果')
  tutorState = submitTutor(tutorState, '2*60=120')
  assert(tutorState.tutor.state === '变式', '做对后应进入变式')
  const variantText = tutorState.tutor.messages[tutorState.tutor.messages.length - 1].text
  assert(!containsAnswer(variantText, '540'), '变式不能出现变式答案')
  assert(judgeUtterance('我会了', hour) === 'claim_only', '只说会了不能算掌握')
  assert(judgeUtterance('120', hour) === 'wrong', '只报数字不能算掌握')
}

function finishLesson(state, lessonId) {
  let next = advanceLesson(state, lessonId)
  const view = lessonView(next, lessonId)
  assert(!view.canNext, '互动课不可跳过必答')
  next = submitLessonChoice(next, { lessonId, optionId: view.options[0].id })
  next = advanceLesson(advanceLesson(next, lessonId), lessonId)
  assert(lessonView(next, lessonId).done, '互动课完成后应可回顾')
  return next
}

function finishPractice(state, nodeId, allCorrect) {
  let next = state
  const used = new Set()
  const positions = new Set()
  for (let i = 0; i < 3; i++) {
    const view = practiceView(next, nodeId)
    assert(!view.finished && !used.has(view.itemId), '每组应该有三道不同的题')
    used.add(view.itemId)
    const item = items.find((row) => row.id === view.itemId)
    positions.add(view.options.findIndex(option => option.id === item.answerOptionId))
    const option = item.options.find((o) => (o.id === item.answerOptionId) === allCorrect)
    next = submitPracticeAnswer(next, { nodeId, optionId: option.id, seconds: 30 })
  }
  assert(positions.size > 1 && !positions.has(-1), '不能总靠选同一个位置做对整组练习')
  return next
}

function assertPathAndReview() {
  const lessonId = 'lesson-kp-hm'
  const early = finishLesson(createInitialState(), lessonId)
  const diagnosed = answerAllWrong(early)
  assert(diagnosed.wrongs.length === diagnosed.diagnostic.answers.length, '诊断错题应收录')
  assert(diagnosed.attempts.every((attempt) => Number.isFinite(attempt.at)), '作答需要时间戳')
  assert(diagnosed.records.every((record) => Number.isFinite(record.at)), '完成记录需要时间戳')
  const active = (state) => todayView(state).tasks.filter((task) => task.status === '进行中')
  assert(active(diagnosed)[0].id === lessonView(diagnosed, lessonId).practiceNodeId, '先学后测不应卡在学过的微课')

  let state = diagnosed
  for (let index = 0; index < 8; index++) {
    const opened = openWrongPractice(state, 'kp-hm')
    assert(active(opened.state).length === 1 && active(opened.state)[0].id === opened.nodeId, '回练时只激活当前组')
    state = finishPractice(opened.state, opened.nodeId, index === 7)
    assert(new Set(state.pathNodes.map((node) => node.id)).size === state.pathNodes.length, '题目复用时任务 id 仍须唯一')
  }
  const corrected = wrongView(state).groups.find((group) => group.kpId === 'kp-hm')
  assert(corrected.items.length && corrected.items.every((item) => item.corrected), '三题全对保留原错题并标记已巩固')
  assert(state.wrongs.some((item) => item.kpId !== 'kp-hm' && !item.corrected), '其他知识点不受影响')

  const before = openPractice(early, 'kp-hm', '课后')
  const combined = answerAllWrong(before.state)
  assert(combined.pathNodes.some((node) => node.kpId !== 'kp-hm'), '自主练习不能阻止诊断生成其余路径')
  const legacy = restoreState({ ...diagnosed, wrongs: [], records: [{ id: '1', text: '完成首次诊断' }] })
  assert(legacy.wrongs.length === diagnosed.wrongs.length && !legacy.records[0].at, '旧存档回填诊断错题，不捏造时间')

  const variant = items.find((item) => item.kpId === 'kp-hm' && item.role === 'variant')
  let tutor = submitTutor(openTutorForItem(createInitialState(), variant.id), '看解析')
  assert(tutor.wrongs.length === 1 && !tutor.wrongs[0].corrected, '变式看解析进入错题库')
  tutor = submitTutor(openTutorForItem(tutor, variant.id), `${variant.keySteps[0]}=${variant.answerText}`)
  assert(tutor.wrongs.length === 1 && tutor.wrongs[0].corrected, '再次答对同一变式应标记订正')
}

assertItems()
assertMastery()
assertFlow()
assertPathAndReview()
console.log('domain ok')
