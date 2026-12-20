const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const memory = {}
const storage = {
  getStorageSync: key => memory[key],
  setStorageSync: (key, value) => { memory[key] = value },
  removeStorageSync: key => { delete memory[key] }
}
const context = vm.createContext({ uni: storage, studentKey: key => key })
const storageCode = ['storage', 'quiz-wrongs'].map(file => fs.readFileSync(`src/domain/${file}.js`, 'utf8')
  .replace(/^import .*$/gm, '').replace(/export /g, '')).join('\n')
vm.runInContext(storageCode, context)
const run = code => vm.runInContext(code, context)
assert.equal(run('readQuizWrongs().length'), 0)
run("saveQuizWrong({ subject: '语文', no: 5, score: 5, full: 5 })")
assert.equal(run('readQuizWrongs().length'), 0, '首次满分不入库')
run("saveQuizWrong({ subject: '数学', no: 1, score: 0, full: 5, input: '>' })")
assert.equal(run('readQuizWrongs().length'), 1)
run("saveQuizWrong({ subject: '数学', no: 1, score: 2, full: 5, input: '=' })")
assert.equal(run('readQuizWrongs().length'), 1)
assert.equal(run('readQuizWrongs()[0].mistakes'), 2)
assert.equal(run('readQuizWrongs()[0].input'), '=')
run("saveQuizWrong({ subject: '语文', no: 1, score: 0, full: 5, handwriting: [[{ x: 1, y: 2 }]] })")
assert.equal(run('readQuizWrongs().length'), 2)
assert.equal(run('readQuizWrongs()[0].handwriting[0][0].x'), 1)
run("saveQuizWrong({ subject: '数学', no: 1, score: 5, full: 5 })")
assert.equal(run('readQuizWrongs().length'), 2)
assert.equal(run('readQuizWrongs()[1].mistakes'), 2)
assert.equal(run('readQuizWrongs()[1].corrected'), true)
assert.equal(run('readQuizWrongs()[1].input'), '=')
assert.equal(run('readQuizWrongs()[1].score'), 2, '正确订正时保留原错答得分')
assert.equal(run('readQuizWrongs()[0].corrected'), false, '订正不得影响另一科同题号')
const reopened = vm.createContext({ uni: storage, studentKey: key => key })
vm.runInContext(storageCode, reopened)
assert.equal(vm.runInContext('readQuizWrongs().length', reopened), 2)
assert.equal(vm.runInContext('quizWrongStats(readQuizWrongs()).corrected', reopened), 1)
run("saveQuizWrong({ subject: '语文', no: 1, score: 5, full: 5 })")
assert.equal(run('readQuizWrongs()[0].handwriting[0][0].x'), 1, '订正保留原笔迹')
assert.equal(run('quizWrongStats(readQuizWrongs()).pending'), 0)
run("saveQuizWrong({ subject: '数学', no: 1, score: 3, full: 5, input: '<' })")
assert.equal(run('quizWrongStats(readQuizWrongs()).pending'), 1, '再次失分恢复待订正')
assert.equal(run('readQuizWrongs()[0].input'), '<')
assert.equal(run('readQuizWrongs()[0].mistakes'), 3)
run("const source = { subject: '数学', no: 1, topic: '比大小' }")
assert.equal(run('isSimilarQuizQuestion(source, source)'), false)
assert.equal(run("isSimilarQuizQuestion(source, { ...source, no: 2, topic: '加法' })"), false)
assert.equal(run("isSimilarQuizQuestion(source, { ...source, no: 2, subject: '语文' })"), false)
assert.equal(run('isSimilarQuizQuestion(source, { ...source, no: 2 })'), true)
memory['midterm-quiz-wrongs-v1'] = JSON.stringify([{ id: '数学-1', subject: '数学', no: 1, mistakes: 4 }])
assert.equal(run('readQuizWrongs()[0].corrected'), false, '旧记录默认为待订正')
run("saveQuizWrong({ subject: '数学', no: 1, score: 5, full: 5 })")
assert.equal(run('readQuizWrongs()[0].mistakes'), 4)
assert.equal(run('readQuizWrongs()[0].corrected'), true)
run('clearQuizWrongs()')
assert.equal(run('quizWrongStats(readQuizWrongs()).total'), 0)

// 同一页展示语数练习与精准学错题。按题目计数，并核对筛选后的跳转参数。
const { computed, ref } = require('vue')
const quizQuestions = [
  { subject: '数学', no: 1, topic: '比大小' },
  { subject: '数学', no: 2, topic: '比大小' },
  { subject: '语文', no: 7, topic: '笔顺' }
]
const wrongGroups = [{ kpId: 'kp-hm', items: [{ itemId: 'old' }, { itemId: 'done', corrected: true }] }]
let onShow, url, tutorItem
storage.navigateTo = options => { url = options.url }
Object.assign(context, {
  computed, ref, quizQuestions, currentBank: () => ({ questionBank: quizQuestions }),
  onShow: callback => { onShow = callback },
  useLearningStore: () => ({
    wrongGroups,
    openWrong: kpId => 'practice-' + kpId,
    openTutor: itemId => { tutorItem = itemId }
  })
})
run('saveQuizWrong({ ...quizQuestions[0], score: 0, full: 5 }); saveQuizWrong({ ...quizQuestions[2], score: 0, full: 5 })')
const page = fs.readFileSync('src/pages/mine/wrongs.vue', 'utf8')
run(page.split('<script setup>')[1].split('</script>')[0].replace(/^import .*$/gm, ''))
onShow()
assert.equal(run('counts.value.total'), 4)
assert.equal(run('counts.value.pending'), 3)
run("subject.value = '语文'")
assert.equal(run('shownGroups.value.length'), 0)
assert.equal(run('shownQuiz.value[0].hasSimilar'), false, '独有考点不显示举一反三')
run("subject.value = '英语'")
assert.equal(run('counts.value.total'), 0, '英语筛选不包含数学拓展题')
run("subject.value = '数学'; status.value = 'pending'")
assert.equal(run('shownGroups.value[0].items.length'), 1)
assert.equal(run('shownQuiz.value[0].hasSimilar'), true)
run("openQuiz(shownQuiz.value[0], 'similar')")
assert.equal(decodeURIComponent(url), '/pages/today/quiz?mode=similar&id=数学-1')
run("openQuiz(shownQuiz.value[0], 'retry')")
assert.equal(decodeURIComponent(url), '/pages/today/quiz?mode=retry&id=数学-1')
run("saveQuizWrong({ ...quizQuestions[0], score: 5, full: 5 })")
onShow()
assert.equal(run('shownQuiz.value.length'), 0, '订正后回页刷新')
run('practice(shownGroups.value[0])')
assert.equal(url, '/pages/precision/practice?nodeId=practice-kp-hm')
run('askTeacher(shownGroups.value[0].items[0])')
assert.equal(tutorItem, 'old')
assert.equal(url, '/pages/tutor/index')
run("status.value = 'corrected'")
assert.equal(run('counts.value.corrected'), 2)
assert.equal(run('shownGroups.value[0].items[0].itemId'), 'done')
assert.equal(run('shownQuiz.value[0].id'), '数学-1')
const pages = JSON.parse(fs.readFileSync('src/pages.json', 'utf8'))
storage.switchTab = options => { url = options.url }
run('goToday()')
assert.equal(url, '/pages/today/index')
assert.ok(pages.tabBar.list.some(item => '/' + item.pagePath === url))
for (const path of ['pages/today/quiz', 'pages/precision/practice', 'pages/tutor/index']) {
  assert.ok(pages.pages.some(item => item.path === path))
  assert.ok(!pages.tabBar.list.some(item => item.pagePath === path))
}
assert.equal(pages.tabBar.list.find(item => item.pagePath === 'pages/mine/wrongs')?.text, '错题库')
console.log('通过：错题去重、部分分收录、跨学科区分、笔迹保留、订正与再错、同类题筛选、旧记录迁移、清空和导航。')
