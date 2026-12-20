<template>
  <uni-popup ref="panel" type="bottom" background-color="#fff">
    <scroll-view scroll-y class="book">
      <view class="content">
        <view class="row">
          <text class="title">小芽的成长图鉴</text>
          <button class="close" aria-label="关闭成长图鉴" @click="panel.close()"><uni-icons type="closeempty" size="22" /></button>
        </view>
        <view class="preview">
          <image class="model" :src="portrait(selected.pose)" mode="aspectFit" />
          <view class="details">
            <view class="tag">Lv.{{ index + 1 }} · 累计 {{ selected.at }} 点</view>
            <view class="name">{{ stageName(selected) }}</view>
            <view>{{ selected.greeting }}</view>
            <view v-if="index" class="cost">从上一级再攒 {{ selected.at - stages[index - 1].at }} 点</view>
            <view class="distance">{{ energy < selected.at ? '还差 ' + (selected.at - energy) + ' 点能量' : '已解锁' }}</view>
          </view>
        </view>
        <view class="forms">
          <button v-for="(item, i) in stages" :key="item.at" class="form"
            :class="{ picked: i === index }" @click="index = i" :aria-pressed="index === i">
            <image :src="portrait(item.pose)" mode="aspectFit" />
            <view>{{ stageName(item) }}</view>
            <text :class="{ unlocked: item.at <= energy }">{{ item.at <= energy ? '已解锁' : item.at + ' 能量' }}</text>
          </button>
        </view>
        <view class="note">点图看升级条件。升到 Lv.{{ stages.length + 1 }} 需要再攒 {{ nextCost }} 点，之后每次升级多攒 {{ levelIncrement }} 点。</view>
      </view>
    </scroll-view>
  </uni-popup>
</template>

<script setup>
import { computed, ref } from 'vue'
import { growth, levelIncrement, portrait, stages, stageName } from '@/domain/robot.js'

defineProps({ energy: { type: Number, required: true } })
const panel = ref(null)
const index = ref(stages.length - 1)
const nextCost = growth(stages.at(-1).at).target - stages.at(-1).at
const selected = computed(() => stages[index.value])
defineExpose({ open() {
  index.value = stages.length - 1
  panel.value.open()
} })
</script>

<style scoped>
.book { max-height: 86vh; }
.content { max-width: 550px; padding: 6px 16px calc(18px + env(safe-area-inset-bottom)); margin: auto; }
.close { background: transparent; margin: 0; padding: 0; min-width: 42px; }
.preview { display: flex; align-items: center; border-radius: 20px; overflow: hidden; background: radial-gradient(circle at 24% 45%, #fff9c3, transparent 46%), linear-gradient(135deg,var(--theme-sky),var(--theme-end)); }
.model { width: 54%; height: clamp(168px, 49vw, 250px); }
.details { flex: 1; padding: 14px 12px 14px 4px; font-size: 14px; line-height: 1.5; }
.name { font-size: 23px; font-weight: 800; margin-block: 4px; }
.tag, .distance { font-size: 13px; font-weight: 600; color: var(--theme-primary); }
.cost { margin-top: 10px; font-size: 13px; }
.distance { margin-top: 3px; }
.forms { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 8px; margin-block: 16px; }
.form { padding: 6px 0; width: 100%; line-height: 1.6; font-weight: 600; color: var(--theme-ink); font-size: 14px; border: 2px solid transparent; border-radius: 14px; background: var(--theme-bg); }
.picked { border-color: var(--theme-accent); background: var(--theme-soft); }
.form image { width: 95%; height: clamp(60px, 18vw, 92px); display: block; margin: auto; }
.form text, .note { font-weight: 400; font-size: 13px; color: var(--theme-muted); }
.form .unlocked { color: var(--theme-primary); }
@media (max-width: 370px) {
  .content { padding-inline: 12px; }
  .forms { gap: 5px; }
  .form, .details { font-size: 13px; }
  .form text, .tag, .distance { font-size: 12px; }
}
</style>
