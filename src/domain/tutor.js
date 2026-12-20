/** 问老师只使用本地题库。引导与提示不展示答案，学生主动看解析才会揭示结果。 */
import { getItem, getVariant, getKnowledgePoint, knowledgePoints, items, matchItemByText } from './content.js'

/** 问老师的题卡只展示题干和知识点。 */
export function tutorQuestion(itemId) {
  if (!itemId) return null
  const item = getItem(itemId)
  return {
    id: item.id,
    stem: item.stem,
    topic: getKnowledgePoint(item.kpId).name,
    isVariant: item.role === 'variant',
    stepCount: item.steps.length
  }
}

export const tutorExamples = knowledgePoints.map(point => {
  const example = items.find(item => item.kpId === point.id && item.role === 'bank' && item.level === 3)
  return tutorQuestion(example?.id)
}).filter(Boolean)

/** 最终结果是否出现在一句话里。 */
export function containsAnswer(text, answerText) {
  if (answerText == null || answerText === '') {
    return false
  }
  const source = String(text).replace(/\s/g, '')
  const answer = String(answerText).replace(/\s/g, '')
  const escaped = answer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(^|[^0-9])${escaped}([^0-9]|$)`).test(source)
}

/** 只核对题库支持的算式，不执行用户输入。纯加法允许交换加数的顺序。 */
function normalizeStep(text) {
  return text.replace(/\s/g, '').replace(/[×＊xX]/g, '*').replace(/[－−]/g, '-')
    .replace(/（/g, '(').replace(/）/g, ')').replace(/＋/g, '+').replace(/＝/g, '=')
    .replace(/(\d)(?:小时|分钟|厘米|时|分|秒)/g, '$1')
}

function canonicalFormula(text) {
  return /^\d+(?:\+\d+)+$/.test(text) ? text.split('+').sort().join('+') : text
}

/** 逐条匹配完整算式，避免把「12×60」当作「2×60」，或把试算里的数字当答案。 */
function judgeFormula(text, item) {
  const parts = normalizeStep(text).match(/[\d+\-*/=().]+/g) || []
  const keys = item.keySteps.map(canonicalFormula)
  for (const part of parts) {
    const [formula, ...results] = part.replace(/\.$/, '').split('=')
    if (!keys.includes(canonicalFormula(formula))) continue
    const correct = results.length === 1 && results[0] === item.answerText
    return correct ? 'mastered' : 'method_ok_calc_wrong'
  }
  return null
}

export function judgeUtterance(text, item) {
  const raw = String(text || '').trim()
  if (/不是这道|拍错|认错了|换一道|换一题|换题/.test(raw)) return 'mismatch'
  if (/提示|不知道|不会|忘了|没学过|不记得/.test(raw)) return 'dont_know'
  // “我不想看答案”等否定或转述不触发解析。
  const request = raw.replace(/[。？?!！\s]/g, '')
  if (/^(?:请|我想|给我|我想看)?(?:分步解析|一步一步讲)(?:吧|一下|好吗)?$/.test(request)) return 'request_steps'
  if (/^(?:请|我想|直接|我要|让我|请直接)?(?:看答案|看解析|告诉我答案|给我答案|看完整解析|完整解析)(?:吧|好吗|可以吗)?$/.test(request)) return 'request_solution'
  if (/^(我)?(会了|懂了|知道了|明白了)[了呀啊吧。.!！\s]*$/.test(raw)) return 'claim_only'
  if (!item) return 'off_topic'
  return judgeFormula(raw, item) || (/\d/.test(raw) ? 'wrong' : 'off_topic')
}

/** 统一检查预写的引导句和提示，避免无意带出最终结果。 */
function guide(text, item) {
  return {
    role: 'teacher',
    text: containsAnswer(text, item.answerText) ? '先用题目里的数列出算式，再算一算。' : text
  }
}

export function openBoundTutor(item) {
  return {
    state: '引导',
    itemId: item.id,
    originItemId: item.id,
    variantRecorded: false,
    solutionStep: 0,
    messages: [guide(item.guideQuestion, item)]
  }
}

export function openFreeTutor() {
  return {
    state: '初始',
    itemId: '',
    originItemId: '',
    variantRecorded: false,
    solutionStep: 0,
    messages: [{ role: 'teacher', text: '选一道例题，或把题库里的题目写在下面。我们一起想办法。' }]
  }
}

/** 原题之后只推荐一道同类题。变式做对或看完答案时才记一次作答。 */
function finishItem(tutor, item, solved) {
  if (solved) tutor.messages.push({ role: 'teacher', text: '列式和结果都对了！' })
  if (item.role === 'variant') {
    tutor.state = '结束'
    if (tutor.variantRecorded) return { tutor, variantAttempt: null }
    tutor.variantRecorded = true
    return {
      tutor,
      variantAttempt: { itemId: item.id, kpId: item.kpId, correct: solved, level: item.level }
    }
  }
  const variant = getVariant(item.kpId)
  if (!variant) {
    tutor.state = '结束'
    return { tutor, variantAttempt: null }
  }
  tutor.state = '变式'
  tutor.itemId = variant.id
  tutor.solutionStep = 0
  tutor.messages.push(guide(`换一道同类题试试。${variant.stem}写出完整的算式和结果吧。`, variant))
  return { tutor, variantAttempt: null }
}

/** 解析既可逐步查看，也可按学生明确要求一次讲完。 */
function explain(tutor, item, showAll) {
  const start = tutor.solutionStep || 0
  const end = showAll ? item.steps.length : start + 1
  const text = item.steps.slice(start, end).map((step, index) => `第 ${start + index + 1} 步　${step}`).join('\n')
  tutor.messages.push({ role: 'teacher', text })
  tutor.solutionStep = end
  tutor.state = '解析'
  return end === item.steps.length ? finishItem(tutor, item, false) : { tutor, variantAttempt: null }
}

export function sendTutor(tutor, text) {
  const item = tutor.itemId ? getItem(tutor.itemId) : null
  const label = judgeUtterance(text, item)
  if (label === 'mismatch') return { tutor: openFreeTutor(), variantAttempt: null }

  const next = {
    ...tutor,
    messages: tutor.messages.concat({ role: 'student', text })
  }
  if (!item || next.state === '结束') {
    const matched = matchItemByText(text)
    if (matched) {
      const bound = openBoundTutor(matched)
      bound.messages.unshift({ role: 'student', text })
      return { tutor: bound, variantAttempt: null }
    }
    next.messages.push({ role: 'teacher', text: '题库里没找到这道题。请写出完整的时间或周长题，也可以直接选例题。' })
    return { tutor: next, variantAttempt: null }
  }
  if (label === 'mastered') return finishItem(next, item, true)
  if (label === 'request_solution') return explain(next, item, true)
  if (label === 'request_steps' || (next.state === '解析' && text === '下一步')) {
    return explain(next, item, false)
  }

  let reply = '写下你的算式，记得用等号连上计算结果。'
  if (label === 'method_ok_calc_wrong') {
    reply = '列式对了，检查一下等号右边的结果吧。'
  } else if (label === 'wrong' || label === 'dont_know') {
    if (next.state === '提示' || next.state === '解析') {
      const formula = item.keySteps[0].replace('*', '×')
      reply = `把数代进去，${formula} = ？先算一算，再把完整的等式写给我。`
    } else {
      next.state = '提示'
      reply = `${item.firstHint}。试着把题目里的数代进去，列一个式子。`
    }
  }
  next.messages.push(guide(reply, item))
  return { tutor: next, variantAttempt: null }
}
