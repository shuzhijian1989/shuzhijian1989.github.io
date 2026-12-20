<template>
  <view class="week">
    <view class="row">
      <text class="title">近七天学习</text>
      <button v-if="link" class="report-link" @click="openReport">学情报告 <uni-icons type="right" color="#1f6f5b" size="14" /></button>
      <text v-else class="muted">练习了 {{ summary.activeDays }} 天</text>
    </view>
    <view class="calendar">
      <view v-for="(day, i) in summary.days" :key="day.at" class="day" :class="{ today: i === 6, done: day.count }">
        <text>{{ i === 6 ? '今' : day.label }}</text>
        <view class="dot" :aria-label="day.count + ' 题'">
          <uni-icons v-if="day.count" type="checkmarkempty" color="#ffffff" size="19" />
          <text v-else>{{ new Date(day.at).getDate() }}</text>
        </view>
      </view>
    </view>
    <view class="metrics">
      <view><text class="num">{{ summary.count }}</text>答题数</view>
      <view><text class="num">{{ summary.count ? Math.round(summary.correct * 100 / summary.count) + '%' : '—' }}</text>正确率</view>
      <view><text class="num">{{ summary.activeDays }}</text>练习天数</view>
    </view>
  </view>
</template>

<script setup>
defineProps({ summary: { type: Object, required: true }, link: Boolean })
function openReport() {
  uni.navigateTo({ url: '/pages/mine/parent' })
}
</script>

<style scoped>
.week { display: flex; flex-direction: column; height: 100%; justify-content: space-between; gap: 18px; }
.report-link { border: 0; display: flex; align-items: center; margin: 0; line-height: 28px; padding: 0; background: none; color: #1f6f5b; font-size: 14px; }
.calendar, .metrics { display: flex; justify-content: space-between; align-items: center; }
.day, .metrics { color: #667b78; font-size: 13px; text-align: center; }
.dot { display: flex; align-items: center; justify-content: center; margin-top: 6px; color: #627672; width: 30px; height: 30px; background: #f4f7f6; border-radius: 50%; }
.today { color: #158065; font-weight: 600; }
.today .dot { background: #ebf9f4; color: #12725c; box-shadow: inset 0 0 0 1.5px #1d9d7c; }
.done .dot { background: #1d9878; }
.metrics { border-top: 1px solid #edf2f0; padding-top: 14px; }
.metrics > view { flex: 1; }
.num { display: block; color: #203e37; font-weight: 700; font-size: 24px; line-height: 1.3; margin-bottom: 3px; }
</style>
