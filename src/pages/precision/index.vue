<template>
  <z-paging :refresher-enabled="false" :loading-more-enabled="false" :auto="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar title="精准学" :border="false" status-bar left-icon="left" background-color="var(--theme-bg)" color="var(--theme-ink)" @clickLeft="goBack" />
    </template>
    <view class="sheet study">
      <view class="card overview">
        <text class="eyebrow">数学拓展 · 时间与周长</text>
        <view class="row">
          <text class="headline">{{ headline }}</text>
          <text v-if="progress" class="status is-doing">{{ progress }}</text>
        </view>
        <view class="muted intro">{{ description }}</view>
        <button v-if="current" class="primary" @click="openTask(current)">{{ actionText }}</button>
        <button v-else class="primary" @click="showReport">查看诊断结果</button>
        <view v-if="finished && current" class="link report" @click="showReport">查看诊断结果和学习路径</view>
      </view>
      <view class="row section">
        <text class="title">章节掌握度</text>
        <text class="link" @click="openLessons">全部互动课 ›</text>
      </view>
      <view class="chapters">
        <view v-for="chapter in store.chapterCards" :key="chapter.id" class="card">
          <view class="row">
            <text class="title">{{ chapter.name }}</text>
            <text class="status" :class="statusTone(chapter.status)">{{ chapter.status }}</text>
          </view>
          <view v-if="chapter.mastery != null" class="row score">
            <view class="mastery-track">
              <view class="mastery-track__bar" :class="statusTone(chapter.status)" :style="{ width: percentage(chapter.mastery) }" />
            </view>
            <text class="muted">{{ percentage(chapter.mastery) }}</text>
          </view>
        </view>
      </view>
    </view>
  </z-paging>
</template>

<script setup>
import { computed } from 'vue'
import { useLearningStore } from '@/store/learning.js'
import { statusTone } from '@/status-tone.js'
import { goBack, openTask } from './navigation.js'

const store = useLearningStore()
const finished = computed(() => store.diagnostic?.finished)
const current = computed(() => store.currentTask)
const progress = computed(() => {
  if (!store.diagnostic) return ''
  if (!finished.value) return `已答 ${store.diagnostic.answers.length} 题`
  const total = store.todayTasks.filter((task) => task.status !== '已跳过').length
  const done = store.todayTasks.filter((task) => task.status === '已完成').length
  return total ? `${done} / ${total} 项` : ''
})
const headline = computed(() => {
  if (!finished.value) return '找出需要多练的知识点'
  return current.value?.title || '本次学习任务已完成'
})
const description = computed(() => {
  if (!finished.value) return '先做 6 道小题，最多加测到 10 道。根据作答情况安排互动课和巩固练习。'
  if (!current.value) return '可以查看最新掌握情况，或在互动课里复习。'
  return current.value.type === '微课' ? '边学边答，掌握解题方法再练习。' : '用 3 道题检验这一知识点，做完后更新学习路径。'
})
const actionText = computed(() => {
  if (!finished.value) return store.diagnostic ? '继续诊断' : '开始诊断'
  return current.value?.type === '微课' ? '进入互动课' : '继续练习'
})

function percentage(value) {
  return `${Math.round(value * 100)}%`
}
function showReport() {
  uni.navigateTo({ url: '/pages/precision/result' })
}
function openLessons() {
  uni.navigateTo({ url: '/pages/lesson/index' })
}
</script>

<style scoped>
.study { max-width: 860px; margin: 0 auto; }
.overview { padding: 20px; }
.headline { font-size: 21px; font-weight: 700; }
.intro { margin: 8px 0 16px; }
.report { padding-top: 14px; text-align: center; }
.section { margin: 22px 16px 2px; }
.score { margin-top: 12px; }
.score .mastery-track { margin-top: 0; flex: 1; }
@media (min-width: 680px) {
  .chapters { display: grid; grid-template-columns: 1fr 1fr; margin: 0 16px; gap: 12px; padding-top: 12px; }
  .chapters .card { margin: 0; }
}
</style>
