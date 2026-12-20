<template>
  <view class="room">
    <uni-nav-bar title="机器人小屋" :border="false" status-bar left-icon="left" right-text="怎么玩"
      background-color="var(--theme-bg)" color="var(--theme-ink)" @clickLeft="goBack" @clickRight="guide.open()" />
    <view class="room-body">
      <view class="panel habitat">
        <view class="scene" :style="{ '--headroom': Math.max(0, form.size - 0.76) * 490 + 'px' }">
          <image class="meadow" src="/static/robot/meadow.svg" mode="aspectFill" />
          <view class="speech" aria-live="polite">{{ message }}</view>
          <button class="buddy" :style="{ height: form.size * 72 + '%' }" aria-label="和小芽打招呼" @click="talk">
            <image :src="portrait(eating && form.pose === 1 && chosen.id === 'gear' ? 2 : form.pose)" mode="aspectFit" />
          </button>
          <template v-if="eating">
            <image class="snack" :style="{ top: (76 - form.size * 42) + '%' }" :src="art(chosen.id)" mode="aspectFit" />
            <view v-for="n in 8" :key="n" class="ray" :style="{ transform: 'rotate(' + n * 45 + 'deg)' }">
              <image :src="art('star')" />
            </view>
            <view class="gain">能量 +{{ chosen.energy }}</view>
          </template>
        </view>
        <view class="status-area">
          <view class="row">
            <view class="identity">小芽 <text class="level">Lv.{{ stage.level }}</text><text class="stage">{{ stageName(stage) }}</text></view>
            <button class="atlas" @click="album.open()">成长图鉴 <uni-icons type="right" size="13" color="var(--theme-primary)" /></button>
          </view>
          <view class="row capacity">
            <text class="energy">累计 {{ robot.energy }} 点</text>
            <view class="track"><view :style="{ width: stage.progress * 100 + '%' }" /></view>
            <text class="energy">本级能量 {{ robot.energy - stage.start }} / {{ stage.target - stage.start }}</text>
          </view>
        </view>
      </view>

      <view class="panel kitchen">
        <view class="row">
          <text class="title">零件食堂</text>
          <button class="wallet" aria-label="我的星星和获取方法" @click="guide.open()">
            <image :src="art('star')" /> {{ robot.stars }} <uni-icons type="plus-filled" color="#e8a12b" size="19" />
          </button>
        </view>
        <view class="parts">
          <button v-for="part in parts" :key="part.id" class="part" :class="{ picked: chosen.id === part.id }"
            :aria-pressed="chosen.id === part.id" @click="choose(part)">
            <view class="price"><image :src="art('star')" />{{ part.cost }}</view>
            <image class="part-art" :src="art(part.id)" mode="aspectFit" />
            <view>{{ part.name }}</view>
            <view class="effect">能量 +{{ part.energy }}</view>
          </button>
        </view>
        <button class="primary feed" :disabled="!!eating" @click="give">
          {{ eating ? '咔嚓咔嚓…' : shortBy > 0 ? '还差 ' + shortBy + ' 颗星 · 去闯关' : '用 ' + chosen.cost + ' 颗星换' + chosen.name + '，喂小芽' }}
        </button>
      </view>

      <button class="panel gates" @click="adventure">
        <view class="trail">
          <view class="title">星星闯关 <text>第 {{ current.round }} 轮</text></view>
          <view class="dots">
            <view v-for="n in 10" :key="n" :class="{ passed: n < current.gate, here: n === current.gate }">
              <image v-if="n === 5 || n === 10" :src="art('star')" />
            </view>
          </view>
          <view class="rule">每关 1 颗星，第 5、10 关有加奖</view>
        </view>
        <view class="enter">闯第 {{ current.gate }} 关 <uni-icons type="right" size="14" color="#fff" /></view>
      </button>
      <button class="more" @click="guide.open()">还有哪些方法赚星星？ <uni-icons type="right" size="14" color="var(--theme-primary)" /></button>
    </view>
    <uni-popup ref="guide" type="bottom" background-color="#fff">
      <scroll-view scroll-y class="guide">
        <view class="guide-inner">
          <view class="row">
            <text class="title">和小芽一起长大</text>
            <button class="close" aria-label="关闭" @click="guide.close()"><uni-icons type="closeempty" size="22" /></button>
          </view>
          <view class="intro">初次见面送 2 颗星。选一个零件，点击喂养，小芽就能获得能量。能量攒满会升级，休息时也不会减少。</view>
          <view class="growth-preview">
            <view v-for="step in [stages[0], stages[3], stages[6]]" :key="step.at">
              <image :src="portrait(step.pose)" mode="aspectFit" />
              <view>{{ stageName(step) }}</view><view class="muted">{{ step.at }} 能量</view>
            </view>
          </view>
          <view class="title">去赚星星</view>
          <button class="source" @click="adventure"><view>星星闯关<view class="muted">每关 1 颗，第 5 关另加 2 颗，第 10 关另加 3 颗。</view></view><uni-icons type="right" size="18" /></button>
          <button class="source" @click="openDaily"><view>每日小练<view class="muted">每天第一次做完 10 题，奖励 5 颗星。</view></view><uni-icons type="right" size="18" /></button>
          <button class="source" @click="open('/pages/english/index')"><view>看图学英语<view class="muted">每张图第一次就选对，奖励 1 颗星。</view></view><uni-icons type="right" size="18" /></button>
        </view>
      </scroll-view>
    </uni-popup>
    <GrowthBook ref="album" :energy="robot.energy" />
  </view>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { onHide, onShow } from '@dcloudio/uni-app'
import { challenge, growth, parts, portrait, robotState, stages, stageName } from '@/domain/robot.js'
import { student } from '@/domain/student.js'
import GrowthBook from './growth-book.vue'
import { dayStart, feedRobot, readStudy } from '@/domain/study.js'
import { goBack } from '@/pages/precision/navigation.js'

const robot = ref(robotState())
const stage = computed(() => growth(robot.value.energy))
const current = computed(() => challenge(robot.value))
const chosen = ref(parts[0])
const shortBy = computed(() => chosen.value.cost - robot.value.stars)
const guide = ref(null)
const album = ref(null)
const eating = ref(null)
const form = computed(() => eating.value || stage.value)
const message = ref('')
const art = id => '/static/robot/' + id + '.svg'
let timer
let greeting = 0

onShow(() => {
  robot.value = robotState(readStudy().robot)
  message.value = robot.value.stars < 2 ? '一起去闯关，收集小星星吧！' : stage.value.greeting
})

function stopEating() {
  clearTimeout(timer)
  eating.value = null
}
onHide(stopEating)
onBeforeUnmount(stopEating)

function talk() {
  if (eating.value) return
  const lines = [
    `再攒 ${stage.value.target - robot.value.energy} 点能量，我就升级啦！`,
    `我们一起闯过了 ${robot.value.cleared} 关！`,
    `${student.value?.name || '同学'}，我来给你加油！`
  ]
  message.value = lines[greeting++ % lines.length]
}

function choose(part) {
  if (eating.value) return
  chosen.value = part
  message.value = shortBy.value > 0 ? '去闯关赚星星，或换个零件吧！' : `想尝尝${part.name}！能量能加 ${part.energy} 点！`
}

function give() {
  if (eating.value) return
  if (shortBy.value > 0) return adventure()
  const before = stage.value
  try {
    robot.value = feedRobot(chosen.value.id)
  } catch {
    robot.value = robotState(readStudy().robot)
    uni.showToast({ title: '这次没喂成功，请再试一次', icon: 'none' })
    return
  }
  eating.value = before
  uni.pageScrollTo({ scrollTop: 0, duration: 220 })
  message.value = chosen.value.taste
  timer = setTimeout(() => {
    eating.value = null
    message.value = stage.value.level > before.level ? `升级啦！我是 Lv.${stage.value.level} ${stageName(stage.value)}！`
      : `谢谢你！再攒 ${stage.value.target - robot.value.energy} 点能量就升级啦！`
  }, 1650)
}

function open(url) {
  guide.value.close()
  uni.navigateTo({ url })
}
function adventure() {
  open('/pages/robot/challenge')
}
function openDaily() {
  const earned = robot.value.dailyAt >= dayStart(Date.now())
  open('/pages/today/quiz?mode=daily' + (earned ? '' : '&fresh=1'))
}
</script>

<style scoped>
.room { color: var(--theme-ink); }
.room-body, .guide-inner { max-width: 570px; margin: auto; padding: 8px 14px calc(14px + env(safe-area-inset-bottom)); }
.panel { background: white; box-shadow: 0 4px 16px #2862490c; border-radius: 22px; overflow: hidden; border: 1px solid var(--theme-border); }
.scene { position: relative; height: calc(clamp(244px, 59vw, 310px) + var(--headroom)); display: flex; justify-content: center; align-items: flex-start; overflow: hidden; transition: height .6s ease; }
.meadow, .buddy image { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
.meadow { filter: var(--theme-landscape, none); }
.speech { position: relative; margin: 12px 6px 0; border-radius: 20px; padding: 7px 15px; font-weight: 600; font-size: clamp(13px,3.3vw,15px); color: var(--theme-ink); background: #fffffff5; box-shadow: 0 4px 0 var(--theme-shadow); }
.speech::after { content: ''; position: absolute; bottom: -7px; left: calc(50% - 7px); border: 7px solid transparent; border-top-color: #fffffff5; border-bottom: 0; }
.buddy { position: absolute; bottom: 16%; background: none; width: 94%; margin: 0; transition: height .6s ease; }
.snack, .gain, .ray { position: absolute; pointer-events: none; }
.snack { width: 56px; height: 56px; top: 46%; animation: snack .8s ease-out both; }
.gain { left: 68%; top: 51%; color: var(--theme-primary); border-radius: 20px; padding: 4px 9px; background: #fbffe3; font-size: 14px; font-weight: bold; animation: gain 1s .55s both; }
.ray { top: 56%; width: 0; height: 0; }
.ray image { width: 21px; height: 21px; animation: burst .95s .5s ease-out both; }
@keyframes snack { 0% { transform: translateY(130px) rotate(-80deg); } 72% { transform: translateY(0); } 100% { opacity: 0; transform: scale(.25); } }
@keyframes burst { from { transform: translateY(-36px); opacity: 0; } 35% { opacity: 1; } to { transform: translateY(-115px) rotate(90deg); opacity: 0; } }
@keyframes gain { from { opacity: 0; } 50% { opacity: 1; } to { transform: translateY(-45px); opacity: 0; } }
.status-area { padding: 8px 18px 12px; }
.identity, .level, .wallet, .price, .gates, .enter, .more, .source { display: flex; align-items: center; }
.identity { gap: 7px; font-size: 19px; font-weight: 700; }
.level { color: var(--theme-primary); font-size: 13px; background: var(--theme-soft); border-radius: 8px; padding: 1px 6px; }
.stage, .energy { font-size: 14px; font-weight: 500; color: var(--theme-muted); }
.energy { color: var(--theme-primary); font-weight: 600; }
.atlas { display: flex; align-items: center; gap: 3px; font-size: 14px; line-height: 36px; margin: 0; padding: 0; background: transparent; color: var(--theme-primary); }
.capacity { margin-top: 3px; }
.track { flex: 1; height: 10px; border-radius: 8px; background: var(--theme-soft); overflow: hidden; }
.track view { height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--theme-accent), var(--theme-hero)); transition: width .65s; }
.kitchen { padding: 14px 16px 16px; margin: 12px 0; }
.wallet, .price { gap: 5px; color: #895311; font-weight: 700; }
.wallet { margin: 0; padding: 4px 7px 4px 10px; font-size: 17px; line-height: 25px; border-radius: 18px; background: #fff4d2; }
.wallet image { width: 23px; height: 23px; }
.parts { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 10px; margin: 11px 0 13px; }
.part { position: relative; width: 100%; background: var(--theme-tint); color: var(--theme-ink); font-weight: 600; font-size: 15px; border: 2px solid transparent; border-radius: 16px; line-height: 1.5; padding: 15px 0 7px; }
.part.picked { border-color: var(--theme-accent); background: var(--theme-soft); }
.price { position: absolute; right: 7px; top: 3px; gap: 2px; font-size: 13px; }
.price image { width: 15px; height: 15px; }
.part-art { width: 57px; height: 57px; display: block; margin: 2px auto; }
.effect, .rule { font-weight: 400; font-size: 13px; color: var(--theme-muted); }
.feed { background: var(--theme-primary); margin: 0; font-size: 16px; }
.feed[disabled] { color: var(--theme-primary); background: var(--theme-soft); opacity: 1; }
.gates { padding: 15px 16px; width: 100%; justify-content: space-between; text-align: left; line-height: 1.5; background: linear-gradient(105deg,#fff9de,#ffefca); border-color: #f7e7c0; color: #684116; }
.trail { flex: 1; }
.trail .title text { font-weight: 400; font-size: 13px; margin-left: 5px; }
.dots { display: flex; gap: 5px; align-items: center; margin: 7px 0; height: 18px; }
.dots view { display: grid; place-items: center; height: 12px; width: 12px; border-radius: 50%; background: #eddfbe; }
.dots .here { box-shadow: 0 0 0 2px #ed9e38; background: white; }
.dots .passed { background: #ffa828; }
.dots image { position: relative; width: 19px; height: 19px; top: -4px; left: -4px; }
.rule { color: #895320; }
.enter { background: #995410; color: white; border-radius: 14px; padding: 11px; font-size: 15px; font-weight: 600; gap: 3px; }
.more { justify-content: center; background: transparent; font-size: 14px; color: var(--theme-primary); }
.guide { max-height: 82vh; }
.guide-inner { padding-inline: 20px; }
.intro, .source { font-size: 15px; line-height: 1.7; }
.growth-preview { display: flex; justify-content: space-around; text-align: center; margin: 14px 0 20px; padding: 14px 0; border-radius: 18px; background: var(--theme-tint); font-weight: 600; font-size: 14px; }
.growth-preview image { width: 76px; height: 76px; }
.source, .close { background: transparent; margin: 0; padding: 0; }
.close { min-width: 40px; }
.source { text-align: left; justify-content: space-between; width: 100%; border-bottom: 1px solid var(--theme-border); padding-block: 12px; font-weight: 600; color: var(--theme-primary); }
.source .muted { font-weight: 400; }
@media (max-width: 380px) {
  .room-body { padding-inline: 10px; }
  .parts { gap: 5px; }
  .status-area, .kitchen, .gates { padding-inline: 11px; }
  .part-art { width: 48px; height: 48px; }
  .price { top: 1px; }
  .stage, .energy, .rule { font-size: 12px; }
  .dots { gap: 4px; }
  .enter { font-size: 14px; padding: 10px 6px; }
}
@media (prefers-reduced-motion: reduce) {
  .ray, .snack { display: none; }
  .gain, .scene, .buddy, .track view { animation: none; transition: none; }
}
</style>
