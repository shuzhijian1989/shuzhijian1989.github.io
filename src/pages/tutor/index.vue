<template>
  <z-paging ref="paging" :auto="false" :refresher-enabled="false" :loading-more-enabled="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar title="问老师" left-icon="left" :border="false" status-bar background-color="var(--theme-bg)" color="var(--theme-ink)" @clickLeft="goBack" />
      <view v-if="question" class="sheet current">
        <view class="card">
          <view class="row">
            <text class="subject">{{ question.isVariant ? '同类练习' : '本地题库' }} · {{ question.topic }}</text>
            <button class="change" @click="send('换一道题')">
              <uni-icons type="loop" color="var(--theme-ink)" size="18" /> 换一题
            </button>
          </view>
          <view class="title">{{ question.stem }}</view>
        </view>
      </view>
    </template>

    <view class="sheet">
      <view v-if="!question" class="examples">
        <view class="welcome">
          <image class="teacher" src="/static/study/teacher.svg" mode="aspectFit" />
          <view>
            <text class="subject">数学拓展 · 本地题库</text>
            <view class="heading">想一起学哪道题？</view>
          </view>
        </view>
        <view class="muted">选一道例题，或输入题库里的时间、周长题。</view>
        <view class="grid">
          <button v-for="example in tutorExamples" :key="example.id" class="example" @click="choose(example.id)">
            <view class="row">
              <text class="subject">{{ example.topic }}</text>
              <uni-icons type="right" color="var(--theme-ink)" size="16" />
            </view>
            <view class="example-text">{{ example.stem }}</view>
          </button>
        </view>
      </view>

      <view v-for="(message, index) in messages" :key="index" class="bubble-wrap" :class="{ student: message.role === 'student' }">
        <image v-if="message.role === 'teacher'" class="avatar" src="/static/study/teacher.svg" mode="aspectFit" />
        <view class="bubble">{{ message.text }}</view>
      </view>
    </view>

    <template #bottom>
      <view v-if="stage === '结束'" class="bottom-bar actions">
        <button class="ghost" @click="send('换一道题')">再问一道</button>
        <button class="primary" @click="goBack">学完返回</button>
      </view>
      <view v-else class="bottom-bar">
        <view v-if="question?.isVariant && step === '看答案'" class="muted reminder">看答案会记为这道同类题未做对。可以先自己试算。</view>
        <view v-if="question" class="tools">
          <button class="tool" @click="send(hint)">{{ hint }}</button>
          <button class="tool" @click="send(step)">{{ step }}</button>
        </view>
        <view class="composer">
          <input v-model="draft" class="input" confirm-type="send" :placeholder="question ? '写出算式和结果' : '输入题干，如 2 时合多少分？'" @confirm="send(draft)" />
          <button class="primary send" :disabled="!draft.trim()" @click="send(draft)">发送</button>
        </view>
      </view>
    </template>
  </z-paging>
</template>

<script setup>
import { onShow } from '@dcloudio/uni-app'
import { computed, nextTick, ref } from 'vue'
import { tutorExamples, tutorQuestion } from '@/domain/tutor.js'
import { useLearningStore } from '@/store/learning.js'

const store = useLearningStore()
const paging = ref(null)
const draft = ref('')
const stage = computed(() => store.tutor.state)
const question = computed(() => tutorQuestion(store.tutor.itemId))
const hint = computed(() => ['提示', '解析'].includes(stage.value) ? '再提示一步' : '给我提示')
const step = computed(() => {
  if (stage.value !== '解析') return '分步解析'
  return store.tutor.solutionStep === question.value.stepCount - 1 ? '看答案' : '下一步'
})
const messages = computed(() => {
  const rows = store.tutorCards.messages
  // 自由入口的欢迎语已显示在例题上方。
  return stage.value === '初始' ? rows.slice(1) : rows
})

function revealLastReply() {
  nextTick(() => paging.value?.scrollToBottom(false))
}

function choose(itemId) {
  try {
    store.openTutor(itemId)
    draft.value = ''
    revealLastReply()
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}

function send(text) {
  if (!text.trim()) return
  try {
    const before = store.tutor.itemId
    store.sendTutor(text)
    if (text === draft.value || before !== store.tutor.itemId || stage.value === '结束') draft.value = ''
    if (question.value || messages.value.length) revealLastReply()
    else nextTick(() => paging.value?.scrollToTop(false))
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
}

function goBack() {
  if (getCurrentPages().length > 1) uni.navigateBack()
  else uni.switchTab({ url: '/pages/today/index' })
}

onShow(() => {
  try {
    store.ensureTutor()
    if (messages.value.length) revealLastReply()
  } catch (error) {
    uni.showToast({ title: error.message, icon: 'none' })
  }
})
</script>

<style scoped>
.current { padding-bottom: 10px; }
.current .card { margin-top: 4px; padding-top: 8px; }
.subject, .change, .tool {
  color: var(--theme-ink);
  font-size: 14px;
  font-weight: 600;
}
.change {
  display: flex;
  align-items: center;
  gap: 4px;
  margin: 0;
  padding: 0;
  line-height: 40px;
  background: transparent;
}
.examples { padding: 18px 16px 8px; }
.welcome { display: flex; align-items: center; gap: 14px; margin-bottom: 12px; }
.teacher { width: 56px; height: 56px; }
.heading { font-size: 23px; font-weight: 700; }
.grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
}
@media (min-width: 720px) {
  .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
.example {
  margin: 0;
  padding: 14px;
  border: 1px solid var(--theme-border);
  border-radius: 16px;
  color: #1c2430;
  background: #fff;
  font-size: 16px;
  text-align: left;
  line-height: 1.5;
}
.example-text { margin-top: 8px; }
.example:active, .tool:active { background: var(--theme-soft); }
.bubble-wrap {
  display: flex;
  gap: 8px;
  padding: 6px 16px;
}
.avatar { width: 32px; height: 32px; flex-shrink: 0; }
.bubble {
  box-sizing: border-box;
  max-width: 82%;
  padding: 12px 14px;
  border-radius: 16px 16px 16px 4px;
  line-height: 1.65;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  background: #fff;
  border: 1px solid var(--theme-border);
}
.student { justify-content: flex-end; }
.student .bubble {
  background: var(--theme-primary);
  border-color: var(--theme-primary);
  color: #fff;
  border-radius: 16px 16px 4px 16px;
}
.composer, .tools { display: flex; gap: 10px; align-items: center; }
.tools, .reminder { margin-bottom: 10px; }
.tool {
  margin: 0;
  padding: 0 14px;
  line-height: 38px;
  border-radius: 12px;
  background: var(--theme-tint);
}
.input {
  flex: 1;
  min-width: 0;
  height: 46px;
  padding: 0 12px;
  background: var(--theme-bg);
  border-radius: 12px;
  font-size: 16px;
}
.send { width: 76px; flex-shrink: 0; }
</style>
