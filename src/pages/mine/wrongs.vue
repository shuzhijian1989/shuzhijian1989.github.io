<template>
  <z-paging :refresher-enabled="false" :loading-more-enabled="false" :auto="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar title="错题库" :border="false" status-bar background-color="var(--theme-bg)" color="var(--theme-ink)" />
    </template>
    <view class="sheet">
      <view v-if="loadError" class="card muted">暂时无法读取练习错题。请检查本机存储后再试。</view>
      <template v-if="quizWrongs.length || store.wrongGroups.length">
        <view class="card filters">
          <view class="subjects">
            <button v-for="name in subjects" :key="name" class="subject"
              :class="{ chosen: subject === name }" :aria-pressed="subject === name" @click="subject = name">{{ name }}</button>
          </view>
          <view class="states">
            <button v-for="tab in tabs" :key="tab.key" class="state"
              :class="{ selected: status === tab.key }" :aria-pressed="status === tab.key" @click="status = tab.key">
              {{ tab.label }} {{ counts[tab.key] }}
            </button>
          </view>
        </view>

        <view v-if="!counts[status]" class="card empty">
          <view class="title">{{ emptyText }}</view>
          <button class="ghost" @click="subject = subjects[0]; status = 'total'">查看全部错题</button>
        </view>

        <view class="wrong-list">
          <view v-for="group in shownGroups" :key="group.kpId" class="card">
            <view class="row">
              <text class="title">{{ group.kpName }}</text>
              <text class="muted">数学拓展 · 精准学</text>
            </view>
            <view v-for="item in group.items" :key="item.itemId" class="group-item">
              <view>{{ item.stem }}</view>
              <view class="row">
                <text class="status" :class="item.corrected ? 'is-done' : 'is-weak'">{{ item.corrected ? '已订正' : '待订正' }}</text>
                <button class="link flat" @click="askTeacher(item)">问老师</button>
              </view>
            </view>
            <view v-if="group.pending" class="muted tip">练习时一组 3 题全对，就能订正这一组错题。</view>
            <button class="primary" @click="practice(group)">练习这个知识点</button>
          </view>

          <view v-for="item in shownQuiz" :key="item.id" class="card">
            <view class="row">
              <text class="muted">{{ gradeName }}{{ item.subject }} · {{ item.topic }} · 错 {{ item.mistakes }} 次</text>
              <text class="status" :class="item.corrected ? 'is-done' : 'is-weak'">{{ item.corrected ? '已订正' : '待订正' }}</text>
            </view>
            <view v-if="item.question?.unit" class="muted prompt">{{ item.question.unit }} · {{ item.question.module }}</view>
            <view v-if="item.question?.picture" class="prompt">{{ item.question.picture }}</view>
            <view class="title prompt">{{ item.stem }}</view>
            <view v-if="item.question?.options" class="choices">
              <text v-for="option in item.question.options" :key="option.key">
                {{ option.key === option.text ? option.text : option.key + '. ' + option.text }}
              </text>
            </view>
            <button class="link flat" :aria-expanded="expanded === item.id" @click="expanded = expanded === item.id ? '' : item.id">
              {{ expanded === item.id ? '收起解析' : '查看解析' }}
              <uni-icons :type="expanded === item.id ? 'arrow-up' : 'arrow-down'" size="14" color="var(--theme-primary)" />
            </button>
            <view v-if="expanded === item.id" class="details">
              <view class="muted">上次错答 · {{ item.score }} / {{ item.full }} 分</view>
              <view>{{ item.input }}</view>
              <image v-if="item.handwriting?.length" :src="handwritingPreview(item.handwriting)" mode="widthFix" class="ink" />
              <view class="solution">参考答案　{{ item.answer }}</view>
              <view>{{ item.reason }}</view>
              <view v-if="item.result?.explain && item.result.explain !== item.reason">{{ item.result.explain }}</view>
            </view>
            <view v-if="item.question" class="actions">
              <button v-if="item.hasSimilar" class="ghost" @click="openQuiz(item, 'similar')">举一反三</button>
              <button class="primary" @click="openQuiz(item, 'retry')">{{ item.corrected ? '再练一次' : '订正原题' }}</button>
            </view>
          </view>
        </view>
      </template>
      <view v-else-if="!loadError" class="card empty">
        <view class="mark"><uni-icons type="compose" size="34" color="var(--theme-primary)" /></view>
        <view class="title">还没有错题</view>
        <view class="muted">做错的题会自动收在这里，方便你看解析、订正和练习同类题。</view>
        <button class="primary" @click="goToday">去今日学</button>
      </view>
    </view>
  </z-paging>
</template>

<script setup>
import { onShow } from '@dcloudio/uni-app'
import { computed, ref } from 'vue'
import { useLearningStore } from '@/store/learning.js'
import { currentBank } from '@/domain/question-bank.js'
import { gradeName } from '@/domain/student.js'
import { handwritingPreview, isSimilarQuizQuestion, quizWrongStats, readQuizWrongs } from '@/domain/quiz-wrongs.js'

const store = useLearningStore()
const subjects = ['全部学科', '语文', '数学', '英语']
const tabs = [
  { key: 'total', label: '全部' },
  { key: 'pending', label: '待订正' },
  { key: 'corrected', label: '已订正' }
]
const subject = ref(subjects[0])
const status = ref('total')
const expanded = ref('')
const quizWrongs = ref([])
const loadError = ref(false)

// 精准学只含数学，按题目数而非知识点组数统计。
const groups = computed(() => subject.value === subjects[0] || subject.value === '数学' ? store.wrongGroups : [])
const quiz = computed(() => quizWrongs.value.filter(item => subject.value === subjects[0] || subject.value === item.subject))
const counts = computed(() => quizWrongStats([...quiz.value, ...groups.value.flatMap(group => group.items)]))
const emptyText = computed(() => {
  if (!counts.value.total) return '这个学科还没有错题'
  return status.value === 'pending' ? '这些错题都订正好啦' : '还没有已订正的题'
})

function matchesStatus(item) {
  if (status.value === 'total') return true
  return status.value === 'pending' ? !item.corrected : item.corrected
}

const shownGroups = computed(() => groups.value
  .map(group => {
    const items = group.items.filter(matchesStatus)
    return { ...group, items, pending: items.some(item => !item.corrected) }
  })
  .filter(group => group.items.length))

const shownQuiz = computed(() => quiz.value.filter(matchesStatus).map(item => {
  // 根据固定题号还原图意和选项，兼容旧错题里没有这些字段的情况。
  const { questionBank } = currentBank()
  const question = questionBank.find(q => q.subject === item.subject && q.no === item.no)
  return { ...item, question, hasSimilar: question && questionBank.some(q => isSimilarQuizQuestion(question, q)) }
}))

onShow(() => {
  expanded.value = ''
  try {
    quizWrongs.value = readQuizWrongs()
    loadError.value = false
  } catch {
    quizWrongs.value = []
    loadError.value = true
  }
})

function openQuiz(item, mode) {
  uni.navigateTo({ url: `/pages/today/quiz?mode=${mode}&id=${encodeURIComponent(item.id)}` })
}

function practice(group) {
  try {
    const nodeId = store.openWrong(group.kpId)
    uni.navigateTo({ url: `/pages/precision/practice?nodeId=${encodeURIComponent(nodeId)}` })
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}

function askTeacher(item) {
  try {
    store.openTutor(item.itemId)
    uni.navigateTo({ url: '/pages/tutor/index' })
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}

function goToday() {
  uni.switchTab({ url: '/pages/today/index' })
}
</script>

<style scoped>
.filters { padding-bottom: 0; }
.subjects, .states { display: flex; }
.subjects { gap: 6px; }
.subject, .state, .flat {
  height: auto;
  margin: 0;
  padding: 0;
  background: transparent;
  border-radius: 0;
  font-size: 14px;
  line-height: 42px;
}
.subject { flex: 1; line-height: 38px; border-radius: 12px; color: var(--theme-muted); background: var(--theme-tint); }
.subject:first-child { flex: 1.4; }
.subject.chosen { background: var(--theme-primary); color: white; font-weight: 600; }
.states { margin-top: 6px; }
.state { flex: 1; line-height: 46px; color: var(--theme-muted); border-bottom: 3px solid transparent; }
.state.selected { border-color: var(--theme-primary); color: var(--theme-ink); font-weight: 600; }
.flat { display: flex; align-items: center; gap: 4px; width: max-content; color: var(--theme-ink); }
.wrong-list { overflow-wrap: anywhere; }
.wrong-list .card { min-width: 0; }
.prompt { margin-top: 12px; }
.choices { display: flex; flex-wrap: wrap; gap: 4px 18px; margin-top: 8px; }
.details { padding: 12px; margin-bottom: 12px; border-radius: 12px; background: var(--theme-tint); line-height: 1.65; }
.ink { display: block; width: 100%; max-width: 320px; margin-top: 8px; background: #fff; border-radius: 10px; }
.solution { margin-top: 10px; color: var(--theme-ink); font-weight: 600; }
.group-item { border-top: 1px solid var(--theme-border); margin-top: 10px; padding-top: 12px; }
.group-item + .group-item { margin-top: 0; }
.tip { margin: 4px 0 12px; }
.empty { padding: 32px 20px; text-align: center; }
.empty .muted { max-width: 26em; margin: 8px auto 0; }
.empty button { max-width: 240px; margin: 20px auto 0; }
.mark {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  background: var(--theme-soft);
  border-radius: 22px;
}
@media (min-width: 760px) {
  .wrong-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 16px; align-items: start; margin: 0 16px; }
  .wrong-list .card { margin-inline: 0; }
}
</style>
