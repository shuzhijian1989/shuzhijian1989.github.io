import { computed, shallowRef } from 'vue'

// 只在本机保存资料。学习记录按不随姓名、班级变化的学生编号分开。
const KEY = 'learning-students-v1'
const local = {
  getStorageSync: key => uni.getStorageSync(key),
  setStorageSync: (key, value) => uni.setStorageSync(key, value)
}
export const students = shallowRef([])
export const student = shallowRef(null)
export const profileError = shallowRef('')
export const grades = ['一年级', '二年级']
export const currentGrade = () => student.value?.grade || 1
export const gradeName = computed(() => grades[currentGrade() - 1])
export const classLabel = computed(() => gradeName.value + (student.value?.className || ''))
export const isGirl = computed(() => student.value?.gender === '女')

export function studentKey(key, forGrade = currentGrade()) {
  const id = student.value?.id || 1
  // 旧设备的第一个学生沿用原有键。升年级时错题分开，星星和小芽陪同升学。
  const prefix = id === 1 ? '' : `student-${id}/`
  const grade = key === 'midterm-quiz-wrongs-v1' && forGrade === 2 ? 'g2/' : ''
  return prefix + grade + key
}

export function normalizeStudent(form) {
  const name = String(form.name || '').trim()
  const gender = form.gender
  const grade = Number(form.grade)
  const group = String(form.className || '').trim().replace(/^[一二12]年级/, '').replace(/班$/, '').trim()
  if (!name || name.length > 20) throw new Error('请填写姓名，最多 20 个字')
  if (!['男', '女'].includes(gender)) throw new Error('请选择性别')
  if (![1, 2].includes(grade)) throw new Error('请选择年级')
  if (!group || group.length > 16 || /^0+$/.test(group)) throw new Error('请填写班级，例如 2 班')
  return { name, gender, grade, className: group + '班' }
}

export function loadStudents(storage = local) {
  try {
    const raw = storage.getStorageSync(KEY)
    const data = raw ? (typeof raw === 'string' ? JSON.parse(raw) : raw) : { profiles: [] }
    if (!Array.isArray(data?.profiles)) throw new Error()
    const profiles = data.profiles.map((item, i) => {
      if (item?.id !== i + 1) throw new Error()
      return { ...normalizeStudent(item), id: item.id }
    })
    students.value = profiles
    student.value = profiles.find(item => item.id === data.current) || null
    profileError.value = ''
  } catch {
    // 读取异常时不让新同学误用编号 1，覆盖原有档案。
    students.value = []
    student.value = null
    profileError.value = '暂时无法读取学生资料，请检查浏览器的本地存储后重试。原有记录已保留。'
  }
}

function activate(profile, profiles, storage) {
  if (profileError.value) throw new Error(profileError.value)
  storage.setStorageSync(KEY, JSON.stringify({ profiles, current: profile.id }))
  students.value = profiles
  student.value = profile
}

export function selectStudent(id, storage = local) {
  const profile = students.value.find(item => item.id === id)
  if (!profile) throw new Error('没有找到这位同学')
  activate(profile, students.value, storage)
}

export function saveStudent(form, edit = false, storage = local) {
  const profile = normalizeStudent(form)
  const list = students.value
  const same = list.find(item => item.name === profile.name && item.grade === profile.grade && item.className === profile.className)
  const editing = edit && student.value
  if (same && editing && editing.id !== same.id) throw new Error('已有同名同班同学，请使用切换学生')
  if (same && !editing && same.gender !== profile.gender) throw new Error('已有同名同班同学，请从我的修改资料')
  profile.id = editing?.id || same?.id || list.length + 1
  const profiles = editing || same ? list.map(item => item.id === profile.id ? profile : item) : [...list, profile]
  activate(profile, profiles, storage)
}
