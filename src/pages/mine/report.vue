<template>
  <z-paging :auto="false" :loading-more-enabled="false" :refresher-enabled="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar title="数学拓展掌握度" :border="false" status-bar left-icon="left" background-color="var(--theme-bg)" color="var(--theme-ink)" @clickLeft="goBack" />
    </template>
    <view class="sheet">
      <view class="card">
        <view class="eyebrow">{{ student?.name }} · {{ classLabel }}</view>
        <view class="title">时间与周长</view>
        <view class="muted intro">掌握度由数学拓展的作答情况、题目难度和用时计算。连续一组 3 题全对，也会标为已掌握。</view>
        <button class="primary" @click="openPrecision">{{ store.diagnostic?.finished ? '查看学习路径' : '去精准学' }}</button>
      </view>
      <view v-for="chapter in store.chapterCards" :key="chapter.id" class="card">
        <view class="row">
          <text class="title">{{ chapter.name }}</text>
          <text class="status" :class="statusTone(chapter.status)">{{ chapter.status }}{{ chapter.mastery == null ? '' : ' · ' + percentage(chapter.mastery) }}</text>
        </view>
        <view v-if="chapter.mastery != null" class="mastery-track">
          <view class="mastery-track__bar" :class="statusTone(chapter.status)" :style="{ width: percentage(chapter.mastery) }" />
        </view>
      </view>
    </view>
  </z-paging>
</template>

<script setup>
import { useLearningStore } from '@/store/learning.js'
import { student, classLabel } from '@/domain/student.js'
import { statusTone } from '@/status-tone.js'
import { goBack } from '@/pages/precision/navigation.js'

const store = useLearningStore()
function percentage(value) {
  return Math.round(value * 100) + '%'
}
function openPrecision() {
  uni.navigateTo({ url: store.diagnostic?.finished ? '/pages/precision/result' : '/pages/precision/index' })
}
</script>

<style scoped>
.intro { margin: 8px 0 14px; }
</style>
