const fs = require('node:fs')
const vm = require('node:vm')
const assert = require('node:assert/strict')
const script = file => fs.readFileSync(file, 'utf8').split('<script setup>')[1].split('</script>')[0].replace(/^import .*$/gm, '')
const events = []
const canvas = new Proxy({}, { get: () => () => {} })
const listeners = new Map()
const captures = []
let unmount
const root = {
  querySelector: () => ({ getBoundingClientRect: () => ({ left: 34, top: 325, width: 452, height: 150 }) }),
  addEventListener: (type, fn) => listeners.set(type, fn),
  removeEventListener: (type, fn) => { if (listeners.get(type) === fn) listeners.delete(type) },
  setPointerCapture: id => captures.push(id)
}
function pointer(type, pointerId, x, y, button = 0) {
  listeners.get(type)({ pointerId, button, x, y, clientX: x, clientY: y, preventDefault() {} })
}
const board = vm.createContext({
  defineProps() {}, defineEmits: () => (name, data) => events.push({ name, data }),
  ref: () => ({ value: { $el: root } }), onBeforeUnmount: fn => { unmount = fn },
  getCurrentInstance: () => ({ proxy: {} }), onMounted: fn => fn(),
  uni: { createCanvasContext: () => canvas }
})
vm.runInContext(script('src/components/handwriting-board/handwriting-board.vue'), board)
vm.runInContext('begin({ touches: [{ x: 80, y: 90 }] }); move({ touches: [{ x: 20, y: 120 }] }); end()', board)
assert.equal(events.at(-1).data.length, 1)
assert.equal(events.at(-1).data[0][1].y, 120)
vm.runInContext('undo()', board)
assert.equal(events.at(-1).data.length, 0)
// H5 事件相对窗口。画板不在页面原点，按住主键拖动，并排除第二根手指。
pointer('pointerdown', 9, 70, 360, 2)
pointer('pointerdown', 1, 64, 365)
pointer('pointerdown', 2, 82, 345)
pointer('pointermove', 2, 75, 360)
pointer('pointerup', 2, 75, 360)
pointer('pointermove', 1, 84, 385)
pointer('pointerup', 1, 84, 385)
assert.deepEqual(captures, [1])
assert.deepEqual(JSON.parse(JSON.stringify(events.at(-1).data)), [[{ x: 30, y: 40 }, { x: 50, y: 60 }]])
const before = events.length
pointer('lostpointercapture', 1)
vm.runInContext('end()', board)
assert.equal(events.length, before, '移出画板时不能重复发布笔迹')
pointer('pointerdown', 3, 100, 345)
pointer('pointermove', 3, 12, 520)
pointer('pointercancel', 3)
assert.equal(events.at(-1).data.length, 2)
assert.equal(events.at(-1).data[1][1].x, 0)
assert.equal(events.at(-1).data[1][1].y, 150)
vm.runInContext('undo(); clear()', board)
assert.equal(events.at(-2).data.length, 1)
assert.equal(events.at(-1).data.length, 0)
unmount()
assert.equal(listeners.size, 0)
console.log('通过：触摸笔迹、H5 指针坐标、多指隔离、移出边界、取消、撤销、清空及卸载。')
