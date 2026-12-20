<template>
  <view v-if="example" class="example">
    <text class="label">换个数试一试</text>
    <view class="prompt">{{ example.prompt }}</view>
    <view class="choices">
      <button
        v-for="(value, i) in example.values" :key="value" class="choice"
        :class="{ selected: i === index }" :aria-pressed="i === index" @click="index = i"
      >{{ value }} {{ example.unit }}</button>
    </view>
    <view class="formula" aria-live="polite">{{ example.formula(example.values[index]) }}</view>
    <text class="muted">{{ example.tip }}</text>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({ point: String })
const index = ref(0)

// 例题与必答节点分开，切换数值不记录为作答。
const examples = {
  'kp-hm': {
    prompt: '上完 1 小时的课，再休息多久？',
    values: [5, 10, 15], unit: '分',
    formula: n => `60 + ${n} = ${60 + n} 分`,
    tip: '先把 1 小时换成 60 分，再加上休息的时间。'
  },
  'kp-ms': {
    prompt: '跳绳 1 分钟，再跳多久？',
    values: [10, 20, 30], unit: '秒',
    formula: n => `60 + ${n} = ${60 + n} 秒`,
    tip: '前 1 分钟是 60 秒，再加上后面跳绳的时间。'
  },
  'kp-elapsed': {
    prompt: '早上 8 时出门，你想几点回家？',
    values: [9, 10, 11], unit: '时',
    formula: n => `${n} − 8 = ${n - 8} 时`,
    tip: '出门的时刻不变，回家越晚，在外面的时间就越长。'
  },
  'kp-peri': {
    prompt: '三角形两条边长 4 厘米和 6 厘米，选一选第三条边的长度。',
    values: [3, 4, 5], unit: '厘米',
    formula: n => `4 + 6 + ${n} = ${10 + n} 厘米`,
    tip: '只改变一条边，这条边增加多少，周长就增加多少。'
  },
  'kp-rect': {
    prompt: '长方形的长是 6 厘米，试着改变宽。',
    values: [1, 2, 3], unit: '厘米',
    formula: n => `(6 + ${n}) × 2 = ${(6 + n) * 2} 厘米`,
    tip: '两条宽一样长。宽增加 1 厘米，周长增加 2 厘米。'
  },
  'kp-square': {
    prompt: '给正方形相框选一个边长，算算一圈有多长。',
    values: [10, 11, 12], unit: '厘米',
    formula: n => `${n} × 4 = ${n * 4} 厘米`,
    tip: '四条边一样长。边长增加 1 厘米，周长增加 4 厘米。'
  }
}
const example = computed(() => examples[props.point])
</script>

<style scoped>
.example { padding: 16px; margin-top: 18px; background: var(--theme-tint); border-radius: 14px; }
.label { font-weight: 600; color: var(--theme-ink); font-size: 14px; }
.prompt { margin-top: 8px; }
.choices { display: flex; gap: 8px; margin: 14px 0; }
.choice { flex: 1; padding: 0; margin: 0; background: #fff; border: 1px solid var(--theme-border); border-radius: 12px; line-height: 42px; color: var(--theme-ink); font-size: 15px; }
.selected { color: #fff; background: var(--theme-primary); border-color: var(--theme-primary); }
.formula { padding-bottom: 6px; font-weight: 700; font-size: 19px; color: var(--theme-ink); }
@media (max-width: 355px) {
  .example { padding: 12px; }
  .choice { font-size: 14px; }
  .formula { font-size: 17px; }
}
</style>
