<template>
  <view v-if="!student || editing || switching || warning" class="welcome" :class="previewGender === '女' ? 'theme-pink' : 'theme-green'">
    <view class="wrap">
      <view class="row top">
        <view class="brand"><image src="/static/study/sun.svg" />小芽学习机</view>
        <button v-if="student" class="cancel" @click="cancel">返回</button>
      </view>
      <view class="greeting">
        <view class="headline">{{ editing ? '修改我的资料' : switching ? '今天谁来学习？' : '你好，新同学！' }}</view>
        <view class="sub">{{ editing ? '升年级，小芽也会陪着你。' : '和小芽一起学习、闯关！' }}</view>
        <image class="friend" :src="portrait(1, previewGender || '女')" mode="aspectFit" />
        <image class="sparkle" src="/static/robot/star.svg" mode="aspectFit" />
      </view>
      <view v-if="switching && students.length" class="recent">
        <view class="label">选择已有同学</view>
        <button v-for="p in students" :key="p.id" class="person" @click="submit(p.id)">
          <image :src="portrait(1, p.gender)" mode="aspectFit" />
          <view class="who">{{ p.name }}<view class="muted">{{ grades[p.grade - 1] }}{{ p.className }}</view></view>
          <text v-if="p.id === student?.id" class="current">当前</text>
          <uni-icons type="right" color="var(--theme-primary)" size="15" />
        </button>
      </view>
      <view v-if="profileError" class="form">
        <view class="warning" role="alert">{{ profileError }}</view>
        <button class="enter" @click="retryLoad">重新读取</button>
      </view>
      <view v-else class="form">
        <view v-if="!editing" class="heading">{{ switching ? '添加新同学' : '学生登录' }}</view>
        <view class="field">
          <view class="label">姓名</view>
          <input class="entry" v-model="form.name" aria-label="姓名" placeholder="请输入姓名" :maxlength="20" />
        </view>
        <view class="field">
          <view class="label">性别</view>
          <view class="pair">
            <button v-for="gender in ['男','女']" :key="gender" class="select gender" :class="{ active: form.gender === gender }"
              :aria-pressed="form.gender === gender" @click="form.gender = gender">
              <image :src="portrait('baby', gender)" mode="aspectFit" />{{ gender }}生
              <uni-icons v-if="form.gender === gender" type="checkbox-filled" size="18" color="var(--theme-primary)" />
            </button>
          </view>
        </view>
        <view class="field">
          <view class="label">年级</view>
          <view class="pair">
            <button v-for="(grade, n) in grades" :key="grade" class="select grade" :class="{ active: form.grade === n + 1 }"
              :aria-pressed="form.grade === n + 1" @click="form.grade = n + 1">
              {{ grade }} <uni-icons v-if="form.grade === n + 1" type="checkbox-filled" size="18" color="var(--theme-primary)" />
            </button>
          </view>
        </view>
        <view class="field">
          <view class="label">班级</view>
          <input v-model="form.className" class="entry class-input" aria-label="班级" placeholder="例如 3 班或向日葵班" :maxlength="17" confirm-type="done" @confirm="submit()" />
        </view>
        <view class="warning" v-if="warning" role="alert">{{ warning }}</view>
        <button class="enter" :disabled="saving" @click="submit()">
          {{ editing ? '保存资料' : '进入学习' }}<uni-icons type="arrowthinright" color="#ffffff" size="23" />
        </button>
      </view>
      <view class="foot">资料和学习进度只保存在这台设备上</view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { onLoad, onReady } from '@dcloudio/uni-app'
import { student, students, grades, loadStudents, profileError, saveStudent, selectStudent } from '@/domain/student.js'
import { portrait } from '@/domain/robot.js'
import { useLearningStore } from '@/store/learning.js'
import { goBack } from '@/pages/precision/navigation.js'

const store = useLearningStore()
const form = reactive({ name: '', gender: '', grade: 0, className: '' })
const editing = ref(false)
const switching = ref(false)
const saving = ref(false)
const warning = ref('')
watch(form, () => { warning.value = '' })
const previewGender = computed(() => form.gender || student.value?.gender)

onLoad(query => {
  editing.value = !!student.value && query.mode === 'edit'
  switching.value = students.value.length > 0 && (!student.value || query.mode === 'switch')
  if (editing.value) Object.assign(form, student.value)
})

onReady(() => {
  if (student.value && !editing.value && !switching.value) enter()
})

function cancel() {
  if (!saving.value) goBack()
}

function retryLoad() {
  loadStudents()
  if (student.value) {
    store.$reset()
    enter()
  } else switching.value = students.value.length > 0
}

function enter() {
  uni.reLaunch({ url: '/pages/today/index', fail: () => {
    saving.value = false
    warning.value = '暂时无法进入首页，请重试'
  } })
}

function submit(id) {
  if (saving.value) return
  saving.value = true
  warning.value = ''
  try {
    if (id) selectStudent(id)
    else saveStudent(form, editing.value)
    store.$reset()
    enter()
  } catch (error) {
    saving.value = false
    warning.value = error.message || '未能保存资料，请检查本机存储后重试'
  }
}
</script>

<style scoped>
.welcome { min-height: 100vh; box-sizing: border-box; color: var(--theme-ink); background: radial-gradient(ellipse at 80% 0%, #fff2cd, transparent 32%),linear-gradient(155deg,var(--theme-end),var(--theme-tint) 60%,var(--theme-bg)); }
.wrap { padding: calc(24px + var(--status-bar-height)) 18px calc(22px + env(safe-area-inset-bottom)); max-width: 480px; margin: auto; }
.top { height: 36px; }
.brand, .select, .enter, .person { display: flex; gap: 9px; align-items: center; }
.brand { font-size: 17px; font-weight: 700; }
.brand image { width: 27px; height: 27px; }
.cancel { background: #ffffffa8; margin: 0; color: var(--theme-ink); font-size: 14px; line-height: 34px; border-radius: 18px; }
.greeting { position: relative; padding: 0 0 0 8px; height: clamp(124px, 18vh, 172px); display: flex; flex-direction: column; justify-content: center; }
.headline { font-size: clamp(25px, 6.3vw, 34px); font-weight: 800; letter-spacing: .02em; }
.sub { width: 62%; font-size: 15px; color: var(--theme-muted); margin-top: 7px; }
.friend { position: absolute; width: 36%; height: 104%; bottom: -5px; right: 1%; }
.sparkle { position: absolute; width: 5%; height: 18%; right: 2%; top: 14%; transform: rotate(15deg); }
.form, .recent { position: relative; background: #fff; padding: 22px 24px 24px; border-radius: 26px; box-shadow: 0 10px 36px #1b544410; }
.heading { font-size: 21px; font-weight: 700; }
.field + .field, .heading + .field { margin-top: 18px; }
.label { font-size: 16px; font-weight: 600; margin-bottom: 8px; }
.entry, .select { color: var(--theme-ink); background: var(--theme-tint); border: 1.5px solid var(--theme-border); border-radius: 14px; font-size: 17px; box-sizing: border-box; height: 50px; }
.entry { padding: 0 14px; }
.pair { display: flex; gap: 12px; }
.select { flex: 1; justify-content: center; margin: 0; padding: 0 4px; line-height: 1.4; font-weight: 600; }
.gender { height: 64px; }
.gender image { width: 46px; height: 50px; }
.select.active { border-color: var(--theme-accent); background: var(--theme-soft); color: var(--theme-primary); }
.enter { background: var(--theme-primary); color: white; width: 100%; margin-top: 24px; line-height: 52px; justify-content: center; border-radius: 16px; font-size: 18px; font-weight: 600; }
.foot { color: var(--theme-muted); font-size: 13px; text-align: center; padding-top: 18px; }
.warning { color: #a04426; margin-top: 12px; font-size: 15px; }
.recent { margin-bottom: 16px; padding-block: 16px 10px; }
.person { padding: 10px 0; width: 100%; background: transparent; line-height: 1.55; color: var(--theme-ink); }
.person + .person { border-top: 1px solid var(--theme-border); }
.person image { width: 47px; height: 52px; }
.who { flex: 1; text-align: left; font-weight: 600; overflow-wrap: anywhere; }
.current { color: var(--theme-primary); font-size: 14px; }
@media (max-width: 380px), (max-height: 740px) {
  .wrap { padding: calc(12px + var(--status-bar-height)) 12px 18px; }
  .form, .recent { padding: 15px; border-radius: 19px; }
  .field + .field, .heading + .field { margin-top: 11px; }
  .greeting { height: 105px; }
  .headline { font-size: 23px; }
  .sub { font-size: 13px; }
  .gender { gap: 3px; height: 54px; }
  .entry, .grade { height: 44px; }
  .enter { margin-top: 18px; }
  .label { margin-bottom: 5px; }
}
</style>
