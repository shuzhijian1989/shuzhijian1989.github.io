<template>
  <z-paging :refresher-enabled="false" :loading-more-enabled="false" :auto="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar title="数学拓展练习" :border="false" status-bar left-icon="left" background-color="var(--theme-bg)" color="var(--theme-ink)" @clickLeft="goBack" />
    </template>
    <view class="sheet practice">
      <view class="card" v-if="errorMessage">
        <text class="title">{{ errorMessage }}</text>
      </view>
      <view class="card" v-else-if="view.finished">
        <text class="eyebrow">{{ view.kpName }} · 练习结果</text>
        <view class="result-score">做对 {{ view.correctCount }} / {{ view.totalCount }}</view>
        <view class="muted result">{{ view.resultText }}</view>
        <view v-for="item in view.review" :key="item.itemId" class="row review" @click="askTeacher(item.itemId)">
          <text>{{ item.stem }}</text>
          <text class="link">问老师 ›</text>
        </view>
      </view>
      <view class="card" v-else>
        <view class="row">
          <text class="status is-doing">{{ view.kpName }}</text>
          <text class="muted">第 {{ view.currentIndex }} / {{ view.totalCount }} 题</text>
        </view>
        <view class="meter">
          <view class="meter__bar" :style="{ width: meterWidth(view.currentIndex, view.totalCount) }" />
        </view>
        <view class="title question">{{ view.stem }}</view>
        <view
          v-for="(option, index) in view.options"
          :key="option.id"
          class="option"
          :class="{ 'option--on': option.id === selectedId }"
          @click="selectedId = option.id"
        >
          <text class="option__key">{{ optionKey(index) }}</text>
          <text class="option__text">{{ option.text }}</text>
        </view>
      </view>
    </view>
    <template #bottom>
      <view class="bottom-bar" v-if="errorMessage">
        <button class="primary" @click="goBack">返回</button>
      </view>
      <view class="bottom-bar" v-else-if="view.finished">
        <button v-if="nextTask" class="primary" @click="openTask(nextTask, true)">下一步 · {{ nextTask.title }}</button>
        <button v-else class="primary" @click="showResult">查看学习结果</button>
      </view>
      <view class="bottom-bar actions" v-else>
        <button class="ghost" @click="askTeacher(view.itemId)">问老师</button>
        <button class="primary" :loading="loading" :disabled="loading || !selectedId" @click="submit">提交</button>
      </view>
    </template>
  </z-paging>
</template>

<script setup>
// 练习节点 id
import { onHide, onLoad, onShow } from '@dcloudio/uni-app'
// 练习作答
import { useLearningStore } from '@/store/learning.js'
import { computed, ref } from 'vue'
import { goBack, openTask, showResult } from './navigation.js'

const store = useLearningStore()
const nodeId = ref('')
const errorMessage = ref('')
const nextTask = computed(() => store.currentTask)
const loading = ref(false)
const selectedId = ref('')
const startedAt = ref(Date.now())
let elapsedMs = 0
const view = ref({
  finished: false,
  stem: '',
  options: [],
  itemId: '',
  currentIndex: 1,
  totalCount: 3,
  correctCount: 0,
  resultText: ''
})

/** 进度条宽度。总题数为 0 时不画进度。 */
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

/** 读取当前这道练习。 */
function loadView() {
  const next = store.readPractice(nodeId.value)
  if (next.itemId !== view.value.itemId) {
    selectedId.value = ''
    startedAt.value = Date.now()
    elapsedMs = 0
  }
  view.value = next
}

/** 提交这一题。满 3 题后的分支文案由仓库返回。 */
function submit() {
  loading.value = true
  try {
    const seconds = Math.round((elapsedMs + Date.now() - startedAt.value) / 1000)
    store.submitPractice({ nodeId: nodeId.value, optionId: selectedId.value, seconds })
    loadView()
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  } finally {
    loading.value = false
  }
}

/** 带着当前题去问老师。 */
function askTeacher(itemId) {
  if (!itemId) {
    return
  }
  try {
    store.openTutor(itemId)
    uni.navigateTo({ url: '/pages/tutor/index' })
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}

onLoad((query) => {
  try {
    nodeId.value = decodeURIComponent(query.nodeId || '')
    loadView()
  } catch (error) {
    errorMessage.value = error.message
  }
})

// 将在问老师页面停留的时间从练习用时中扣除。
onHide(() => { elapsedMs += Date.now() - startedAt.value })
onShow(() => { startedAt.value = Date.now() })
</script>

<style scoped>
.practice { max-width: 760px; margin: 0 auto; }
.review { padding-top: 14px; border-top: 1px solid var(--theme-border); margin-top: 14px; }
.result-score {
  margin-top: 8px;
  font-size: 28px;
  font-weight: 600;
  line-height: 1.3;
}

.result {
  margin-top: 8px;
}
</style>
