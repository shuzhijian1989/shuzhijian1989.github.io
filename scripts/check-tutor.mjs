import assert from 'node:assert/strict'
import { getItem, items, getVariant, knowledgePoints, matchItemByText } from '../src/domain/content.js'
import { containsAnswer, judgeUtterance, openBoundTutor, openFreeTutor, sendTutor, tutorExamples } from '../src/domain/tutor.js'
import { createInitialState, openTutorForItem, submitTutor } from '../src/domain/session.js'

assert.equal(tutorExamples.length, knowledgePoints.length)
assert.ok(tutorExamples.every(item => !item.isVariant && !item.answerText && !item.steps))
for (const item of items) {
  const isVariant = item.role === 'variant'
  if (!isVariant) {
    assert.equal(matchItemByText('请问' + item.stem)?.id, item.id)
    assert.equal(matchItemByText(item.matchKey)?.id, item.id)
    assert.equal(sendTutor(openFreeTutor(), item.stem).tutor.itemId, item.id)
  }
  for (const formula of item.keySteps) {
    assert.equal(judgeUtterance(`${formula}=${item.answerText}`, item), 'mastered', item.id)
  }

  // 连续答错或索取提示不能自动揭示答案或记变式分数。
  let tutor = openBoundTutor(item)
  for (const message of ['给我提示', '不知道', '0', '0', '别直接告诉我答案', '先不看答案']) {
    const result = sendTutor(tutor, message)
    assert.equal(result.variantAttempt, null)
    tutor = result.tutor
    assert.equal(tutor.state, '提示')
    assert.equal(containsAnswer(tutor.messages.at(-1).text, item.answerText), false, item.id)
  }

  // 逐步查看，最后一步才给结果。
  for (const message of ['分步解析', '下一步']) {
    const result = sendTutor(tutor, message)
    assert.equal(result.variantAttempt, null)
    tutor = result.tutor
    assert.equal(tutor.state, '解析')
    assert.equal(containsAnswer(tutor.messages.at(-1).text, item.answerText), false, item.id)
  }
  const final = sendTutor(tutor, '看答案')
  assert.ok(containsAnswer(final.tutor.messages.at(isVariant ? -1 : -2).text, item.answerText))
  if (isVariant) {
    assert.equal(final.tutor.state, '结束')
    assert.equal(final.variantAttempt.correct, false)
    assert.equal(sendTutor(final.tutor, '看答案').variantAttempt, null)
  } else {
    const variant = getVariant(item.kpId)
    assert.equal(final.tutor.itemId, variant.id)
    assert.equal(final.tutor.state, '变式')
    assert.equal(containsAnswer(final.tutor.messages.at(-1).text, variant.answerText), false)
  }
}

assert.equal(matchItemByText('2小时15分钟是多少分钟？').id, 'hm-2-15-4-bank')
assert.equal(matchItemByText('2时到5时').id, 'el-2-5-2-bank')
assert.equal(matchItemByText('2小时合多少秒？'), null)
assert.equal(matchItemByText('12时合多少分？'), null)
assert.equal(matchItemByText('从2时到8时，经过多少时？'), null)
assert.equal(matchItemByText('20道应用题'), null)
const hour = getItem('hm-2-0-3-bank')
for (const text of ['120', '12*60=120', '2*600=120', '2*60=110，120', '2*60=1200']) {
  assert.notEqual(judgeUtterance(text, hour), 'mastered', text)
}
const rect = getItem('rect-6-4-3-bank')
assert.equal(judgeUtterance('（4＋6）×2＝20厘米', rect), 'mastered')
assert.notEqual(judgeUtterance('6+4=20', rect), 'mastered')
assert.equal(judgeUtterance('5+4+3=12', getItem('peri-3-4-5-3-bank')), 'mastered')
assert.equal(getItem('peri-2-2-5-2-bank').answerText, '9')

let state = openTutorForItem(createInitialState(), hour.id)
state = submitTutor(state, '看解析')
assert.equal(state.attempts.length, 0)
state = submitTutor(state, '给我提示')
state = submitTutor(state, '60×9=540')
assert.equal(state.tutor.state, '结束')
assert.equal(state.attempts.length, 1)
assert.equal(state.attempts[0].correct, true)
state = submitTutor(state, '换一道题')
assert.equal(state.tutor.state, '初始')
state = submitTutor(state, hour.stem)
state = submitTutor(state, '2×60=120')
state = submitTutor(state, '看解析')
assert.equal(state.attempts.length, 2)
assert.equal(state.attempts[1].correct, false)
console.log('通过：问老师全题库匹配、提示防泄题、分步解析、算式校验、换题和变式只记录一次。')
