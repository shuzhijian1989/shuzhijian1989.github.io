<template>
  <z-paging ref="paging" :refresher-enabled="false" :loading-more-enabled="false" :auto="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar :title="roundNames[mode]" :border="false" status-bar left-icon="left" background-color="var(--theme-bg)" color="#1c2430" @clickLeft="goBack" />
    </template>
    <view v-if="errorText" class="sheet">
      <view class="card">{{ errorText }}<button class="ghost next" @click="goBack">返回</button></view>
    </view>
    <view v-else-if="phase === 'ready'" class="sheet">
      <view class="card intro">
        <image src="/static/study/exam.svg" mode="aspectFit" class="exam-icon" />
        <view class="title">{{ gradeName }}上册期中练习</view>
        <view class="muted">{{ student?.name }} · {{ classLabel }}</view>
        <view class="rule">从 {{ currentBank().exam.length }} 道题中随机抽取 40 道，语文和数学各 20 道。每题 5 分，满分 200 分。</view>
        <view class="muted">每答完一题就保存进度，离开后可以接着做。</view>
        <button class="primary next" @click="start">开始</button>
      </view>
    </view>
    <view v-else class="sheet">
      <view v-if="previousWrong && isCorrected(previousWrong)" class="card feedback-card feedback-ok">
        上一题已订正，继续做第 {{ index + 1 }} 题吧！
      </view>
      <view v-else-if="lastResult && (phase === 'quiz' || mode === 'retry')" class="card feedback-card" :class="lastResult.correct ? 'feedback-ok' : 'feedback-miss'">
        <view class="row">
          <text>{{ phase === 'quiz' ? '上一题' : '本题' }} · {{ lastResult.correct ? '答对啦' : '再看看解法' }}</text>
          <text>{{ lastResult.score }} / 5 分</text>
        </view>
        <view v-if="lastResult.correct">{{ lastResult.comment }}</view>
        <template v-else>
          <view>参考答案　{{ lastResult.answer }}</view>
          <view>{{ lastResult.explain }}</view>
          <view v-if="lastResult.note">{{ lastResult.note }}</view>
        </template>
        <view v-if="lastResult.recognizedText">手写识别　{{ lastResult.recognizedText }}</view>
        <button v-if="previousWrong" class="ghost retry-button" @click="retryDaily(previousWrong)">返回上一题重做</button>
      </view>
      <view v-if="phase === 'quiz'" class="card">
        <view v-if="fromDaily" class="muted retry-note">订正后会更新错题库，每日小练保留第一次的得分。</view>
        <view class="row">
          <text class="status is-doing">{{ current.subject }} · {{ current.type }}</text>
          <text class="muted">第 {{ index + 1 }} / {{ quizOrder.length }} 题</text>
        </view>
        <view class="meter"><view class="meter__bar" :style="{ width: (index + 1) * 100 / quizOrder.length + '%' }" /></view>
        <view v-if="current.unit" class="muted ask">{{ current.unit }} · {{ current.module }}</view>
        <view v-if="current.picture" class="picture">{{ current.picture }}</view>
        <view class="title question">{{ current.stem }}</view>
        <view v-if="current.options">
          <view v-for="option in current.options" :key="option.key" class="option" :class="{ 'option--on': option.key === selected }" @click="selected = option.key">
            <text class="option__key">{{ option.key }}</text>
            <text class="option__text">{{ option.text }}</text>
          </view>
        </view>
        <HandwritingBoard v-else :key="index" v-model="draft" :local-enabled="supportsLocalHandwriting(current)" @change="changeHandwriting" @typing="typedAnswer" />
        <view v-if="needsRecognitionCheck" class="verify">笔迹有点模糊，识别为「{{ draft }}」。请核对输入框，改好后确认提交，也可以清空重写。</view>
        <view v-if="current.grade === 'apply'" class="muted ask">请写出列式和答语。</view>
        <view v-if="current.grade === 'write'" class="muted ask">请写一句完整的话。</view>
        <button v-if="mode !== 'midterm' && hint" class="hint-btn" @click="showHint = !showHint">
          <uni-icons type="help" size="18" color="var(--theme-primary)" /> {{ showHint ? '收起提示' : '给点提示' }}
        </button>
        <view v-if="showHint" class="hint">{{ hint }}</view>
      </view>
      <template v-else>
        <view class="card intro">
          <text class="title">{{ mode === 'retry' ? (wrongCount ? '再试一次吧' : '订正成功') : '成绩报告' }}</text>
          <view class="muted">{{ student?.name }} · {{ classLabel }}</view>
          <view class="score">{{ report.totalScore }} <text class="muted">/ {{ quizOrder.length * 5 }} 分</text></view>
          <view>共 {{ quizOrder.length }} 题，答对 {{ quizOrder.length - wrongCount }} 题</view>
          <view v-if="mode !== 'retry'" class="summary">{{ report.summary }}</view>
          <button v-if="mode === 'daily'" class="robot-link" @click="openRobot">
            <image src="/static/robot/star.svg" />{{ earned ? '本组获得 ' + earned + ' 颗星 · 去喂小芽' : '去机器人小屋喂小芽' }}
            <uni-icons type="right" color="#83511c" size="15" />
          </button>
          <view v-if="mode === 'curriculum'" class="actions next">
            <button class="ghost" @click="goBack">{{ fromLesson ? '返回互动课' : '返回题库' }}</button>
            <button v-if="wrongCount" class="primary" @click="openWrongs">查看错题</button>
          </view>
          <view v-else-if="mode === 'daily' || mode === 'midterm'" class="actions next">
            <button v-if="wrongCount" class="primary" @click="openWrongs">查看错题</button>
            <button class="ghost" @click="start">再练一组</button>
          </view>
          <view v-else class="actions next">
            <button class="ghost" @click="goBack">{{ fromDaily ? '返回每日小练' : '返回' }}</button>
            <button v-if="wrongCount" class="primary" @click="start">再练一次</button>
            <button v-else-if="!fromDaily && canSimilar" class="primary" @click="practiceSimilar">举一反三</button>
          </view>
        </view>
        <template v-if="mode !== 'retry'">
          <view v-for="subject in report.subjects" :key="subject.name" class="card">
            <view class="row">
              <text class="title">{{ subject.name }}</text>
              <text class="link">{{ subject.score }} / {{ subject.full }} 分</text>
            </view>
            <view class="muted ask">{{ subject.weak.length ? '建议巩固　' + subject.weak.join('、') : '全部答对了！' }}</view>
            <view v-for="item in subject.wrongs" :key="item.no" class="wrong">
              <view v-if="quizOrder[item.quizNo - 1].picture">{{ quizOrder[item.quizNo - 1].picture }}</view>
              <view>第 {{ item.quizNo }} 题 · {{ item.stem }}</view>
              <view class="muted">你的答案　{{ item.input }}</view>
              <view>参考答案　{{ item.answer }}</view>
              <view class="muted">{{ item.reason }}</view>
              <template v-if="mode === 'daily'">
                <text v-if="isCorrected(item)" class="status is-done">已订正</text>
                <button v-else class="ghost retry-button" @click="retryDaily(item)">重做第 {{ item.quizNo }} 题</button>
              </template>
            </view>
            <template v-if="mode === 'curriculum'">
              <view v-for="item in correctPoints" :key="item.no" class="wrong">
                <view>第 {{ item.quizNo }} 题 · {{ item.topic }}</view>
                <view class="muted">{{ item.result.explain }}</view>
              </view>
            </template>
          </view>
          <view v-if="mode === 'midterm' || wrongCount" class="card">
            <view class="title">下一步建议</view>
            <view v-for="tip in report.suggestions" :key="tip" class="ask">{{ tip }}</view>
          </view>
        </template>
      </template>
    </view>
    <template #bottom>
      <view v-if="phase === 'quiz'" class="bottom-bar">
        <button class="primary" :loading="submitting" :disabled="submitting || celebrating" @click="submit()">{{ needsRecognitionCheck ? '确认提交' : '提交' }}</button>
      </view>
    </template>
  </z-paging>
  <view v-if="celebrating" class="fireworks-mask" role="status" aria-live="polite" @touchmove.stop.prevent @click.stop>
    <view v-for="(burst, burstIndex) in fireworks" :key="burstIndex" class="fireworks-burst"
      :style="{ left: burst.left, top: burst.top, '--burst-delay': burst.delay, '--burst-color': burst.color }">
      <view v-for="ray in 16" :key="ray" class="fireworks-ray" :style="{ transform: `rotate(${ray * 22.5}deg)` }">
        <view class="fireworks-spark" />
      </view>
    </view>
    <view class="fireworks-message">
      <text class="fireworks-title">答对啦！</text>
      <text class="fireworks-praise">{{ lastResult.comment }}</text>
      <text class="fireworks-next">{{ index === quizOrder.length - 1 ? '马上看看成绩吧' : '马上进入下一题' }}</text>
    </view>
  </view>

</template>

<script setup>
// 页面参数由 onLoad 读取，不透传到题卡或烟花遮罩。
defineOptions({ inheritAttrs: false })
import { buildQuizReport, gradeQuizAnswer, quizHint } from '@/domain/midterm-quiz.js'
import { currentBank } from '@/domain/question-bank.js'
import { student, classLabel, gradeName } from '@/domain/student.js'
import { computed, ref, watch, onBeforeUnmount } from 'vue'
import { onLoad, onHide, onShow } from '@dcloudio/uni-app'
import HandwritingBoard from '@/components/handwriting-board/handwriting-board.vue'
import { saveQuizWrong, readQuizWrongs, isSimilarQuizQuestion } from '@/domain/quiz-wrongs.js'
import { readStudy, savedRound, roundNames, startRound, saveAnswer, questionId } from '@/domain/study.js'
import { goBack, openRobot } from '@/pages/precision/navigation.js'
import { recognizeHandwriting, supportsLocalHandwriting } from '@/domain/handwriting.js'

const paging = ref(null)
const mode = ref('midterm')
const sourceId = ref('')
const showHint = ref(false)
const errorText = ref('')
const phase = ref('ready')
const index = ref(0)
const draft = ref('')
const handwriting = ref([])
const needsRecognitionCheck = ref(false)
const recognizedDraft = ref(false)
watch(index, () => { handwriting.value = []; needsRecognitionCheck.value = false; recognizedDraft.value = false })
const selected = ref('')
const submitting = ref(false)
const lastResult = ref(null)
const earned = ref(0)
const records = ref([])
const quizOrder = ref([])
const celebrating = ref(false)
let celebrationTimer = null
const fireworks = [
  { left: '25%', top: '32%', delay: '0s', color: '#ffd166' },
  { left: '78%', top: '28%', delay: '0.35s', color: '#83e8dc' },
  { left: '52%', top: '62%', delay: '0.7s', color: '#ffa8d6' }
]

function clearCelebration() {
  if (celebrationTimer !== null) clearTimeout(celebrationTimer)
  celebrationTimer = null
  celebrating.value = false
}

/** 定时结束和离开页面都可能触发，只进入下一题一次。 */
function finishCelebration() {
  if (!celebrating.value) return
  clearCelebration()
  goNext()
}

function celebrate() {
  celebrating.value = true
  celebrationTimer = setTimeout(finishCelebration, 2400)
}

onHide(finishCelebration)
onBeforeUnmount(clearCelebration)

/** 当前这一题。顺序在开始时打乱，提交过的题只占一个位置。 */
const current = computed(() => quizOrder.value[index.value])

/** 全部题目批完后的成绩。 */
const report = computed(() => buildQuizReport(records.value))

const hint = computed(() => current.value.hint || quizHint(current.value.topic))
const canSimilar = computed(() => mode.value === 'retry' && currentBank().questionBank.some(q => isSimilarQuizQuestion(current.value, q)))
const wrongCount = computed(() => report.value.wrongCount)
const correctPoints = computed(() => records.value.filter(r => r.result.correct && r.pointId))

// 订正另开单题页，保留当前题的画板、输入和首答记录。返回时只更新已订正标识。
const fromDaily = ref(false)
const fromLesson = ref(false)
const correctedIds = ref(new Set())
const previousWrong = computed(() => mode.value === 'daily' && phase.value === 'quiz' && !lastResult.value?.correct
  ? records.value.at(-1) : null)

function isCorrected(record) {
  return correctedIds.value.has(questionId(record))
}

function retryDaily(record) {
  if (mode.value !== 'daily' || !record || record.score >= record.full || isCorrected(record)) return
  uni.navigateTo({ url: `/pages/today/quiz?mode=retry&id=${encodeURIComponent(questionId(record))}&from=daily` })
}

onShow(() => {
  if (mode.value !== 'daily' || !records.value.length) return
  try {
    const corrected = new Set(readQuizWrongs().filter(item => item.corrected).map(item => item.id))
    correctedIds.value = new Set(records.value.map(questionId).filter(id => corrected.has(id)))
  } catch {
    uni.showToast({ title: '暂时无法读取订正记录', icon: 'none' })
  }
})

function openWrongs() {
  uni.switchTab({ url: '/pages/mine/wrongs' })
}

function practiceSimilar() {
  mode.value = 'similar'
  start()
}

onLoad(query => {
  mode.value = Object.keys(roundNames).includes(query.mode) ? query.mode : 'midterm'
  fromDaily.value = mode.value === 'retry' && query.from === 'daily'
  fromLesson.value = mode.value === 'curriculum' && query.from === 'lesson'
  try {
    sourceId.value = decodeURIComponent(query.id || '')
  } catch {
    errorText.value = '无法识别练习编号，请返回重新选择'
    return
  }
  const round = savedRound(readStudy(), mode.value, sourceId.value)
  if (round && (!round.finished || query.fresh !== '1')) {
    quizOrder.value = round.order
    records.value = round.records
    index.value = Math.min(round.records.length, round.order.length - 1)
    phase.value = round.finished ? 'report' : 'quiz'
    lastResult.value = round.records.at(-1)?.result || null
    earned.value = round.starsEarned || 0
  } else if (mode.value !== 'midterm') start()
})

/** 提交后进入下一题；最后一题提交后显示成绩报告。 */
function goNext() {
  showHint.value = false
  paging.value?.scrollToTop(false)
  if (index.value >= quizOrder.value.length - 1) {
    phase.value = 'report'
    return
  }
  index.value += 1
}

/** 从准备页进入第 1 题。 */
function start() {
  clearCelebration()
  handwriting.value = []
  needsRecognitionCheck.value = false
  recognizedDraft.value = false
  try {
    quizOrder.value = startRound(mode.value, sourceId.value, readStudy(), readQuizWrongs())
  } catch (error) {
    errorText.value = error.message
    return
  }
  paging.value?.scrollToTop(false)
  showHint.value = false
  phase.value = 'quiz'
  index.value = 0
  draft.value = ''
  selected.value = ''
  lastResult.value = null
  earned.value = 0
  records.value = []
  correctedIds.value.clear()
}

/** 选择题用选项，其余题用输入框。 */
function answerText() {
  if (current.value.options) {
    return selected.value
  }
  return draft.value
}

/** 笔迹更改后，先前识别的文字作废，防止清空或重写后提交旧答案。 */
function changeHandwriting(strokes) {
  handwriting.value = strokes
  if (recognizedDraft.value) draft.value = ''
  recognizedDraft.value = false
  needsRecognitionCheck.value = false
}

function typedAnswer() {
  recognizedDraft.value = false
  needsRecognitionCheck.value = false
}

/** 提交当前答案。先识别笔迹，再用同一套文字评分规则计分。 */
function submit() {
  if (submitting.value || celebrating.value || phase.value !== 'quiz') return
  submitting.value = true
  try {
    let input = answerText()
    const handwritten = !current.value.options && !input.trim() && handwriting.value.length > 0
    if (handwritten) {
      if (!supportsLocalHandwriting(current.value)) throw new Error('请在输入框填写答案，可用手机输入法手写')
      const recognition = recognizeHandwriting(handwriting.value)
      draft.value = recognition.text
      recognizedDraft.value = true
      if (recognition.uncertain) {
        needsRecognitionCheck.value = true
        return
      }
      input = recognition.text
    }
    const result = gradeQuizAnswer(current.value, input)
    if (recognizedDraft.value) result.recognizedText = input
    const reason = result.note || result.explain
    const record = {
      subject: current.value.subject,
      no: current.value.no,
      quizNo: index.value + 1,
      type: current.value.type,
      stem: current.value.stem,
      topic: current.value.topic,
      pointId: current.value.pointId,
      input,
      handwriting: handwriting.value.map(stroke => stroke.map(point => ({ ...point }))),
      answer: result.answer,
      score: result.score,
      full: current.value.score,
      reason,
      result
    }
    records.value.push(record)
    try {
      earned.value = saveAnswer(mode.value, quizOrder.value, records.value, { scopeId: sourceId.value })
      saveQuizWrong(record)
    } catch {
      uni.showToast({ title: '本机存储不足或异常，本题未完整保存', icon: 'none' })
    }
    lastResult.value = result
    needsRecognitionCheck.value = false
    recognizedDraft.value = false
    handwriting.value = []
    draft.value = ''
    selected.value = ''
    if (result.correct) celebrate()
    else goNext()
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.fireworks-mask {
  position: fixed;
  inset: 0;
  z-index: 20000;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: radial-gradient(ellipse at center, rgba(23, 57, 73, .94), rgba(8, 19, 39, .97));
  touch-action: none;
}
.fireworks-burst { position: absolute; width: 0; height: 0; color: var(--burst-color); }
.fireworks-ray { position: absolute; width: 0; height: 0; }
.fireworks-spark {
  position: absolute;
  left: -3px;
  top: -6px;
  width: 6px;
  height: 12px;
  border-radius: 50%;
  background: currentColor;
  box-shadow: 0 0 10px currentColor, 0 16px 3px currentColor;
  opacity: 0;
  animation: fireworks-bloom 1.5s ease-out var(--burst-delay) both;
}
.fireworks-message { position: relative; z-index: 1; padding: 24px; text-align: center; color: #fff; }
.fireworks-title { display: block; font-size: 42px; font-weight: 700; color: #ffe59b; }
.fireworks-praise { display: block; margin-top: 16px; font-size: 20px; line-height: 1.6; }
.fireworks-next { display: block; margin-top: 14px; font-size: 14px; color: #d9e9f5; }
@keyframes fireworks-bloom {
  0% { opacity: 0; transform: translateY(0) scale(.3); }
  12% { opacity: 1; }
  65% { opacity: 1; }
  100% { opacity: 0; transform: translateY(-145px) scale(.3); }
}
@media (prefers-reduced-motion: reduce) {
  .fireworks-spark { animation: none; opacity: .7; transform: translateY(-90px); box-shadow: none; }
}

.sheet { max-width: 760px; }
.intro { text-align: center; padding: 26px 20px; }
.robot-link { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 0 6px; margin-top: 14px; background: #fff3d2; color: #83511c; font-size: 15px; border-radius: 14px; }
.robot-link image { width: 21px; height: 21px; }
.exam-icon { display: block; width: 62px; height: 62px; margin: 0 auto 16px; }
.intro .title { font-size: 21px; }
.rule, .summary { margin: 12px auto; line-height: 1.8; text-align: left; }
.next { margin-top: 20px; }
.picture, .ask, .hint-btn { margin-top: 12px; }
.feedback-card { line-height: 1.6; }
.feedback-card .row { font-weight: 600; }
.retry-button { margin-top: 12px; }
.retry-note { margin-bottom: 12px; }
.feedback-ok { color: #1f6f5b; background: #eaf8ef; }
.hint { color: var(--theme-ink); background: var(--theme-soft); }
.feedback-miss, .verify { color: #865212; background: #fff7eb; border-color: #f6e6c8; }
.hint-btn { display: flex; align-items: center; gap: 5px; background: transparent; color: var(--theme-primary); font-size: 15px; line-height: 40px; padding: 0; width: fit-content; margin-left: 0; }
.hint, .verify { padding: 12px; border-radius: 12px; line-height: 1.65; }
.score { font-size: 38px; color: var(--theme-primary); font-weight: 700; margin: 12px auto; }
.wrong { margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--theme-border); line-height: 1.8; }
</style>
