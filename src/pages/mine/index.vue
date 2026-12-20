<template>
  <z-paging :refresher-enabled="false" :loading-more-enabled="false" :auto="false" :hide-empty-view="true">
    <template #top>
      <uni-nav-bar title="我的" :border="false" status-bar background-color="var(--theme-bg)" color="var(--theme-ink)" />
    </template>
    <view class="sheet">
      <view class="card profile">
        <image class="buddy" :src="portrait(growth(robotState(study.robot).energy).pose)" mode="aspectFit" @click="openRobot" />
        <view class="identity">
          <view class="title">{{ student?.name }} <text class="muted">{{ student?.gender }}生</text></view>
          <text class="muted">{{ classLabel }} · 上册</text>
        </view>
        <button class="edit" @click="openEntry({ url: '/pages/login/index?mode=edit' })">修改资料</button>
      </view>
      <view class="card"><week-progress :summary="summary" link /></view>
      <view class="card menu">
        <view v-for="item in entries" :key="item.url" class="menu-item" @click="openEntry(item)">
          <uni-icons :type="item.icon" color="var(--theme-primary)" size="22" />
          <text class="label">{{ item.title }}</text>
          <view class="chevron" />
        </view>
        <button class="switch" @click="openEntry({ url: '/pages/login/index?mode=switch' })">切换学生 / 添加同学</button>
      </view>
      <button class="quiet" @click="reset">清空本地学习记录</button>
    </view>
  </z-paging>
</template>

<script setup>
// 我的入口。家长页只读，没有管控。
const entries = [
  { title: '机器人小屋 · 闯关与喂养', icon: 'star-filled', url: '/pages/robot/index' },
  { title: '家长学情', icon: 'staff', url: '/pages/mine/parent' },
  { title: '学习记录', icon: 'calendar', url: '/pages/mine/records' },
  { title: '错题库', icon: 'compose', url: '/pages/mine/wrongs' },
  { title: '数学拓展掌握度', icon: 'medal', url: '/pages/mine/report' },
  { title: '期中试卷', icon: 'list', url: '/pages/mine/paper' },
  { title: '教材与同步题库', icon: 'folder-add', url: '/pages/mine/textbook' }
]

// 学习进度
import { useStudySummary } from '@/store/summary.js'
import { clearStudy } from '@/domain/study.js'
import { clearQuizWrongs } from '@/domain/quiz-wrongs.js'
import { growth, portrait, robotState } from '@/domain/robot.js'
import { openRobot } from '@/pages/precision/navigation.js'
import { student, classLabel } from '@/domain/student.js'

const { store, summary, refresh, study } = useStudySummary()

/** 打开二级页。 */
function openEntry(item) {
  if (item.url === '/pages/mine/wrongs') {
    uni.switchTab({ url: item.url })
    return
  }
  uni.navigateTo({ url: item.url })
}

/** 清空本地进度。没有账号接口，只清本机。 */
function reset() {
  uni.showModal({
    title: '清空本地学习记录？',
    content: `将删除${student.value.name}在本机所有年级的作答、错题、学习进度、机器人与星星、问老师对话，无法恢复。其他同学不受影响。`,
    confirmText: '清空',
    confirmColor: '#b34132',
    success: ({ confirm }) => {
      if (!confirm) return
      clearStudy()
      clearQuizWrongs()
      store.reset()
      refresh()
      uni.showToast({ title: '已清空', icon: 'none' })
    }
  })
}
</script>

<style scoped>
.profile { display: flex; align-items: center; gap: 12px; background: var(--theme-soft); }
.identity { flex: 1; min-width: 0; overflow-wrap: anywhere; }
.edit, .switch { background: white; color: var(--theme-ink); border-radius: 12px; padding: 0 10px; line-height: 38px; font-size: 14px; font-weight: 600; }
.switch { background: var(--theme-tint); line-height: 44px; margin: 8px 0; font-size: 16px; }
.buddy { width: 84px; height: 72px; }
@media (max-width: 380px) { .profile { gap: 7px; padding-inline: 10px; } .buddy { width: 48px; } }
.label { margin-left: 12px; flex: 1; }
.menu {
  padding-top: 4px;
  padding-bottom: 4px;
}

.menu-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 52px;
  border-bottom: 1px solid var(--theme-border);
}

.menu-item:last-child {
  border-bottom: none;
}

.chevron {
  width: 8px;
  height: 8px;
  border-right: 2px solid var(--theme-border);
  border-bottom: 2px solid var(--theme-border);
  transform: rotate(-45deg);
}

.quiet {
  margin: 8px 16px 0;
  height: 44px;
  line-height: 44px;
  background-color: transparent;
  color: #8a6244;
  font-size: 14px;
}

uni-button.quiet {
  background-color: transparent;
}
</style>
