<template>
  <view class="handwriting-board" :class="{ scratch: !localEnabled }">
    <view class="board-toolbar">
      <text>{{ localEnabled ? '手写作答' : '草稿纸（不计分）' }}</text>
      <button size="mini" @click="undo">撤销</button>
      <button size="mini" @click="clear">清空</button>
    </view>
    <!-- #ifdef H5 -->
    <canvas ref="surface" canvas-id="answer-handwriting" class="writing-canvas" :disable-scroll="true" />
    <!-- #endif -->
    <!-- #ifndef H5 -->
    <canvas canvas-id="answer-handwriting" class="writing-canvas" :disable-scroll="true"
      @touchstart="begin" @touchmove.stop.prevent="move" @touchend="end" @touchcancel="end" />
    <!-- #endif -->
    <text class="board-hint">{{ localEnabled ? '数字和 > < = + - 可直接手写后提交，自动识别评分。数字之间留空隙，写在同一行。' : '本题按输入框的文字评分，可使用手机输入法手写。' }}</text>
    <input :value="modelValue" class="board-answer" :placeholder="localEnabled ? '也可直接输入答案' : '在这里输入答案（可用手机手写输入法）'"
      @input="inputText" />
  </view>
</template>

<script setup>
import { getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue'
defineProps({ modelValue: { type: String, default: '' }, localEnabled: { type: Boolean, default: false } })
const emit = defineEmits(['update:modelValue', 'change', 'typing'])
function inputText(event) { emit('update:modelValue', event.detail.value); emit('typing') }
const instance = getCurrentInstance()
let context
let strokes = []
let active = null
// #ifdef H5
// uni-canvas 会包装鼠标事件，丢掉 offsetX、offsetY 和 buttons。
// 在组件根节点接收原生指针事件，包括落在 canvas 上层透明容器的笔画。
const surface = ref(null)
function bindPointerEvents(root) {
  const canvas = root.querySelector('canvas') || root
  let pointerId = null
  function localPoint(event) {
    const rect = canvas.getBoundingClientRect()
    return {
      x: Math.max(0, Math.min(rect.width, event.clientX - rect.left)),
      y: Math.max(0, Math.min(rect.height, event.clientY - rect.top))
    }
  }
  function down(event) {
    if (pointerId !== null || event.button !== 0) return
    event.preventDefault()
    pointerId = event.pointerId
    root.setPointerCapture(pointerId)
    begin(localPoint(event))
  }
  function drag(event) {
    if (event.pointerId === pointerId) move(localPoint(event))
  }
  function finish(event) {
    if (event.pointerId !== pointerId) return
    pointerId = null
    end()
  }
  const handlers = { pointerdown: down, pointermove: drag, pointerup: finish, pointercancel: finish, lostpointercapture: finish }
  for (const [name, fn] of Object.entries(handlers)) root.addEventListener(name, fn)
  return () => {
    for (const [name, fn] of Object.entries(handlers)) root.removeEventListener(name, fn)
  }
}
let unbind
onBeforeUnmount(() => unbind?.())
// #endif
function render() {
  if (!context) return
  context.clearRect(0, 0, 2000, 2000)
  context.setStrokeStyle('#1c2430')
  context.setLineWidth(4)
  context.setLineCap('round')
  context.setLineJoin('round')
  for (const stroke of strokes) {
    context.beginPath()
    context.moveTo(stroke[0].x, stroke[0].y)
    if (stroke.length === 1) context.lineTo(stroke[0].x + 0.1, stroke[0].y + 0.1)
    for (const p of stroke.slice(1)) context.lineTo(p.x, p.y)
    context.stroke()
  }
  context.draw()
}
function begin(event) {
  const { x, y } = event.touches?.[0] || event
  if (active || !Number.isFinite(x) || !Number.isFinite(y)) return
  active = [{ x, y }]
  strokes.push(active)
  render()
}
function move(event) {
  if (!active) return
  const { x, y } = event.touches?.[0] || event
  if (!Number.isFinite(x) || !Number.isFinite(y)) return
  active.push({ x, y })
  render()
}
function publish() { emit('change', strokes.map(stroke => stroke.map(p => ({ ...p })))) }
function end() { if (!active) return; active = null; publish() }
function undo() { active = null; strokes.pop(); render(); publish() }
function clear() { active = null; strokes = []; render(); publish() }
onMounted(() => {
  context = uni.createCanvasContext('answer-handwriting', instance.proxy)
  // #ifdef H5
  unbind = bindPointerEvents(surface.value.$el || surface.value)
  // #endif
  render()
})
</script>

<style scoped>
.handwriting-board { margin-top: 12px; }
.scratch { display: flex; flex-direction: column; }
.scratch .board-answer { order: -2; }
.scratch .board-hint { order: -1; margin-bottom: 18px; }
.scratch .writing-canvas { height: 150px; }
.board-toolbar { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
.board-toolbar text { flex: 1; }
.board-toolbar button { margin: 0; }
.writing-canvas { width: 100%; height: 260px; background: #fff; border: 1px solid #cfe3db; border-radius: 12px; touch-action: none; user-select: none; cursor: crosshair; }
.board-hint { display: block; margin: 8px 0; color: #667085; font-size: 13px; }
.board-answer { height: 44px; padding: 0 12px; background: var(--theme-bg); border-radius: 12px; }
</style>
