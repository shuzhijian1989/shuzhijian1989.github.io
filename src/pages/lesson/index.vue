<template>
  <z-paging ref="paging" v-model="rows" :loading-more-enabled="false" :refresher-enabled="false" :hide-empty-view="true" @query="queryList">
    <template #top>
      <uni-nav-bar title="互动课" :border="false" status-bar left-icon="left" background-color="var(--theme-bg)" color="var(--theme-ink)" @clickLeft="goBack" />
      <view class="tabs">
        <button v-for="tab in tabs" :key="tab.id" :class="{ active: subject === tab.id }" :aria-pressed="subject === tab.id" @click="select(tab.id)">{{ tab.subject }}</button>
      </view>
    </template>
    <view v-if="book" class="sheet catalog">
      <view class="row book-info">
        <text>{{ gradeName }}上册 · {{ book.edition }}</text>
        <text>{{ book.units.length }} 节课</text>
      </view>
      <view v-for="(unit, n) in book.units" :id="'unit-' + n" :key="unit.id" class="card unit">
        <button class="unit-title" :aria-expanded="selected === unit.id" @click="toggle(unit.id, n)">
          <text class="number">{{ n + 1 }}</text>
          <view class="lesson__main">
            <view class="muted">{{ unit.title }}</view>
            <view class="title">{{ unit.lesson.title }}</view>
          </view>
          <uni-icons :type="selected === unit.id ? 'up' : 'down'" color="var(--theme-ink)" size="18" />
        </button>
        <view v-if="selected === unit.id" class="content">
          <view class="explanation">{{ unit.lesson.explain }}</view>
          <view class="example">
            <view class="prompt"><image :src="portrait(growth(robotState(study.robot).energy).pose)" mode="aspectFit" />想一想，说一说</view>
            <view>{{ unit.lesson.ask }}</view>
            <button class="reveal" :aria-expanded="revealed" @click="revealed = !revealed">{{ revealed ? '收起示范' : '想好了，看示范' }}</button>
            <view v-if="revealed" class="example-answer">{{ unit.lesson.answer }}</view>
          </view>
          <button class="primary practice" @click="practice(unit.id)">
            {{ round ? '继续练习 · 已答 ' + round.records.length + ' / ' + unit.questions.length + ' 题' : '练一练 · ' + unit.questions.length + ' 题' }}
            <uni-icons type="arrowthinright" color="#fff" size="20" />
          </button>
        </view>
      </view>
    </view>
    <view v-else class="sheet catalog">
      <view class="card">
        <text class="eyebrow">数学拓展 · 时间与周长</text>
        <view class="row">
          <text class="title">边学边答</text>
          <text class="muted">已学完 {{ completed }} / {{ lessons.length }} 节</text>
        </view>
        <view class="meter">
          <view class="meter__bar" :style="{ width: lessons.length ? (completed / lessons.length * 100) + '%' : '0%' }" />
        </view>
      </view>
      <view v-for="(chapter, index) in rows" :key="chapter.chapterId">
        <view class="chapter">第 {{ index + 1 }} 章 · {{ chapter.chapterName }}</view>
        <view v-for="lesson in chapter.lessons" :key="lesson.id" class="card lesson" @click="openLesson(lesson)">
          <view class="lesson__main">
            <text class="title">{{ lesson.title }}</text>
            <text class="muted lesson-meta">{{ lesson.durationText }} · 讲解与互动答题</text>
          </view>
          <text class="status" :class="statusTone(lesson.doneText)">{{ lesson.doneText }}</text>
        </view>
      </view>
      <yd-empet v-if="loaded && !rows.length" text="还没有微课" />
    </view>
  </z-paging>
</template>

<script setup>
// 返回目录时刷新学完状态
import { onLoad, onReady, onShow } from '@dcloudio/uni-app'
import { currentBank } from '@/domain/question-bank.js'
import { gradeName } from '@/domain/student.js'
import { readStudy, savedRound } from '@/domain/study.js'
import { growth, portrait, robotState } from '@/domain/robot.js'
// 微课目录
import { useLearningStore } from '@/store/learning.js'
// 状态颜色档，文案仍用原字段
import { statusTone } from '@/status-tone.js'
import { computed, nextTick, ref, shallowRef } from 'vue'
import { goBack } from '../precision/navigation.js'

const store = useLearningStore()
const paging = ref(null)
const { books } = currentBank()
const tabs = [...books, { id: 'extension', subject: '数学拓展' }]
const subject = ref(books[0].id)
const book = computed(() => books.find(b => b.id === subject.value))
const selected = ref(books[0].units[0].id)
const revealed = ref(false)
const study = shallowRef(readStudy())
const round = computed(() => savedRound(study.value, 'curriculum', selected.value))

onLoad(({ unit }) => {
  const source = unit && books.find(b => b.units.some(u => u.id === unit))
  if (source) {
    subject.value = source.id
    selected.value = unit
  }
})

onReady(() => {
  const n = book.value.units.findIndex(unit => unit.id === selected.value)
  if (n > 0) paging.value.scrollIntoViewById('unit-' + n, 8, false)
})

function select(id) {
  if (id === subject.value) return
  subject.value = id
  selected.value = book.value?.units[0].id || ''
  revealed.value = false
  paging.value?.scrollToTop(false)
}

async function toggle(id, n) {
  selected.value = selected.value === id ? '' : id
  revealed.value = false
  if (!selected.value) return
  await nextTick()
  paging.value?.scrollIntoViewById('unit-' + n, 8, false)
}

function practice(id) {
  uni.navigateTo({ url: '/pages/today/quiz?mode=curriculum&from=lesson&id=' + encodeURIComponent(id) })
}
const rows = ref([])
const loaded = ref(false)
const lessons = computed(() => rows.value.flatMap((chapter) => chapter.lessons))
const completed = computed(() => lessons.value.filter((lesson) => lesson.doneText === '已学完').length)

/** 按章节加载微课。列表写入后再显示空态，失败时提示。 */
function queryList() {
  try {
    Promise.resolve(paging.value.complete(store.lessonChapters)).then(() => {
      loaded.value = true
    }).catch((error) => {
      loaded.value = true
      uni.showToast({ title: error.message, icon: 'none' })
    })
  } catch (error) {
    loaded.value = true
    paging.value.complete(false)
    uni.showToast({ title: error.message, icon: 'none' })
  }
}

/** 打开同一套播放器。 */
function openLesson(lesson) {
  uni.navigateTo({ url: `/pages/lesson/player?lessonId=${lesson.id}` })
}

onShow(() => {
  study.value = readStudy()
  if (!book.value && paging.value) {
    paging.value.reload()
  }
})
</script>

<style scoped>
.catalog { max-width: 760px; margin: 0 auto; }
.tabs { background: var(--theme-bg); width: 100%; box-sizing: border-box; max-width: 760px; margin: auto; display: flex; gap: 6px; padding: 6px 16px 10px; }
.tabs button { flex: 1; padding: 0; min-width: 0; line-height: 42px; white-space: nowrap; font-size: 16px; color: var(--theme-ink); background: var(--theme-soft); border-radius: 12px; font-weight: 600; }
.tabs button:last-child { flex: 1.4; }
.tabs button.active { background: var(--theme-primary); color: white; }
.book-info { margin: 6px 18px 0; gap: 8px; flex-wrap: wrap; color: var(--theme-muted); font-size: 14px; }
.unit { padding-block: 0; }
.unit-title { display: flex; gap: 12px; align-items: center; background: transparent; text-align: left; padding: 15px 0; line-height: 1.5; color: var(--theme-ink); }
.number { background: var(--theme-soft); color: var(--theme-ink); font-weight: 700; border-radius: 13px; line-height: 38px; text-align: center; width: 38px; }
.content { font-size: 17px; line-height: 1.75; padding-bottom: 16px; }
.example { background: #fff6e4; padding: 10px 14px 14px; border-radius: 16px; margin: 14px 0; }
.prompt { display: flex; align-items: center; font-weight: bold; color: #875314; gap: 8px; margin-bottom: 5px; }
.prompt image { width: 40px; height: 44px; }
.reveal { margin: 10px 0 0; width: fit-content; font-size: 15px; line-height: 40px; border-radius: 12px; background: white; color: #865014; }
.example-answer { margin-top: 10px; color: #6b4215; }
.practice { width: 100%; }
.chapter {
  margin: 16px 16px 0;
  color: var(--theme-muted);
  font-size: 13px;
  font-weight: 600;
}

.lesson {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.lesson__main {
  flex: 1;
  min-width: 0;
}

.lesson-meta {
  display: block;
  margin-top: 6px;
}
</style>
