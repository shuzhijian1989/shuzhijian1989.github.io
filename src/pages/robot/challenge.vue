<template>
  <view class="adventure">
    <uni-nav-bar title="星星闯关" :border="false" status-bar left-icon="left" background-color="var(--theme-bg)" color="var(--theme-ink)" @clickLeft="goBack" />
    <view class="board">
      <view v-if="passed" class="result" aria-live="polite">
        <view class="success">
          <image :src="portrait(growth(robot.energy).pose)" mode="aspectFit" />
          <view>
            <view class="title">{{ turn.gate === 10 ? '十关全过啦！' : '闯关成功！' }}获得 {{ 1 + turn.bonus }} 颗星</view>
            <view v-if="turn.gate === 10" class="extra">这一轮共收集了 15 颗星！</view>
            <view v-else-if="turn.bonus" class="extra">第五关的 2 颗奖励星也到手啦！</view>
          </view>
        </view>
        <view class="explain">{{ turn.question.explain }}</view>
        <view class="actions">
          <button class="ghost" @click="goHome">去喂小芽</button>
          <button class="primary" @click="nextGate">{{ turn.gate === 10 ? '再闯一轮' : '下一关' }}</button>
        </view>
      </view>
      <view class="puzzle">
        <view class="row">
          <text class="status is-doing">{{ gradeName }}{{ turn.question.subject }} · {{ turn.question.topic }}</text>
          <button v-if="!passed" class="help" @click="hint = !hint"><uni-icons type="help" size="17" color="var(--theme-primary)" /> {{ hint ? '收起提示' : '给点提示' }}</button>
        </view>
        <view class="question title">{{ turn.question.stem }}</view>
        <button v-for="choice in turn.question.options" :key="turn.question.no + choice.key"
          :disabled="passed || tried.includes(choice.key)" class="choice"
          :class="{ miss: tried.includes(choice.key), hit: passed && choice.key === turn.question.answer }" @click="pick(choice.key)">
          <text class="key">{{ choice.key }}</text>
          <text class="choice-text">{{ choice.text }}</text>
          <uni-icons v-if="passed && choice.key === turn.question.answer" type="checkbox-filled" color="#168766" size="23" />
          <uni-icons v-else-if="tried.includes(choice.key)" type="closeempty" color="#a26d33" size="22" />
        </button>
        <view v-if="!passed && (tried.length || hint)" class="hint">
          <text v-if="tried.length">再想一想，星星还在等你！</text>
          <view>{{ turn.question.hint }}</view>
        </view>
      </view>
      <view class="map">
        <view class="row">
          <text class="title">第 {{ turn.round }} 轮 · 第 {{ turn.gate }} / 10 关</text>
          <view class="stars"><image src="/static/robot/star.svg" />{{ robot.stars }}</view>
        </view>
        <view class="nodes">
          <view v-for="n in 10" :key="n" class="node" :class="{ done: n < turn.gate || (passed && n === turn.gate), now: n === turn.gate && !passed }">
            <image v-if="n < turn.gate || (passed && n === turn.gate)" src="/static/robot/star.svg" />
            <text v-else>{{ n }}</text>
            <text v-if="gateBonus(n)" class="bonus">+{{ gateBonus(n) }}</text>
          </view>
        </view>
        <view class="map-tip">每关得 1 颗星 · 第 5 关另加 2 颗，第 10 关另加 3 颗</view>
      </view>
      <button v-if="!passed" class="back" @click="goHome">回小屋喂小芽 · 进度自动保存</button>
    </view>
  </view>
</template>

<script setup>
import { nextTick, ref } from 'vue'
import { gradeName } from '@/domain/student.js'
import { goBack } from '@/pages/precision/navigation.js'
import { answerGate, readStudy } from '@/domain/study.js'
import { robotState, challenge, gateBonus, growth, portrait } from '@/domain/robot.js'

const robot = ref(robotState(readStudy().robot))
const turn = ref(challenge(robot.value))
const passed = ref(false)
const hint = ref(false)
const tried = ref(robot.value.tried)

function scrollToTop() {
  nextTick(() => uni.pageScrollTo({ scrollTop: 0, duration: 0 }))
}

function pick(key) {
  if (passed.value || tried.value.includes(key)) return
  try {
    const result = answerGate(robot.value.cleared, key)
    if (!result) return nextGate()
    robot.value = result.robot
    passed.value = result.correct
    if (result.correct) scrollToTop()
    else tried.value = result.robot.tried
  } catch {
    nextGate()
    uni.showToast({ title: '保存时遇到问题，请检查本机存储', icon: 'none' })
  }
}

function nextGate() {
  robot.value = robotState(readStudy().robot)
  turn.value = challenge(robot.value)
  tried.value = robot.value.tried
  passed.value = hint.value = false
  scrollToTop()
}

function goHome() {
  if (getCurrentPages().at(-2)?.route === 'pages/robot/index') uni.navigateBack()
  else uni.redirectTo({ url: '/pages/robot/index' })
}
</script>

<style scoped>
.adventure { background: var(--theme-bg); }
.board { max-width: 570px; margin: auto; padding: 8px 14px calc(24px + env(safe-area-inset-bottom)); color: var(--theme-ink); }
.map, .puzzle, .result { border-radius: 22px; padding: 16px 18px; box-shadow: 0 5px 16px #0000000a; }
.map { margin-top: 14px; background: linear-gradient(135deg, var(--theme-end), var(--theme-sky)); }
.stars, .nodes, .node, .choice, .key, .success, .help { display: flex; align-items: center; }
.stars { gap: 5px; padding: 4px 12px; background: #ffffffe5; color: #915210; border-radius: 24px; font-weight: 700; }
.stars image, .node image { width: 22px; height: 22px; }
.nodes { position: relative; justify-content: space-between; margin: 17px 0 25px; }
.nodes::before { content: ''; position: absolute; width: 100%; height: 5px; background: #ffffffb8; }
.node { position: relative; width: clamp(21px,6.2vw,35px); height: clamp(21px,6.2vw,35px); justify-content: center; border-radius: 50%; font-size: 14px; background: var(--theme-tint); color: var(--theme-muted); font-weight: 700; }
.node.now { color: white; background: var(--theme-primary); box-shadow: 0 0 0 3px #fff; }
.node.done { background: #fff6d5; }
.bonus { position: absolute; top: 100%; font-size: 12px; color: #88470a; }
.map-tip { color: var(--theme-ink); font-size: 13px; text-align: center; }
.puzzle, .result { background: white; }
.puzzle .status { flex-shrink: 1; min-width: 0; overflow-wrap: anywhere; }
.puzzle .status { flex-shrink: 1; }
.result { margin-bottom: 14px; }
.help { margin: 0; flex-shrink: 0; gap: 4px; padding: 0; font-size: 14px; color: var(--theme-primary); background: transparent; line-height: 34px; }
.choice { width: 100%; padding: 14px; font-size: 17px; line-height: 1.6; text-align: left; gap: 12px; margin-top: 12px; border-radius: 15px; border: 1.5px solid var(--theme-border); background: #fff; color: var(--theme-ink); }
.choice-text { flex: 1; }
.key { width: 28px; height: 28px; border-radius: 50%; background: var(--theme-soft); justify-content: center; color: var(--theme-primary); font-size: 15px; font-weight: bold; }
.choice[disabled] { background: #fff; color: var(--theme-muted); }
.choice.hit { background: #e3f9ef; border-color: #259a77; color: #076d4e; }
.choice.miss, .hint { background: #fff7e8; color: #8c5a24; border-color: #ffe7bc; }
.hint { margin-top: 15px; border-radius: 15px; line-height: 1.6; padding: 12px; font-size: 15px; }
.hint text { font-weight: 600; }
.success { gap: 8px; color: #137858; }
.success image { width: 74px; height: 74px; }
.extra { font-size: 14px; color: #925719; }
.explain { margin: 10px 0 16px; font-size: 16px; line-height: 1.6; }
.back { margin: 10px auto; padding: 0; color: var(--theme-muted); background: transparent; font-size: 14px; }
@media (max-width: 365px) {
  .map, .result, .puzzle { padding: 12px; }
  .node, .map-tip { font-size: 12px; }
  .success image { width: 56px; height: 56px; }
}
</style>
