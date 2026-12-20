<template>
  <z-paging :refresher-enabled="false" :loading-more-enabled="false" :auto="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar :title="view.title || '微课'" :border="false" status-bar left-icon="left" background-color="var(--theme-bg)" color="var(--theme-ink)" @clickLeft="goBack" />
    </template>
    <view class="sheet player">
      <view v-if="errorMessage" class="card">{{ errorMessage }}</view>
      <view v-else-if="view.done" class="card">
        <text class="eyebrow">数学拓展 · 已学完</text>
        <text class="title">{{ view.title }} · 要点回顾</text>
        <view class="recap" v-for="step in view.recap" :key="step.id">
          <view>{{ step.text }}</view>
          <view v-if="step.feedback" class="feedback">{{ step.feedback }}</view>
        </view>
      </view>
      <view v-else class="card">
        <view class="row">
          <text class="status is-doing">{{ view.kind === '必答' ? '动手答一答' : '知识讲解' }}</text>
          <text class="muted">{{ view.durationText }} · 第 {{ view.nodeIndex }} / {{ view.nodeCount }} 步</text>
        </view>
        <view class="meter">
          <view class="meter__bar" :style="{ width: meterWidth(view.nodeIndex, view.nodeCount) }" />
        </view>
        <view class="title question">{{ view.text }}</view>
        <worked-example v-if="view.kind === '讲解' && view.nodeIndex === 1" :point="view.kpId" />
        <view
          v-for="(option, index) in view.options"
          :key="option.id"
          class="option"
          :class="{ 'option--on': option.id === selectedId }"
          @click="choose(option)"
        >
          <text class="option__key">{{ optionKey(index) }}</text>
          <text class="option__text">{{ option.text }}</text>
        </view>
        <view v-if="view.feedback" class="feedback">{{ view.feedback }}</view>
      </view>
    </view>
    <template #bottom>
      <view class="bottom-bar">
        <button v-if="errorMessage" class="primary" @click="goBack">返回</button>
        <button v-else-if="view.done" class="primary" @click="goPractice">{{ view.practiceNodeId ? '去做练习' : '练 3 题巩固一下' }}</button>
        <button v-else class="primary" :loading="loading" :disabled="loading || !view.canNext" @click="next">{{ view.nodeIndex === view.nodeCount ? '完成学习' : '继续' }}</button>
      </view>
    </template>
  </z-paging>
</template>

<script setup>
// 微课 id
import { onLoad } from '@dcloudio/uni-app'
// 微课播放进度
import { useLearningStore } from '@/store/learning.js'
import { goBack, openTask } from '../precision/navigation.js'
import WorkedExample from './worked-example.vue'
import { ref } from 'vue'

const store = useLearningStore()
const lessonId = ref('')
const errorMessage = ref('')
const loading = ref(false)
const selectedId = ref('')
const view = ref({
  title: '',
  durationText: '',
  nodeIndex: 1,
  nodeCount: 1,
  kind: '',
  text: '',
  options: [],
  feedback: '',
  canNext: false,
  done: false,
  practiceNodeId: ''
})

/** 进度条宽度。总步数为 0 时不画进度。 */
function meterWidth(done, total) {
  if (!total) {
    return '0%'
  }
  return `${(done / total) * 100}%`
}

/** 选项序号，按顺序标 A、B、C。 */
function optionKey(index) {
  return 'ABCDEFGH'[index] || String(index + 1)
}

/** 读取当前节点。 */
function loadView() {
  view.value = store.readLesson(lessonId.value)
}

/** 必答节点提交后才允许继续。讲解节点可以直接继续。 */
function choose(option) {
  if (view.value.kind !== '必答' || view.value.feedback) {
    return
  }
  selectedId.value = option.id
  loading.value = true
  try {
    store.submitLesson({ lessonId: lessonId.value, optionId: option.id })
    loadView()
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  } finally {
    loading.value = false
  }
}

/** 进入下一步。未答的必答节点过不去。 */
function next() {
  loading.value = true
  try {
    store.advanceLesson(lessonId.value)
    selectedId.value = ''
    loadView()
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  } finally {
    loading.value = false
  }
}

/** 微课结束后进入这 3 道练习。 */
function goPractice() {
  try {
    // 从课程目录自主学习时也能开始同知识点练习，已有进度则继续。
    const id = store.openPractice(view.value.kpId, '课后')
    openTask({ type: '练习', id }, true)
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}

onLoad((query) => {
  lessonId.value = query.lessonId || ''
  try {
    loadView()
  } catch (error) {
    errorMessage.value = error.message
  }
})
</script>

<style scoped>
.player { max-width: 760px; margin: 0 auto; }
.recap { padding-top: 14px; border-top: 1px solid var(--theme-border); margin-top: 14px; }
.feedback {
  margin-top: 12px;
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--theme-tint);
  color: var(--theme-ink);
  line-height: 1.5;
}
</style>
