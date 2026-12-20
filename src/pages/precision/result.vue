<template>
  <z-paging :refresher-enabled="false" :loading-more-enabled="false" :auto="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar title="诊断结果" :border="false" status-bar left-icon="left" background-color="var(--theme-bg)" color="var(--theme-ink)" @clickLeft="goBack" />
    </template>
    <view class="sheet result">
      <view v-if="!store.diagnostic?.finished" class="card">
        <text class="title">先完成数学拓展诊断</text>
        <view class="muted">诊断完成后，这里会显示学习路径和章节掌握度。</view>
      </view>
      <template v-else>
        <view class="card summary">
          <text class="eyebrow">数学拓展 · 时间与周长</text>
          <view class="row">
            <text class="headline">答对 {{ correct }} / {{ store.diagnostic.answers.length }} 题</text>
            <text v-if="result.weakPoints.length" class="status is-weak">{{ result.weakPoints.length }} 个薄弱点</text>
          </view>
          <view class="muted info">{{ summary }}</view>
        </view>
        <view class="detail">
          <view v-if="tasks.length" class="card path">
            <view class="row">
              <text class="title">学习路径</text>
              <text class="muted">已完成 {{ completed }} / {{ total }} 项</text>
            </view>
            <view class="meter">
              <view class="meter__bar" :style="{ width: total ? (completed / total * 100) + '%' : '0%' }" />
            </view>
            <view v-for="(task, index) in tasks" :key="task.id" class="step" :class="{ active: task.id === current?.id }" @click="task.id === current?.id && openTask(task)">
              <text class="number">{{ index + 1 }}</text>
              <view class="name">
                <view>{{ task.title }}</view>
                <text v-if="task.source === '降级'" class="muted">基础巩固</text>
                <text v-else-if="task.source === '回练'" class="muted">错题回练</text>
              </view>
              <text class="status" :class="statusTone(task.status)">{{ task.status }}{{ task.id === current?.id ? ' ›' : '' }}</text>
            </view>
          </view>
          <view class="card">
            <text class="title">当前章节掌握度</text>
            <radar-chart :axes="result.radarAxes" />
            <text v-if="result.radarAxes.length < 3" class="muted">已测章节少于 3 个</text>
            <view v-for="item in result.weakPoints" :key="item.id" class="row weak">
              <text>{{ item.name }}</text>
              <text class="status is-weak">薄弱 · {{ Math.round(item.mastery * 100) }}%</text>
            </view>
            <view v-if="!result.weakPoints.length" class="muted info">目前没有发现薄弱点。</view>
          </view>
        </view>
      </template>
    </view>
    <template #bottom>
      <view class="bottom-bar">
        <button v-if="current" class="primary" @click="openTask(current)">继续 · {{ current.title }}</button>
        <button v-else-if="result.weakPoints.length" class="primary" @click="goWrongs">去错题库巩固</button>
        <button v-else class="primary" @click="goToday">返回今日学</button>
      </view>
    </template>
  </z-paging>
</template>

<script setup>
import { computed } from 'vue'
import { useLearningStore } from '@/store/learning.js'
import { statusTone } from '@/status-tone.js'
import { goBack, openTask } from './navigation.js'

const store = useLearningStore()
const result = computed(() => store.resultCards)
const tasks = computed(() => store.todayTasks)
const current = computed(() => store.currentTask)
const correct = computed(() => store.diagnostic?.answers.filter((answer) => answer.correct).length || 0)
const total = computed(() => tasks.value.filter((task) => task.status !== '已跳过').length)
const completed = computed(() => tasks.value.filter((task) => task.status === '已完成').length)
const summary = computed(() => {
  if (current.value) return `下一步，学习「${current.value.title}」。每完成一组练习，学习路径会随作答表现调整。`
  if (result.value.weakPoints.length) return '本次任务已完成。错题库保留了需要继续巩固的题目。'
  return tasks.value.length ? '所有任务已完成，可以回到今日学选择新的练习。' : '这次没有需要补学的内容，可以回到今日学选择新的练习。'
})
function goWrongs() {
  uni.switchTab({ url: '/pages/mine/wrongs' })
}
function goToday() {
  uni.switchTab({ url: '/pages/today/index' })
}
</script>

<style scoped>
.result { max-width: 920px; margin: 0 auto; }
.headline { font-size: 21px; font-weight: 700; }
.info { margin-top: 8px; }
.step { display: flex; align-items: center; gap: 10px; margin-top: 12px; padding: 4px 0; }
.number { width: 26px; height: 26px; line-height: 26px; text-align: center; border-radius: 50%; background: var(--theme-tint); color: var(--theme-muted); flex-shrink: 0; font-size: 13px; }
.name { flex: 1; min-width: 0; }
.active { cursor: pointer; }
.active .number { background: var(--theme-primary); color: #fff; }
.active .name { color: var(--theme-ink); font-weight: 600; }
.weak { padding: 12px 0; border-top: 1px solid var(--theme-border); }
@media (max-width: 355px) {
  .headline { font-size: 18px; }
  .detail .card:last-child { padding-inline: 3px; }
  .detail .card:last-child .title, .weak { margin-inline: 10px; }
}
@media (min-width: 760px) {
  .detail { display: flex; margin: 0 16px; gap: 12px; align-items: flex-start; }
  .detail .card { flex: 1; margin: 12px 0 0; }
}
</style>
