<template>
  <z-paging ref="paging" :refresher-enabled="false" :loading-more-enabled="false" :auto="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar :title="gallery ? '我的英语图册' : '看图学英语'" :border="false" status-bar left-icon="left"
        :right-text="gallery ? '去练习' : '看图册'" background-color="var(--theme-bg)" color="var(--theme-ink)"
        @clickLeft="gallery ? toggleGallery() : goBack()" @clickRight="toggleGallery" />
    </template>
    <view class="lesson" :class="mode">
      <view class="modes">
        <button v-for="tab in pictureModes" :key="tab.id" :class="{ selected: mode === tab.id }"
          :aria-pressed="mode === tab.id" @click="switchMode(tab.id)">
          <uni-icons class="badge" :type="icons[tab.id]" :color="mode === tab.id ? 'var(--theme-soft)' : 'var(--theme-primary)'" size="17" />{{ tab.name }}
        </button>
      </view>

      <template v-if="gallery">
        <view class="row album-caption">
          <text>点图片，听发音</text>
          <text class="muted">已练 {{ practiced }} / {{ deck.length }} 张</text>
        </view>
        <view class="album">
          <button v-for="c in deck" :key="c.id" class="tile" :class="{ playing: speaking === c.id }" @click="listen(c, true)">
            <uni-icons v-if="progress[c.id]?.correct" class="tile-star" type="star-filled" color="#eba31b" size="19" />
            <image :src="c.image" mode="aspectFit" />
            <view v-if="mode === 'letter'" class="initial">{{ c.answer }}</view>
            <view class="tile-word">{{ c.text }}</view>
            <view class="muted">{{ c.cn }}</view>
          </button>
        </view>
      </template>

      <view v-else-if="round.done" class="panel result">
        <image class="buddy" :src="portrait(growth(robotState(study.robot).energy).pose)" mode="aspectFit" />
        <view class="headline">{{ missed.length ? '这一组练完啦！' : '每张都一次答对啦！' }}</view>
        <view class="stars result-stars">
          <uni-icons v-for="entry in round.items" :key="entry.id" type="star-filled" size="30"
            :color="entry.tried.length === 1 ? '#ffb829' : 'var(--theme-border)'" />
        </view>
        <view class="result-note">一次答对 {{ round.items.length - missed.length }} / {{ round.items.length }} 张 · 点图再听一遍</view>
        <button class="robot-link" @click="openRobot">用星星喂小芽 <uni-icons type="right" color="#83511c" size="15" /></button>
        <button v-for="c in recap" :key="c.id" class="review" :class="{ playing: speaking === c.id }" @click="listen(c, true)">
          <image :src="c.image" mode="aspectFit" />
          <view class="review-text">
            <view>{{ mode === 'letter' ? c.answer + ' · ' : '' }}{{ c.text }}</view>
            <view class="muted">{{ c.cn }}</view>
          </view>
          <text v-if="missed.includes(c.id)" class="status is-weak">再练练</text>
          <uni-icons type="sound-filled" color="var(--theme-primary)" size="21" />
        </button>
        <view class="actions">
          <button v-if="missed.length" class="ghost" @click="restart(missed)">复习 {{ missed.length }} 张</button>
          <button class="primary" @click="restart()">再来一组</button>
        </view>
      </view>

      <template v-else>
        <view class="row progress">
          <view class="counter">第 <text>{{ round.index + 1 }}</text> / {{ round.items.length }} 张</view>
          <view class="stars" :aria-label="'已得 ' + starCount + ' 颗星'">
            <uni-icons v-for="(entry, i) in round.items" :key="entry.id" type="star-filled" size="24"
              :color="(i < round.index || (i === round.index && correct)) && entry.tried.length === 1 ? '#ffb829' : 'var(--theme-border)'" />
          </view>
        </view>
        <view class="panel activity">
          <view class="headline">{{ prompts[mode] }}</view>
          <button class="scene" aria-label="听图片的英文发音" @click="listen(card, correct)">
            <view class="orbit" />
            <view class="spark s1">✦</view>
            <view class="spark s2">✦</view>
            <image :key="card.id" class="art" :src="card.image" mode="aspectFit" />
          </button>
          <button class="listen" :class="{ playing: speaking === card.id }" @click="listen(card, correct)">
            <uni-icons type="sound-filled" size="19" color="var(--theme-primary)" />{{ speaking ? '正在播放' : '听一听' }}
          </button>
          <view class="choices">
            <button v-for="option in item.options" :key="option" class="option-btn"
              :class="{ hit: correct && option === card.answer, miss: item.tried.includes(option) && option !== card.answer }"
              :disabled="correct || item.tried.includes(option)" @click="choose(option)">
              {{ option }}
            </button>
          </view>
          <view class="feedback" aria-live="polite">
            <template v-if="correct">
              <view class="praise"><uni-icons type="checkbox-filled" color="#158561" size="21" />{{ item.tried.length === 1 ? '答对啦！' : '这次选对了！' }}</view>
              <view class="meaning">{{ mode === 'letter' ? card.answer + ' · ' : '' }}{{ card.text }} <text>{{ card.cn }}</text></view>
              <button class="primary next" @click="advance">{{ round.index + 1 === round.items.length ? '看看成果' : '下一张' }} →</button>
            </template>
            <view v-else-if="item.tried.length" class="retry">图里是「{{ card.cn }}」，听一听再选一次吧。</view>
            <view v-else class="muted">{{ mode === 'letter' ? '听听单词，找出开头的字母。' : '点图片可以听发音，跟着读一读吧。' }}</view>
          </view>
        </view>
        <button class="album-link" @click="toggleGallery">
          <uni-icons type="images-filled" color="var(--theme-primary)" size="19" /> 我的图册 · 已练 {{ practiced }} / {{ deck.length }} 张
          <uni-icons type="right" color="var(--theme-primary)" size="14" />
        </button>
      </template>
    </view>
  </z-paging>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useEnglishAudio } from './useEnglishAudio.js'
import { pictureCards, pictureModes } from '@/domain/picture-english.js'
import { choosePicture, nextPicture, pictureCard, pictureState, startPictures } from '@/domain/picture-session.js'
import { readStudy, savePictureStudy } from '@/domain/study.js'
import { growth, portrait, robotState } from '@/domain/robot.js'
import { goBack, openRobot } from '@/pages/precision/navigation.js'

const prompts = { letter: '看图，选出英文首字母', word: '哪个单词和图片相配？', phrase: '图中的小朋友在做什么？' }
const icons = { letter: 'font', word: 'image-filled', phrase: 'chatbubble-filled' }
const paging = ref(null)
const study = readStudy()
const state = ref(pictureState(study.pictures))
const gallery = ref(false)
const mode = computed(() => state.value.mode)
const round = computed(() => state.value.rounds[mode.value])
const deck = computed(() => pictureCards(mode.value))
const progress = computed(() => state.value.progress[mode.value])
const practiced = computed(() => deck.value.filter(c => progress.value[c.id]).length)
const item = computed(() => round.value.items[round.value.index])
const card = computed(() => pictureCard(mode.value, item.value.id))
const correct = computed(() => item.value.tried.includes(card.value.answer))
const recap = computed(() => round.value.items.map(entry => pictureCard(mode.value, entry.id)))
const missed = computed(() => round.value.items.filter(entry => entry.tried.length > 1).map(entry => entry.id))
const starCount = computed(() => round.value.items.filter((entry, i) => entry.tried.length === 1 &&
  (i < round.value.index || (i === round.value.index && correct.value))).length)

function persist(event) {
  try {
    savePictureStudy(state.value, event)
  } catch {
    uni.showToast({ title: '本机存储异常，学习进度未保存', icon: 'none' })
  }
}

function switchMode(id) {
  if (id === mode.value) return
  if (!state.value.rounds[id]) startPictures(state.value, id)
  else state.value.mode = id
  resetView()
  persist()
}

function toggleGallery() {
  gallery.value = !gallery.value
  resetView()
}

function choose(option) {
  const result = choosePicture(state.value, option)
  if (!result) return
  persist(result)
  listen(card.value, result.correct)
}

function advance() {
  nextPicture(state.value)
  resetView()
  persist()
}

function restart(ids = null) {
  startPictures(state.value, mode.value, ids)
  resetView()
  persist()
}

function resetView() {
  stopAudio()
  paging.value?.scrollToTop(false)
}

// 点图先读单词，认字母答对后或翻图册时先读字母名再读单词。
const { speaking, playAudio, stopAudio } = useEnglishAudio()

function listen(c, includeLetter) {
  const sounds = [c.audio]
  if (mode.value === 'letter' && includeLetter) sounds.unshift('/static/english/audio/letter-' + c.text[0] + '.mp3')
  playAudio(c.id, sounds)
}
</script>
<style scoped>
.lesson { max-width: 660px; margin: 0 auto; padding: 10px 16px 28px; color: var(--theme-ink); }
.modes { display: flex; gap: 6px; padding: 5px; background: var(--theme-soft); border-radius: 18px; }
.modes button, .album-link, .listen, .praise { display: flex; align-items: center; justify-content: center; gap: 6px; }
.modes button { flex: 1; margin: 0; padding: 0 2px; background: transparent; font-size: 16px; font-weight: 600; line-height: 44px; color: var(--theme-muted); border-radius: 14px; }
.modes .selected { color: #fff; background: var(--theme-primary); box-shadow: 0 3px 8px var(--theme-shadow); }
.progress, .album-caption { padding: 14px 6px 12px; }
.counter { color: var(--theme-muted); font-size: 15px; }
.counter text { font-size: 20px; font-weight: 700; color: var(--theme-primary); }
.stars { display: flex; gap: 4px; }
.panel { background: #fff; border-radius: 24px; border: 1px solid var(--theme-border); padding: 22px; text-align: center; box-shadow: 0 6px 20px #20482d08; }
.headline { font-size: 22px; font-weight: 700; line-height: 1.45; }
.scene { position: relative; background: #fff; width: 100%; margin: 10px 0; height: clamp(171px, 30vh, 278px); padding: 0; display: flex; justify-content: center; align-items: center; }
.art { position: relative; width: 85%; height: 87%; mix-blend-mode: multiply; animation: appear .28s ease-out; }
.orbit { position: absolute; height: 96%; aspect-ratio: 1.1; border-radius: 49% 51% 62% 38% / 52% 42% 58% 48%; background: #fff7e6; transform: rotate(-10deg); }
.word .orbit { background: var(--theme-soft); }
.phrase .orbit { background: #f2f1ff; }
.spark { font-size: 29px; position: absolute; line-height: 1; color: #ffc14d; }
.s1 { top: 18%; left: 12%; }
.s2 { right: 12%; bottom: 23%; color: var(--theme-accent); font-size: 22px; }
.listen { width: fit-content; font-weight: 600; line-height: 40px; font-size: 15px; padding: 0 16px; margin: 0 auto 18px; color: var(--theme-primary); background: var(--theme-soft); border-radius: 24px; }
.choices { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.option-btn { width: 100%; margin: 0; border-radius: 16px; border: 2px solid var(--theme-border); border-bottom-width: 4px; background: #fff; line-height: 1.3; min-height: 68px; color: var(--theme-ink); font-size: 23px; font-weight: 700; padding: 7px 2px; }
.letter .option-btn { font-size: 32px; letter-spacing: 1px; }
.option-btn[disabled] { background: #fff; color: var(--theme-muted); }
.option-btn.hit { color: #10644e; background: #dcf9e9; border-color: #48c793; animation: pop .28s ease-out; }
.option-btn.miss { color: #9b5b29; background: #fff3e6; border-color: #ffce92; text-decoration: line-through; }
.option-btn:active { transform: translateY(2px); }
.feedback { margin-top: 18px; line-height: 1.55; }
.praise { color: #126a53; font-weight: 600; }
.meaning { font-size: 21px; font-weight: 700; margin: 5px 0 12px; }
.meaning text { margin-left: 6px; font-size: 16px; font-weight: 500; color: var(--theme-muted); }
.next { width: 100%; margin: 0 auto; }
.retry { color: #975215; font-size: 15px; }
.album-link { margin: 10px auto; font-size: 15px; color: var(--theme-primary); width: fit-content; padding: 0 6px; background: transparent; }
.album-caption { font-weight: 600; }
.album { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
.tile, .review { padding: 12px 5px; width: 100%; border-radius: 16px; background: #fff; color: var(--theme-ink); line-height: 1.4; border: 1px solid var(--theme-border); font-size: 17px; font-weight: 600; }
.tile image { display: block; width: 100%; height: 96px; margin-bottom: 6px; }
.initial { font-size: 24px; font-weight: 800; color: var(--theme-primary); }
.tile .muted, .review-text .muted { margin-top: 3px; font-weight: 400; }
.tile-star { position: absolute; top: 5px; right: 6px; z-index: 1; }
.result { margin-top: 14px; }
.buddy { width: 118px; height: 90px; }
.result-stars { justify-content: center; margin: 6px 0; }
.result-note { font-size: 14px; color: var(--theme-muted); margin-bottom: 12px; }
.robot-link { margin: 0 0 12px; background: #fff3d2; color: #83511c; border-radius: 14px; font-size: 15px; line-height: 42px; }
.review { display: flex; text-align: left; align-items: center; padding: 8px 12px; gap: 12px; margin: 6px 0; }
.review image { width: 48px; height: 48px; flex-shrink: 0; }
.review-text { flex: 1; }
.playing { background: var(--theme-soft); border-color: var(--theme-accent); }
.actions { margin-top: 18px; }
@keyframes pop { 50% { transform: scale(1.06); } }
@keyframes appear { from { opacity: .4; transform: translateY(5px) scale(.94); } to { opacity: 1; transform: translateY(0) scale(1); } }
@media (prefers-reduced-motion: reduce) {
  .art, .option-btn.hit { animation: none; }
}
@media (max-width: 620px) {
  .lesson { padding-inline: 14px; }
  .album { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .panel { padding: 17px 14px; }
  .headline { font-size: 19px; }
  .modes button { font-size: 15px; gap: 4px; }
  .modes { gap: 2px; }
  .choices { gap: 8px; }
  .letter .option-btn { font-size: 28px; }
  .word .choices, .phrase .choices { grid-template-columns: 1fr; }
  .word .option-btn, .phrase .option-btn { min-height: 49px; font-size: 19px; border-radius: 13px; }
  .word .scene, .phrase .scene { height: clamp(135px, 24vh, 218px); }
  .tile { font-size: 15px; }
  .tile image { height: 74px; }
  .phrase .album, .word .album { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .review { gap: 7px; padding-inline: 7px; font-size: 16px; }
  .actions button { font-size: 15px; padding-inline: 6px; }
}
@media (max-height: 740px) {
  .lesson { padding-top: 4px; }
  .progress { padding-block: 6px; }
  .scene { height: 160px; margin-block: 4px; }
  .word .scene, .phrase .scene { height: 130px; }
  .listen { margin-bottom: 10px; }
  .feedback { margin-top: 10px; }
}
@media (max-width: 365px) {
  .badge { display: none; }
  .headline { font-size: 17px; }
  .tile { font-size: 14px; }
  .tile image { height: 61px; }
  .review .status { font-size: 12px; padding-inline: 4px; }
}
</style>
