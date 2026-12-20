<template>
  <z-paging :refresher-enabled="false" :loading-more-enabled="false" :auto="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar title="家长学情" :border="false" status-bar left-icon="left" background-color="var(--theme-bg)" color="var(--theme-ink)" @clickLeft="goBack" />
    </template>
    <view class="sheet">
      <view class="card">
        <view class="learner">{{ student?.name }} · {{ classLabel }}</view>
        <week-progress :summary="summary" />
        <view class="note muted">今天已答 {{ summary.today.count }} 题，答对 {{ summary.today.correct }} 题。近七天统计语文、数学、英语和数学拓展的作答，含重练。看图英语每轮每张卡只计第一次选择，其他练习满分计为答对。</view>
      </view>
      <view class="card">
        <view class="row">
          <text class="title">错题订正</text>
          <text class="link">{{ summary.wrongs.pending }} 题待订正</text>
        </view>
        <template v-if="summary.wrongs.total">
          <view class="meter"><view class="meter__bar" :style="{ width: correctionRate }" /></view>
          <view class="muted note">累计收录 {{ summary.wrongs.total }} 题，已订正 {{ summary.wrongs.corrected }} 题，订正率 {{ correctionRate }}。</view>
        </template>
        <view v-else class="muted note">暂时没有错题。</view>
      </view>
      <view class="card">
        <view class="title">{{ gradeName }}上册 · 同步题库</view>
        <view v-for="item in coverage" :key="item.name" class="row detail">
          <text>{{ item.name }}</text>
          <text class="muted">已练 {{ item.done }} / {{ item.total }} 个考点</text>
        </view>
        <view class="note muted">每个考点的配套题提交一次即计入，重复作答不累加。</view>
      </view>
      <view class="card">
        <view class="title">练习进度与待订正考点</view>
        <view v-for="row in rounds" :key="row.mode" class="row detail">
          <text>{{ row.name }}</text>
          <text class="muted">{{ row.result }}</text>
        </view>
        <view v-if="summary.topics.length" class="muted note">按待订正题数排列，建议先复习{{ summary.topics[0].topic }}。</view>
        <view v-for="item in summary.topics" :key="item.subject + item.topic" class="row detail">
          <text>{{ item.subject }} · {{ item.topic }}</text>
          <text class="status is-weak">{{ item.count }} 题</text>
        </view>
      </view>
      <view class="card">
        <view class="title">数学拓展 · 薄弱知识点</view>
        <view v-for="item in store.resultCards.weakPoints" :key="item.id" class="row detail">
          <text>{{ item.name }}</text>
          <text class="status is-weak">掌握度 {{ Math.round(item.mastery * 100) }}%</text>
        </view>
        <view v-if="!store.resultCards.weakPoints.length" class="muted note">{{ store.attempts.length ? '已测内容暂无薄弱项。' : '还没有数学拓展作答记录。' }}</view>
      </view>
      <view class="card">
        <view class="row">
          <text class="title">最近完成</text>
          <text class="link" @click="openRecords">全部记录 ›</text>
        </view>
        <view v-for="row in summary.records.slice(0, 5)" :key="row.id" class="record">
          <view class="record__dot" />{{ row.text }}
        </view>
        <view v-if="!summary.records.length" class="muted note">还没有完成记录。</view>
      </view>
    </view>
  </z-paging>
</template>

<script setup>
import { computed } from 'vue'
import { useStudySummary } from '@/store/summary.js'
import { roundNames } from '@/domain/study.js'
import { currentBank } from '@/domain/question-bank.js'
import { student, gradeName, classLabel } from '@/domain/student.js'
import { goBack } from '@/pages/precision/navigation.js'

const { summary, store, daily, midterm, study } = useStudySummary()
const coverage = computed(() => currentBank().books.map(b => ({
  name: b.subject, total: b.questions.length,
  done: b.questions.filter(q => study.value.pointResults?.[q.pointId] !== undefined).length
})))
const correctionRate = computed(() => {
  const { corrected, total } = summary.value.wrongs
  return total ? Math.round(corrected * 100 / total) + '%' : ''
})
const rounds = computed(() => [describe('daily', daily.value), describe('midterm', midterm.value)])

function describe(mode, round) {
  let result = '未开始'
  if (round) {
    result = round.finished
      ? `最近得分 ${round.records.reduce((sum, r) => sum + r.score, 0)} / ${round.order.length * 5}`
      : `已答 ${round.records.length} / ${round.order.length} 题`
  }
  return { mode, name: roundNames[mode], result }
}

function openRecords() {
  uni.navigateTo({ url: '/pages/mine/records' })
}
</script>

<style scoped>
.learner { color: var(--theme-ink); margin-bottom: 12px; font-weight: 600; }
.note { margin-top: 12px; line-height: 1.7; }
.detail { margin-top: 12px; }
.meter { height: 8px; }
</style>
