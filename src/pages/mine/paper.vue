<template>
  <z-paging ref="paging" :refresher-enabled="false" :loading-more-enabled="false" :auto="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar
        title="期中试卷"
        :border="false"
        status-bar
        left-icon="left"
        :right-text="answerText"
        background-color="var(--theme-bg)"
        color="var(--theme-ink)"
        @clickLeft="goBack"
        @clickRight="toggleAnswer"
      />
      <view class="paper-nav">
        <button v-for="(page, i) in paper.pages" :key="page.subject" class="subject-link" @click="openDirectory(i)">
          <uni-icons class="list-icon" type="list" size="18" color="var(--theme-primary)" />
          <text>{{ page.subject }}<text class="section-count"> · {{ page.sections.length }} 大题</text></text>
          <uni-icons type="down" size="13" color="var(--theme-primary)" />
        </button>
      </view>
    </template>
    <view class="sheet">
      <view v-for="(page, pageIndex) in paper.pages" :key="page.id" :id="'paper-' + pageIndex" class="paper" :class="{ english: page.id === 'en' }">
        <text class="paper-title">{{ paper.title }}</text>
        <text class="paper-sub">{{ page.subject }}</text>
        <view v-if="page.subtitle" class="subtitle">{{ page.subtitle }}</view>
        <view class="name-row">
          <text>姓名　{{ student?.name }}</text>
          <text>班级　{{ classLabel }}</text>
        </view>
        <view v-for="(section, sectionIndex) in page.sections" :key="section.title" :id="'section-' + pageIndex + '-' + sectionIndex" class="block">
          <text class="block-title">{{ section.title }}</text>
          <view v-if="section.passage" class="passage">{{ section.passage }}</view>
          <view v-if="section.dialogue" class="passage dialogue">
            <view v-for="line in section.dialogue" :key="line">{{ line }}</view>
          </view>
          <view v-for="(item, index) in section.items" :key="index" :id="'item-' + pageIndex + '-' + sectionIndex + '-' + index" class="item">
            <view v-if="item.audio" class="row listening">
              <text class="stem">{{ item.stem }}</text>
              <button class="play-audio" :class="{ playing: speaking === item.audio }" @click="playAudio(item.audio, [item.audio])">
                <uni-icons type="sound-filled" size="19" :color="speaking === item.audio ? '#ffffff' : 'var(--theme-primary)'" />
                {{ speaking === item.audio ? '正在播放' : '听一听' }}
              </button>
            </view>
            <text v-else class="stem">{{ item.stem }}</text>
            <image v-if="item.image" class="illustration" :src="item.image" mode="aspectFit" />
            <text v-if="item.hint" class="hint">{{ item.hint }}</text>
            <view v-if="item.options && item.options[0].image" class="image-options">
              <view v-for="option in item.options" :key="option.key" class="image-option">
                <image class="option-art" :src="option.image" mode="aspectFit" />
                <text>{{ option.key }}</text>
              </view>
            </view>
            <view v-else-if="item.options" class="options">
              <text v-for="option in item.options" :key="option.key" class="option-line">{{ option.key }}. {{ option.text }}</text>
            </view>
            <view v-if="item.lines" class="writes">
              <view v-for="line in item.lines" :key="line" class="write-line" />
            </view>
            <view v-if="showAnswer" class="answer">
              <view>{{ item.rubric ? '参考答案' : '答案' }}：{{ item.answer }}</view>
              <view v-if="item.transcript" class="transcript">听力原文：{{ item.transcript }}</view>
              <view v-if="item.rubric">{{ item.rubric }}</view>
            </view>
          </view>
        </view>
        <text class="page-foot">第 {{ pageIndex + 1 }} 页 / 共 {{ paper.pages.length }} 页</text>
      </view>
    </view>
  </z-paging>
  <uni-popup ref="directory" type="bottom" background-color="#fff">
    <view class="directory">
      <view class="row">
        <text class="title">{{ activePage.subject }}卷目录</text>
        <button class="close" aria-label="关闭目录" @click="directory.close()"><uni-icons type="closeempty" size="22" /></button>
      </view>
      <scroll-view scroll-y class="chapter-list" :key="pageNumber">
        <button class="chapter" @click="jump('paper-' + pageNumber)">返回{{ activePage.subject }}卷首</button>
        <button v-for="(section, i) in activePage.sections" :key="section.title" class="chapter"
          @click="jump('section-' + pageNumber + '-' + i)">{{ section.title }}</button>
      </scroll-view>
    </view>
  </uni-popup>
</template>

<script setup>
import { paperForGrade } from '@/domain/midterm-paper.js'
import { student, currentGrade, classLabel } from '@/domain/student.js'
import { computed, nextTick, ref } from 'vue'
import { onLoad, onReady } from '@dcloudio/uni-app'
import { useEnglishAudio } from '@/pages/english/useEnglishAudio.js'
import { goBack } from '@/pages/precision/navigation.js'

defineOptions({ inheritAttrs: false })

const paper = paperForGrade(currentGrade())
const paging = ref(null)
const directory = ref(null)
const pageNumber = ref(0)
const activePage = computed(() => paper.pages[pageNumber.value])
const showAnswer = ref(false)
const { speaking, playAudio, stopAudio } = useEnglishAudio()

onLoad(({ subject }) => {
  const index = paper.pages.findIndex(page => page.id === subject)
  if (index >= 0) pageNumber.value = index
})
onReady(() => {
  if (pageNumber.value) paging.value.scrollIntoViewById('paper-' + pageNumber.value, 10, false)
})

/** 导航右侧文案。答案展开时改成收起。 */
const answerText = computed(() => (showAnswer.value ? '隐藏' : '答案'))

function openDirectory(index) {
  stopAudio()
  pageNumber.value = index
  directory.value.open()
}

function jump(id) {
  directory.value.close()
  paging.value.scrollIntoViewById(id, 10, false)
}

/** 前面各题的答案会改变卷面高度，切换时让正在看的小题留在原处。 */
function toggleAnswer() {
  const query = uni.createSelectorQuery()
  query.select('.paper-nav').boundingClientRect()
  query.selectAll('.paper .item').boundingClientRect()
  query.exec(async ([nav, items]) => {
    const anchor = items?.find(item => item.bottom > nav?.bottom)
    showAnswer.value = !showAnswer.value
    await nextTick()
    if (anchor && nav) paging.value?.scrollIntoViewById(anchor.id, anchor.top - nav.bottom, false)
  })
}
</script>

<style scoped>
.paper-nav, .directory { max-width: 880px; margin: 0 auto; padding: 4px 16px 8px; box-sizing: border-box; }
.paper-nav { display: flex; width: 100%; gap: 8px; }
.subject-link { display: flex; flex: 1; align-items: center; justify-content: center; gap: 6px; background: var(--theme-soft); color: var(--theme-ink); border-radius: 12px; font-size: 15px; line-height: 40px; font-weight: 600; white-space: nowrap; padding: 0 8px; }
@media (max-width: 579px) {
  .subject-link { font-size: 14px; gap: 4px; padding: 0 4px; }
  .list-icon { display: none; }
}
@media (max-width: 429px) {
  .section-count { display: none; }
  .subject-link { font-size: 16px; gap: 6px; }
}
.directory { padding-bottom: 14px; }
.chapter-list { max-height: 65vh; }
.chapter, .close { background: transparent; padding: 0; margin: 0; color: var(--theme-ink); }
.chapter { text-align: left; border-top: 1px solid var(--theme-border); padding-block: 11px; line-height: 1.55; border-radius: 0; }
.chapter:first-child { color: var(--theme-primary); }
.close { width: 44px; }
.passage { padding: 12px; background: var(--theme-tint); margin-top: 10px; border-radius: 12px; font-size: 17px; line-height: 1.9; text-indent: 2em; }
.english .block { font-family: Arial, "PingFang SC", "Microsoft YaHei", sans-serif; }
.dialogue { text-indent: 0; }
.subtitle { color: var(--theme-muted); text-align: center; margin-top: 6px; font-size: 14px; }
.listening { max-width: 430px; gap: 6px; }
.play-audio { display: flex; align-items: center; justify-content: center; flex-shrink: 0; gap: 5px; width: 110px; margin: 0; padding: 0; line-height: 42px; font-size: 15px; font-weight: 600; color: var(--theme-ink); background: var(--theme-soft); border-radius: 24px; }
.play-audio.playing { color: white; background: var(--theme-primary); }
.image-options { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin-top: 8px; max-width: 430px; }
.image-option { text-align: center; font-weight: 600; border: 1px solid var(--theme-border); border-radius: 12px; padding: 8px 4px 4px; }
.option-art { display: block; width: 100%; height: clamp(60px, 20vw, 96px); }
.illustration { display: block; width: 166px; height: 166px; margin: 12px auto 0; }
.paper {
  margin: 12px 16px 0;
  padding: 20px 16px 16px;
  background: #ffffff;
  border: 1px solid var(--theme-border);
  border-radius: 16px;
}

.paper-title {
  display: block;
  font-size: 20px;
  font-weight: 600;
  text-align: center;
}

.paper-sub {
  display: block;
  margin-top: 4px;
  color: var(--theme-ink);
  font-size: 16px;
  font-weight: 600;
  text-align: center;
}

.name-row {
  display: flex;
  gap: 6px 16px;
  flex-wrap: wrap;
  justify-content: space-between;
  margin-top: 14px;
  color: var(--theme-muted);
  font-size: 14px;
}

.block {
  margin-top: 18px;
}

.block-title {
  display: block;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.5;
}

.item {
  margin-top: 12px;
}

.stem {
  display: block;
  font-size: 17px;
  line-height: 1.6;
}

.hint {
  display: block;
  margin-top: 4px;
  color: var(--theme-muted);
  font-size: 15px;
}

.options {
  margin-top: 6px;
}

.option-line {
  display: block;
  margin-top: 4px;
  font-size: 16px;
  line-height: 1.5;
}

.writes {
  margin-top: 8px;
}

.write-line {
  height: 28px;
  border-bottom: 1px solid var(--theme-border);
}

.answer {
  display: block;
  margin-top: 6px;
  color: var(--theme-ink);
  background: var(--theme-tint);
  border-radius: 8px;
  padding: 8px 10px;
  font-size: 14px;
  line-height: 1.5;
}

.page-foot {
  display: block;
  margin-top: 18px;
  color: var(--theme-muted);
  font-size: 13px;
  text-align: center;
}
</style>
