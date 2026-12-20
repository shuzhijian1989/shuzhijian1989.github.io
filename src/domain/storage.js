import { studentKey } from './student.js'

// H5 生产构建按静态调用引入 uni API，直接把 uni 作为参数传递会丢失存储方法。
export const deviceStorage = {
  getStorageSync: key => uni.getStorageSync(studentKey(key)),
  setStorageSync: (key, value) => uni.setStorageSync(studentKey(key), value),
  removeStorageSync: (key, grade) => uni.removeStorageSync(studentKey(key, grade))
}
