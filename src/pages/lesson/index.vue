<template>
  <z-paging ref="paging" v-model="rows" :loading-more-enabled="false" :refresher-enabled="false" :hide-empty-view="true" @query="queryList">
    <template #top>
      <uni-nav-bar title="互动课" :border="false" status-bar left-icon="left" background-color="#f4f7f5" color="#1c2430" @clickLeft="goBack" />
    </template>
    <view class="sheet catalog">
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
import { onShow } from '@dcloudio/uni-app'
// 微课目录
import { useLearningStore } from '@/store/learning.js'
// 状态颜色档，文案仍用原字段
import { statusTone } from '@/status-tone.js'
import { computed, ref } from 'vue'
import { goBack } from '../precision/navigation.js'

const store = useLearningStore()
const paging = ref(null)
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
  if (paging.value) {
    paging.value.reload()
  }
})
</script>

<style scoped>
.catalog { max-width: 760px; margin: 0 auto; }
.chapter {
  margin: 16px 16px 0;
  color: #667085;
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
