/** 从首页或课程目录进入后保留返回入口。连续闯关只替换当前步骤。 */
export function openTask(task, replace = false) {
  let url = '/pages/precision/diagnostic'
  if (task.type === '微课') url = `/pages/lesson/player?lessonId=${task.lessonId}`
  if (task.type === '练习') url = `/pages/precision/practice?nodeId=${encodeURIComponent(task.id)}`
  if (replace) uni.redirectTo({ url })
  else uni.navigateTo({ url })
}

export function goBack() {
  if (getCurrentPages().length > 1) uni.navigateBack()
  else uni.switchTab({ url: '/pages/today/index' })
}

/** 从小屋出发做练习后，优先返回原来的小屋，避免重复叠加页面。 */
export function openRobot() {
  const pages = getCurrentPages()
  const index = pages.findIndex(page => page.route === 'pages/robot/index')
  if (index >= 0) uni.navigateBack({ delta: pages.length - index - 1 })
  else uni.navigateTo({ url: '/pages/robot/index' })
}

/** 路径入口仍在栈里时直接返回，避免重复打开结果页。 */
export function showResult() {
  const pages = getCurrentPages()
  const previous = pages[pages.length - 2]
  if (previous?.route === 'pages/precision/result') uni.navigateBack()
  else uni.redirectTo({ url: '/pages/precision/result' })
}
