<template>
  <z-paging :auto="false" :loading-more-enabled="false" :refresher-enabled="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar title="学习记录" :border="false" status-bar left-icon="left" background-color="var(--theme-bg)" color="var(--theme-ink)" @clickLeft="goBack" />
    </template>
    <view class="sheet">
      <view class="muted learner">{{ student?.name }} · {{ classLabel }}</view>
      <view v-if="summary.records.length" class="card">
        <view v-for="record in summary.records" :key="record.id" class="record">
          <view class="record__dot" />
          <view>{{ record.text }}<view v-if="record.at" class="muted">{{ formatDate(record.at) }}</view></view>
        </view>
      </view>
      <yd-empet v-else text="完成练习或互动课后，记录会出现在这里" />
    </view>
  </z-paging>
</template>

<script setup>
import { useStudySummary } from '@/store/summary.js'
import { student, classLabel } from '@/domain/student.js'
import { goBack } from '@/pages/precision/navigation.js'

const { summary } = useStudySummary()
function formatDate(at) {
  const d = new Date(at)
  const time = [d.getHours(), d.getMinutes()].map(n => String(n).padStart(2, '0')).join(':')
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${time}`
}
</script>

<style scoped>
.learner { padding: 12px 18px 0; }
</style>
