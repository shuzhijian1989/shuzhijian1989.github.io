<template>
  <view class="home">
    <view class="row welcome">
      <view class="hello">
        <image src="/static/study/sun.svg" />
        <view class="greeting">
          <view class="greeting-name">{{ student?.name || '同学' }}，你好！</view>
          <view class="greeting-class">{{ classLabel }}</view>
        </view>
      </view>
      <text class="date">{{ dateText }}</text>
    </view>
    <view class="dashboard">
      <view class="hero">
        <button class="buddy" aria-label="机器人小屋，闯关喂小芽" @click="open('/pages/robot/index')">
          <image class="spark star-left" src="/static/robot/star.svg" mode="aspectFit" />
          <image class="spark star-right" src="/static/robot/star.svg" mode="aspectFit" />
          <image class="buddy-art" :src="portrait(growth(robot.energy).pose)" mode="aspectFit" />
          <view class="buddy-label"><image src="/static/robot/star.svg" />{{ robot.stars }} · 喂小芽 <uni-icons type="right" color="var(--theme-primary)" size="12" /></view>
        </button>
        <view class="hero-copy">
          <view class="tag"><uni-icons type="star-filled" size="14" color="var(--theme-primary)" /> 今日推荐</view>
          <view class="hero-title">每日小练</view>
          <view class="hero-info">{{ dailyInfo }}</view>
          <button class="start" @click="openQuiz('daily')">{{ dailyLabel }} <uni-icons type="arrowthinright" color="#fff" size="21" /></button>
        </view>
      </view>

      <view class="panel week-panel">
        <week-progress :summary="summary" link />
      </view>

      <view class="panel plan">
        <view class="row">
          <text class="title">学习计划</text>
          <button class="more" @click="open('/pages/mine/records')">学习记录 <uni-icons type="right" color="var(--theme-primary)" size="14" /></button>
        </view>
        <view v-for="entry in plan" :key="entry.key" class="task" @click="entry.action()">
          <view class="task-mark" :class="entry.key"><image :src="asset(entry.key)" mode="aspectFit" /></view>
          <view class="task-content">
            <view class="task-name">{{ entry.name }}</view>
            <view class="description">{{ entry.description }}</view>
          </view>
          <button class="task-btn">{{ entry.label }}</button>
        </view>
      </view>

      <view class="panel toolbox">
        <text class="title">学习工具</text>
        <button class="picture-link" @click="open('/pages/english/index')">
          <image src="/static/english/cat.webp" mode="aspectFit" />
          <view class="picture-label">
            <view>看图学英语</view>
            <view class="picture-note">认字母 · 猜单词 · 学短语</view>
          </view>
          <view class="play"><uni-icons type="right" size="16" color="#965021" /></view>
        </button>
        <view class="tools">
          <button v-for="tool in tools" :key="tool.key" class="tool" :class="tool.key" @click="open(tool.url)">
            <image :src="asset(tool.key)" mode="aspectFit" />
            <text>{{ tool.name }}</text>
          </button>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { dailyTotal, dayStart } from '@/domain/study.js'
import { growth, portrait, robotState } from '@/domain/robot.js'
import { classLabel, gradeName, student } from '@/domain/student.js'
import { useStudySummary } from '@/store/summary.js'
import { openTask } from '@/pages/precision/navigation.js'

const { summary, daily, midterm, store, now, study } = useStudySummary()
const robot = computed(() => robotState(study.value.robot))
const tools = [
  { key: 'lesson', name: '互动课', url: '/pages/lesson/index' },
  { key: 'teacher', name: '问老师', url: '/pages/tutor/index' },
  { key: 'paper', name: '期中试卷', url: '/pages/mine/paper' },
  { key: 'report', name: '掌握度', url: '/pages/mine/report' }
]
const dateText = computed(() => {
  const d = new Date(now.value)
  return `${d.getMonth() + 1}月${d.getDate()}日  星期${'日一二三四五六'[d.getDay()]}`
})
const dailyDone = computed(() => daily.value?.finished && daily.value.order.length === dailyTotal && dayStart(daily.value.at) === dayStart(now.value))
const dailyLabel = computed(() => dailyDone.value ? '查看成绩' : daily.value && !daily.value.finished ? '继续练习' : '开始练习')
const dailyInfo = computed(() => {
  if (dailyDone.value) return `已完成 ${daily.value.order.length} 题 · 答对 ${daily.value.records.filter(r => r.result.correct).length} 题`
  if (daily.value && !daily.value.finished) return `已答 ${daily.value.records.length} / ${daily.value.order.length} 题 · 接着练吧`
  return `语文、数学、英语 · ${dailyTotal} 题`
})

const plan = computed(() => {
  const task = store.currentTask
  const diagnostic = store.diagnostic
  const count = summary.value.wrongs.pending
  const exam = midterm.value
  return [
    {
      key: 'book', name: '同步题库',
      description: gradeName.value + '上 · 语文、数学、英语',
      label: '选考点', action: () => open('/pages/mine/textbook')
    },
    {
      key: 'precision', name: '数学精准学',
      description: !diagnostic ? '时间与周长 · 先测再学' : !diagnostic.finished
        ? `已答 ${diagnostic.answers.length} 题 · 继续诊断` : task ? task.title : '学习计划已完成',
      label: !diagnostic ? '去诊断' : !task ? '看结果' : '继续学',
      action: () => !diagnostic ? open('/pages/precision/index') : task ? openTask(task) : open('/pages/precision/result')
    },
    {
      key: 'exam', name: '期中练习',
      description: !exam ? gradeName.value + '语文、数学各 20 题' : exam.finished
        ? `上次得分 ${exam.records.reduce((sum, r) => sum + r.score, 0)} / 200` : `已答 ${exam.records.length} / 40 题`,
      label: exam ? exam.finished ? '看成绩' : '继续练' : '去练习',
      action: () => openQuiz('midterm')
    },
    {
      key: 'review', name: '错题订正',
      description: count ? `${count} 道待订正 · 回顾易错点` : summary.value.wrongs.total ? '已全部订正，试试同类题' : '做错的题会自动收录',
      label: count ? '去订正' : '错题库',
      action: () => uni.switchTab({ url: '/pages/mine/wrongs' })
    }
  ]
})

function asset(key) {
  return `/static/study/${key}.svg`
}
function open(url) {
  uni.navigateTo({ url })
}
function openQuiz(mode) {
  const fresh = mode === 'daily' && daily.value?.finished && !dailyDone.value
  open(`/pages/today/quiz?mode=${mode}${fresh ? '&fresh=1' : ''}`)
}
</script>

<style scoped>
.home { max-width: 1100px; margin: auto; padding: calc(24px + var(--status-bar-height)) 28px 28px; }
.welcome { padding: 4px 0 22px; }
.hello, .start, .more, .tag, .task, .task-mark, .tool { display: flex; align-items: center; }
.hello { gap: 10px; font-size: 24px; font-weight: 700; color: var(--theme-ink); }
.hello image { width: 34px; height: 34px; flex-shrink: 0; }
.hello, .greeting { min-width: 0; }
.greeting-name, .greeting-class { white-space: nowrap; text-overflow: ellipsis; overflow: hidden; }
.greeting-class { font-size: 14px; color: var(--theme-muted); font-weight: 400; }
.date { font-size: 15px; color: var(--theme-muted); white-space: pre; }
.dashboard { display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(310px, 1fr); gap: 20px; }
.panel { padding: 22px 24px; background: white; border: 1px solid var(--theme-border); border-radius: 22px; box-shadow: 0 5px 16px rgba(36, 75, 57, .035); }
.hero {
  position: relative; overflow: hidden; border-radius: 24px;
  background: radial-gradient(ellipse 60% 140% at 13% 10%, var(--theme-soft) 5%, transparent 100%),
    linear-gradient(112deg, var(--theme-end), var(--theme-hero) 95%);
}
.hero::before, .hero::after { position: absolute; content: ''; width: 88%; height: 56%; bottom: -36%; background: rgba(255,255,255,.24); border-radius: 50%; transform: rotate(-11deg); right: -19%; }
.hero::after { height: 85%; bottom: -70%; left: -30%; transform: rotate(9deg); }
.hero-copy { position: relative; z-index: 1; width: 57%; padding: 29px 0 28px 36px; box-sizing: border-box; }
.tag { background: rgba(255,255,255,.7); width: max-content; padding: 4px 11px; color: var(--theme-primary); border-radius: 20px; font-size: 13px; font-weight: 600; gap: 4px; }
.hero-title { font-size: 38px; color: var(--theme-ink); line-height: 1.35; margin: 12px 0 4px; font-weight: 800; letter-spacing: 1px; }
.hero-info { font-size: 16px; color: var(--theme-ink); line-height: 1.6; }
.buddy { display: flex; flex-direction: column; align-items: center; justify-content: center; position: absolute; z-index: 2; width: 45%; height: 96%; right: 1%; top: 1%; padding: 0; margin: 0; background: transparent; }
.buddy-art { width: 100%; height: calc(100% - 32px); }
.buddy::before { position: absolute; content: ''; width: 100%; height: 92%; top: 0; background: radial-gradient(ellipse,#eefff6ab,transparent 68%); }
.spark { position: absolute; height: 12%; }
.star-left { width: 10%; left: 14%; top: 48%; transform: rotate(-13deg); }
.star-right { width: 8%; right: 16%; top: 14%; transform: rotate(17deg); }
.buddy-label { display: flex; align-items: center; justify-content: center; gap: 4px; padding: 1px 10px; line-height: 26px; color: var(--theme-primary); background: #ffffffec; border-radius: 22px; font-weight: 600; font-size: 13px; box-shadow: 0 3px 7px var(--theme-shadow); }
.buddy-label image { width: 17px; height: 17px; }
.start { background: var(--theme-primary); color: #fff; margin: 24px 0 0; width: fit-content; height: 48px; font-weight: 600; gap: 18px; border-radius: 16px; padding: 0 22px; box-shadow: 0 6px 12px var(--theme-shadow); }
.plan { padding-bottom: 8px; }
.more { margin: 0; gap: 2px; padding: 0; background: transparent; line-height: 28px; color: var(--theme-primary); font-size: 14px; }
.task { gap: 14px; min-height: 74px; cursor: pointer; }
.task + .task { border-top: 1px solid var(--theme-border); }
.task-mark { justify-content: center; width: 54px; height: 54px; border-radius: 17px; flex-shrink: 0; }
.task-mark image { width: 36px; height: 36px; }
.precision, .lesson { background: var(--theme-soft); }
.exam, .report { background: #edf5ff; }
.review, .paper { background: #fff5e5; }
.teacher, .book { background: #f3f0ff; }
.task-content { flex: 1; }
.task-name { font-size: 17px; font-weight: 600; }
.description { font-size: 14px; color: var(--theme-muted); margin-top: 3px; }
.task-btn { margin: 0; line-height: 38px; font-size: 15px; font-weight: 600; color: var(--theme-primary); background: var(--theme-soft); padding: 0 18px; border-radius: 14px; }
.toolbox { display: flex; flex-direction: column; gap: 16px; }
.picture-link { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 12px; background: linear-gradient(105deg, #fff3d2, #ffe5bd); border-radius: 16px; text-align: left; }
.picture-link image { width: 54px; height: 58px; mix-blend-mode: multiply; }
.picture-label { flex: 1; font-weight: 700; font-size: 17px; color: #613719; line-height: 1.5; }
.picture-note { font-size: 13px; color: #83511c; font-weight: 400; }
.play { width: 29px; height: 29px; background: #ffffffb8; border-radius: 50%; display: grid; place-items: center; }
.tools { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; flex: 1; }
.tool { flex-direction: column; gap: 7px; justify-content: center; border-radius: 16px; margin: 0; padding: 10px 0; color: var(--theme-ink); font-size: 16px; font-weight: 600; line-height: 1.5; }
.tool image { width: 43px; height: 43px; }
@media (hover:hover) {
  .tool:hover, .task:hover .task-btn, .start:hover { filter: brightness(.96); }
}
@media (max-width: 950px) {
  .home { padding-inline: 18px; }
  .dashboard { gap: 14px; }
  .hero-copy { padding-left: 22px; }
  .panel { padding: 18px; }
  .plan { padding-bottom: 4px; }
  .hero-title { font-size: 32px; }
  .hero-info { font-size: 14px; }
  .task { gap: 10px; }
}
@media (max-width: 760px) {
  .home { max-width: 560px; padding: calc(16px + var(--status-bar-height)) 14px 20px; }
  .welcome { padding-bottom: 16px; gap: 6px; }
  .hello { gap: 6px; font-size: 19px; }
  .hello image { width: 26px; height: 26px; }
  .date, .description { font-size: 13px; }
  .dashboard { display: flex; flex-direction: column; gap: 12px; }
  .hero { border-radius: 20px; }
  .hero-copy { padding: 18px 0 18px 18px; width: 55%; }
  .hero-title { font-size: 27px; margin: 6px 0 2px; }
  .hero-info { font-size: 13px; }
  .tag { font-size: 12px; padding: 2px 8px; }
  .buddy { width: 45%; right: 1%; }
  .start { height: 42px; margin-top: 14px; gap: 10px; padding: 0 16px; font-size: 15px; border-radius: 14px; }
  .panel { padding: 16px; border-radius: 18px; }
  .plan { padding-bottom: 4px; order: 2; }
  .week-panel { order: 3; }
  .toolbox { order: 1; padding: 10px; gap: 10px; }
  .toolbox .title { display: none; }
  .tools { grid-template-columns: repeat(4,1fr); gap: 0; }
  .tool { font-size: 14px; padding: 2px 0; gap: 5px; background: transparent; }
  .tool image { width: 37px; height: 37px; }
  .task { min-height: 78px; }
  .task-mark { width: 42px; height: 42px; border-radius: 13px; }
  .task-mark image { width: 30px; height: 30px; }
  .task-name { font-size: 16px; }
  .task-btn { padding: 0 12px; font-size: 14px; }
}
@media (max-width: 360px) {
  .hello { font-size: 17px; }
  .date, .hero-info { font-size: 12px; }
  .hero-copy { width: 57%; }
  .task { gap: 7px; }
  .task-btn { padding: 0 8px; }
}
</style>
