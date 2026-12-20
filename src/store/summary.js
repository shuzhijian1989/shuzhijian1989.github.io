import { computed, ref, shallowRef } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useLearningStore } from './learning.js'
import { learningSummary, readStudy, savedRound } from '@/domain/study.js'
import { readQuizWrongs } from '@/domain/quiz-wrongs.js'

/** 两套独立存档在页面重新可见时汇总，兼容旧记录没有日期的情况。 */
export function useStudySummary() {
  const store = useLearningStore()
  const study = shallowRef(readStudy())
  const wrongs = shallowRef([])
  const now = ref(Date.now())
  function refresh() {
    now.value = Date.now()
    study.value = readStudy()
    try {
      wrongs.value = readQuizWrongs()
    } catch {
      wrongs.value = []
      uni.showToast({ title: '练习错题读取失败', icon: 'none' })
    }
  }
  onShow(refresh)
  return {
    store, now, refresh, study,
    summary: computed(() => learningSummary(study.value, wrongs.value, store, now.value)),
    daily: computed(() => savedRound(study.value, 'daily')),
    midterm: computed(() => savedRound(study.value, 'midterm'))
  }
}
