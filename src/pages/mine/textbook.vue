<template>
  <z-paging ref="paging" :refresher-enabled="false" :loading-more-enabled="false" :auto="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar title="同步题库" :border="false" status-bar left-icon="left" background-color="#f4f7f5" color="#1c2430" @clickLeft="goBack" />
    </template>
    <view class="sheet">
      <view class="card head">
        <view class="row">
          <text class="term">{{ semester.year }} 年秋季 · 一年级{{ semester.volume }}</text>
          <image class="icon" src="/static/study/book.svg" mode="aspectFit" />
        </view>
        <view class="subjects">
          <button v-for="b in books" :key="b.id" :aria-pressed="b.id === book.id" :class="{ active: b.id === book.id }" @click="select(b.id, byModule)">
            {{ b.subject }}
          </button>
        </view>
        <view class="edition">{{ book.edition }}</view>
        <view class="row muted">
          <text>{{ book.units.length }} 个章节 · {{ book.modules.length }} 个模块</text>
          <text>已练 {{ done }} / {{ book.questions.length }} 个考点</text>
        </view>
        <view class="meter"><view class="meter__bar" :style="{ width: done * 100 / book.questions.length + '%' }" /></view>
      </view>

      <view class="row switcher">
        <view class="modes">
          <button :class="{ active: !byModule }" :aria-pressed="!byModule" @click="select(book.id, false)">按单元</button>
          <button :class="{ active: byModule }" :aria-pressed="byModule" @click="select(book.id, true)">按模块</button>
        </view>
        <text class="muted">每个考点 1 道配套题</text>
      </view>

      <view v-for="(group, index) in groups" :id="'chapter-' + index" :key="group.id" class="card section">
        <button class="row toggle" :aria-expanded="expanded === group.id" @click="toggle(group.id, index)">
          <view class="heading">
            <view class="title">{{ group.title }}</view>
            <view class="muted">已练 {{ practiced(group) }} / {{ group.questions.length }} 个考点</view>
          </view>
          <uni-icons :type="expanded === group.id ? 'up' : 'down'" color="#427064" size="18" />
        </button>
        <template v-if="expanded === group.id">
          <view class="row group-practice">
            <text class="muted">{{ byModule ? '复习本模块的 ' + group.questions.length + ' 个考点' : group.lessons.join('、') }}</text>
            <button class="primary" @click="practice(group.id)">{{ label(group.id, byModule ? '模块练习' : '单元练习') }}</button>
          </view>
          <view v-for="q in group.questions" :key="q.pointId" class="point row">
            <view>
              <view class="category">{{ byModule ? q.unit : q.module }}</view>
              <view class="name">{{ q.topic }}
                <text v-if="results[q.pointId] !== undefined" class="status" :class="results[q.pointId] ? 'is-done' : 'is-weak'">{{ results[q.pointId] ? '答对了' : '再练练' }}</text>
              </view>
              <view class="muted">{{ q.goal }}</view>
            </view>
            <view class="point-actions">
              <button class="practice" @click="practice(q.pointId)">练一题</button>
              <button v-if="q.relatedNos.length" class="extra" @click="practice(q.pointId + '-extra')">{{ label(q.pointId + '-extra', '加练 ' + q.relatedNos.length + ' 题') }}</button>
            </view>
          </view>
        </template>
      </view>

      <view class="notes muted">
        <view>部分考点可选原题库的加练题。已练进度和答题标记只统计配套题，标记显示最近一次结果。</view>
        <view>{{ book.basis }}</view>
        <view>每日小练共 10 题，语文 4 题，数学和英语各 3 题。期中练习仍为语文、数学各 20 题。时间与周长属于数学拓展，掌握度独立计算。</view>
      </view>
    </view>
  </z-paging>
</template>

<script setup>
import { computed, nextTick, ref, shallowRef } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { books, semester } from '@/domain/question-bank.js'
import { readStudy, savedRound } from '@/domain/study.js'
import { goBack } from '@/pages/precision/navigation.js'

const paging = ref(null)
const study = shallowRef(readStudy())
const results = computed(() => study.value.pointResults || {})
const bookId = ref(books[0].id)
const byModule = ref(false)
const book = computed(() => books.find(item => item.id === bookId.value))
const groups = computed(() => byModule.value ? book.value.modules : book.value.units)
const expanded = ref(groups.value[0].id)
const done = computed(() => practiced(book.value))
onShow(() => { study.value = readStudy() })

function practiced(group) {
  return group.questions.filter(q => results.value[q.pointId] !== undefined).length
}

function select(id, moduleMode) {
  if (bookId.value === id && byModule.value === moduleMode) return
  bookId.value = id
  byModule.value = moduleMode
  expanded.value = moduleMode ? '' : groups.value[0].id
  paging.value?.scrollToTop(false)
}

async function toggle(id, index) {
  expanded.value = expanded.value === id ? '' : id
  if (!expanded.value) return
  await nextTick()
  paging.value?.scrollIntoViewById('chapter-' + index, 8, false)
}

function label(id, fallback) {
  const round = savedRound(study.value, 'curriculum', id)
  return round ? `继续 ${round.records.length}/${round.order.length}` : fallback
}

function practice(id) {
  uni.navigateTo({ url: '/pages/today/quiz?mode=curriculum&id=' + encodeURIComponent(id) })
}
</script>

<style scoped>
.sheet { max-width: 780px; }
.head { background: linear-gradient(120deg, #e0faec, #cef2ea); border-color: #cceadd; padding-top: 12px; }
.term { font-size: 18px; font-weight: 700; color: #183f37; }
.icon { width: 38px; height: 38px; }
.subjects, .modes { display: flex; align-items: center; gap: 6px; }
.subjects { margin: 10px 0 16px; }
.subjects button, .modes button, .practice { margin: 0; line-height: 40px; border-radius: 12px; font-weight: 600; color: #1f6f5b; }
.subjects button { flex: 1; background: rgba(255,255,255,.75); }
.subjects button.active, .modes button.active { background: #1f6f5b; color: #fff; }
.edition { font-size: 16px; color: #1b3935; font-weight: 600; margin-bottom: 4px; }
.head .muted { color: #41675d; font-size: 13px; flex-wrap: wrap; gap: 2px 8px; }
.meter { background: #fff; height: 6px; }
.switcher { margin: 16px 16px 0; flex-wrap: wrap; gap: 8px; }
.modes { padding: 4px; background: #e6eeea; border-radius: 14px; }
.modes button { font-size: 14px; padding: 0 14px; line-height: 36px; background: transparent; }
.switcher .muted { font-size: 13px; }
.section { padding-block: 0; }
.toggle { text-align: left; width: 100%; margin: 0; padding: 15px 0; line-height: 1.6; background: transparent; color: #1b3935; }
.heading { flex: 1; }
.heading .muted { margin-top: 3px; font-size: 13px; }
.group-practice { padding: 12px; background: #f4f8f6; border-radius: 14px; margin-bottom: 4px; }
.group-practice .muted { color: #53685f; }
.group-practice button, .practice { padding: 0 12px; font-size: 14px; line-height: 40px; height: 40px; flex-shrink: 0; }
.point { padding: 16px 0; }
.point + .point { border-top: 1px solid #edf2ef; }
.category { color: #287a66; font-size: 13px; }
.name { font-weight: 600; line-height: 1.6; margin-block: 3px; }
.status { margin-left: 4px; display: inline-block; font-size: 12px; vertical-align: middle; }
.practice { background: #e7f6f0; min-width: 74px; }
.point-actions { flex-shrink: 0; }
.extra { background: transparent; color: #1f6f5b; padding: 0 4px; font-size: 13px; line-height: 36px; }
.notes { margin: 20px 24px 0; font-size: 13px; line-height: 1.7; }
.notes view + view { margin-top: 8px; }
@media (max-width: 380px) {
  .card { margin-inline: 10px; padding-inline: 12px; }
  .switcher { margin-inline: 10px; }
  .modes button { padding-inline: 10px; }
  .group-practice, .point { gap: 8px; }
}
</style>
