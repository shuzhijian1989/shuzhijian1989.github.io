import { currentBank } from './question-bank.js'
import { currentGrade, student, isGirl } from './student.js'

export const parts = [
  { id: 'gear', name: '小齿轮', cost: 2, energy: 2, taste: '咔嚓咔嚓，齿轮真香！' },
  { id: 'battery', name: '能量电池', cost: 4, energy: 5, taste: '充好电啦，一起去冒险！' },
  { id: 'chip', name: '星光芯片', cost: 7, energy: 10, taste: '哇！我也会闪闪发光啦！' }
]

export const stages = [
  { at: 0, name: '奶嘴宝宝', pose: 'baby', size: 0.6, greeting: '咿呀！我是小芽，喂我小齿轮吧！' },
  { at: 5, name: '学步小芽', pose: 1, size: 0.68, greeting: '我学会站起来啦，牵着我走走吧！' },
  { at: 15, name: '星章队员', pose: 3, size: 0.75, greeting: '看！这是我们一起赢来的星星！' },
  { at: 30, name: '飞行队长', pose: 4, size: 0.82, greeting: '我的小翅膀长出来啦，一起飞吧！' },
  { at: 50, name: '机甲少年', pose: 'guard', size: 0.88, greeting: '新装甲就位，我们出发吧！' },
  { at: 80, name: '钢铁卫士', pose: 'hero', size: 0.94, greeting: '现在我有力量守护你了！' },
  { at: 120, name: '天翼巨神', pose: 'titan', size: 1, greeting: '还记得吗？我就是当年的奶嘴宝宝！' }
]

export const portrait = (pose, gender = student.value?.gender) =>
  `/static/robot/${gender === '女' ? 'girl/' : ''}buddy-${pose}.webp`
export const stageName = stage => isGirl.value
  ? ({ guard: '机甲少女', hero: '星光卫士', titan: '天翼女神' }[stage.pose] || stage.name)
  : stage.name

const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0
const finalIndex = stages.length - 1
export const levelIncrement = 10
const finalCost = stages[finalIndex].at - stages[finalIndex - 1].at

// 下标从 0 开始。最终形态之后的各级需求为 50、60、70……，用等差数列求累计值。
function threshold(index) {
  if (index <= finalIndex) return stages[index].at
  const n = index - finalIndex
  return stages[finalIndex].at + n * finalCost + n * (n + 1) / 2 * levelIncrement
}

// 旧档按已解锁等级和本级进度折算，写入新版标记后不再折算。
function upgradeEnergy(energy) {
  const old = [0, 5, 12, 22, 36, 56, 76]
  const extra = Math.max(0, Math.floor((energy - old.at(-1)) / 20))
  const index = old.filter(at => energy >= at).length - 1 + extra
  const start = old[index] ?? old.at(-1) + extra * 20
  const span = (old[index + 1] ?? start + 20) - start
  const gain = (energy - start) * (threshold(index + 1) - threshold(index)) / span
  return count(threshold(index) + Math.floor(gain))
}

// 初次见面送一份小齿轮的钱。余额为零时不能再次领取。
export function robotState(saved) {
  const grade = currentGrade()
  const sameGrade = (saved?.grade || 1) === grade
  const progress = sameGrade ? saved : saved?.otherGrade
  return {
    stars: saved ? count(saved.stars) : 2,
    feeds: count(saved?.feeds),
    energyVersion: 2,
    energy: saved?.energyVersion === 2 ? count(saved.energy) : upgradeEnergy(count(saved?.energy)),
    grade,
    // 闯关题和选过的选项随年级分开，形象、星星和能量始终跟随同一个学生。
    otherGrade: sameGrade ? saved?.otherGrade ?? null : saved ? { cleared: saved.cleared, tried: saved.tried } : null,
    cleared: count(progress?.cleared),
    tried: Array.isArray(progress?.tried) ? progress.tried.filter(k => ['A', 'B', 'C'].includes(k)) : [],
    dailyAt: count(saved?.dailyAt)
  }
}

export function growth(energy) {
  let i = stages.filter(stage => energy >= stage.at).length - 1
  if (i === finalIndex) {
    // 达到最终形态后，按等差数列的累计需求反推已升的级数。
    const surplus = energy - stages[finalIndex].at
    const base = finalCost + levelIncrement / 2
    i += Math.floor((Math.sqrt(base * base + 2 * levelIncrement * surplus) - base) / levelIncrement)
  }
  const stage = stages[Math.min(i, finalIndex)]
  const start = threshold(i)
  const target = threshold(i + 1)
  const progress = (energy - start) / (target - start)
  return {
    ...stage, level: i + 1, start, target, progress,
    size: stage.size + (i < finalIndex ? (stages[i + 1].size - stage.size) * progress : 0)
  }
}

export function feed(robot, id) {
  const part = parts.find(item => item.id === id)
  if (!part || robot.stars < part.cost) throw new Error('星星不够啦，先去闯关吧')
  robot.stars -= part.cost
  robot.energy += part.energy
  robot.feeds++
}

export const gateBonus = gate => gate === 10 ? 3 : gate === 5 ? 2 : 0

// 每十关一轮。按语数英轮换，每门课各自按教材顺序走，换轮不回到第一题。
export function challenge(robot) {
  const { books } = currentBank()
  const n = robot.cleared
  const pool = books[n % books.length].questions
  const gate = n % 10 + 1
  return {
    round: Math.floor(n / 10) + 1, gate, bonus: gateBonus(gate),
    question: pool[Math.floor(n / books.length) % pool.length]
  }
}
