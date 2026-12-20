<script>
import { watch } from 'vue'
import { isGirl, loadStudents, student } from './domain/student.js'

export default {
  onLaunch(options) {
    loadStudents()
    // #ifdef H5
    // H5 页面、弹窗和底部导航共享根节点，切换同学时同步换色。
    watch(isGirl, pink => {
      document.documentElement.dataset.theme = pink ? 'pink' : 'green'
    }, { immediate: true, flush: 'sync' })
    // #endif
    // 首次直接打开练习或报告的链接也要先选定学生。
    if (!student.value && options.path && options.path !== 'pages/login/index') {
      setTimeout(() => uni.reLaunch({ url: '/pages/login/index' }), 0)
    }
  }
}
</script>

<style>
:root, .theme-green {
  --theme-bg: #eff8f3;
  --theme-primary: #11745c;
  --theme-ink: #183f38;
  --theme-muted: #526f66;
  --theme-soft: #e1f5ec;
  --theme-tint: #f3fbf7;
  --theme-border: #dcece4;
  --theme-accent: #199c78;
  --theme-end: #bcf1dd;
  --theme-sky: #c3ecfa;
  --theme-hero: #8be0ca;
  --theme-shadow: #147b6026;
}
:root[data-theme="pink"], .theme-pink {
  --theme-bg: #fff2f7;
  --theme-primary: #ad396f;
  --theme-ink: #602842;
  --theme-muted: #805769;
  --theme-soft: #fce4ef;
  --theme-tint: #fff7fa;
  --theme-border: #f4dce8;
  --theme-accent: #d4508d;
  --theme-end: #ffcee2;
  --theme-sky: #eadcff;
  --theme-hero: #f5a7ce;
  --theme-shadow: #ab336b26;
  --theme-landscape: hue-rotate(150deg) saturate(.82);
}
:root[data-theme="pink"] .uni-tabbar__icon img {
  filter: hue-rotate(166deg) saturate(1.25);
}
page {
  background: var(--theme-bg);
  color: #1c2430;
  font-size: 16px;
  line-height: 1.5;
  font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
}

button {
  margin: 0;
  padding: 0 16px;
  line-height: 48px;
  font-size: 16px;
}

button::after,
uni-button::after {
  border: none !important;
}

.sheet {
  padding-bottom: 24px;
  max-width: 880px;
  margin: 0 auto;
  overflow-wrap: anywhere;
}

.card {
  margin: 12px 16px 0;
  padding: 16px;
  background: #ffffff;
  border: 1px solid var(--theme-border);
  border-radius: 16px;
}

.muted {
  color: #667085;
  font-size: 14px;
}

.title {
  font-size: 17px;
  font-weight: 600;
  line-height: 1.45;
}

.eyebrow {
  display: block;
  margin-bottom: 4px;
  color: #667085;
  font-size: 13px;
}

.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.status {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 999px;
  background: #eef1f4;
  color: #667085;
  font-size: 13px;
  line-height: 20px;
}

.status.is-doing {
  background: var(--theme-soft);
  color: var(--theme-primary);
}

.status.is-done {
  background: #e5f4ea;
  color: #1d7a45;
}

.status.is-skip {
  background: #f2f4f3;
  color: #98a2b3;
}

.status.is-weak {
  background: #fbf1e6;
  color: #9a5b16;
}

.mastery-text {
  display: block;
  margin-top: 8px;
}

.mastery-track {
  height: 6px;
  margin-top: 10px;
  border-radius: 999px;
  background: var(--theme-soft);
  overflow: hidden;
}

.mastery-track__bar {
  height: 100%;
  border-radius: 999px;
  background: var(--theme-primary);
}

.mastery-track__bar.is-weak {
  background: #c4843a;
}

.mastery-track__bar.is-done {
  background: #2f8f62;
}

.meter {
  height: 4px;
  margin-top: 10px;
  border-radius: 999px;
  background: var(--theme-soft);
  overflow: hidden;
}

.meter__bar {
  height: 100%;
  border-radius: 999px;
  background: var(--theme-primary);
}

.question {
  margin-top: 16px;
  font-size: 18px;
  line-height: 1.6;
}

.option {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 10px;
  padding: 14px 12px;
  border: 1px solid var(--theme-border);
  border-radius: 14px;
  background: #ffffff;
  box-sizing: border-box;
}

.option__key {
  width: 24px;
  height: 24px;
  border-radius: 12px;
  background: var(--theme-soft);
  color: var(--theme-primary);
  font-size: 13px;
  font-weight: 600;
  line-height: 24px;
  text-align: center;
  flex-shrink: 0;
}

.option__text {
  flex: 1;
  line-height: 1.5;
}

.option--on {
  border-color: var(--theme-primary);
  background: var(--theme-tint);
}

.option--on .option__key {
  background: var(--theme-primary);
  color: #ffffff;
}

.bottom-bar {
  padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  background: #ffffff;
  border-top: 1px solid var(--theme-border);
}

@media (min-width: 760px) {
  .bottom-bar {
    padding-inline: max(24px, calc((100% - 720px) / 2));
  }
  .card { padding: 22px; }
  .question { font-size: 21px; }
  .option { font-size: 18px; }
}

.primary {
  height: 48px;
  line-height: 48px;
  background: var(--theme-primary);
  color: #ffffff;
  border-radius: 14px;
  font-weight: 600;
}

.primary[disabled] {
  opacity: 0.45;
}

.ghost {
  flex: 1;
  height: 48px;
  line-height: 48px;
  background: var(--theme-soft);
  color: var(--theme-primary);
  border-radius: 14px;
  font-weight: 600;
}

.actions {
  display: flex;
  gap: 12px;
}

.actions .primary {
  flex: 1;
  width: auto;
}

.link {
  color: var(--theme-primary);
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.record {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  padding: 12px 0;
  border-bottom: 1px solid var(--theme-border);
}

.record:first-child {
  padding-top: 0;
}

.record:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.record__dot {
  width: 8px;
  height: 8px;
  margin-top: 8px;
  border-radius: 4px;
  background: var(--theme-primary);
  flex-shrink: 0;
}

.stack-item {
  margin-top: 14px;
}

.record-list {
  margin-top: 4px;
}
</style>
