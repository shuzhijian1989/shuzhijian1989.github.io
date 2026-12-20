import { books } from './question-bank.js'

export const parts = [
  { id: 'gear', name: '小齿轮', cost: 2, energy: 2, taste: '咔嚓咔嚓，齿轮真香！' },
  { id: 'battery', name: '能量电池', cost: 4, energy: 5, taste: '充好电啦，一起去冒险！' },
  { id: 'chip', name: '星光芯片', cost: 7, energy: 10, taste: '哇！我也会闪闪发光啦！' }
]

export const stages = [
  { at: 0, name: '奶嘴宝宝', pose: 'baby', size: 0.6, greeting: '咿呀！我是小芽，喂我小齿轮吧！' },
  { at: 5, name: '学步小芽', pose: 1, size: 0.68, greeting: '我学会站起来啦，牵着我走走吧！' },
  { at: 12, name: '星章队员', pose: 3, size: 0.75, greeting: '看！这是我们一起赢来的星星！' },
  { at: 22, name: '飞行队长', pose: 4, size: 0.82, greeting: '我的小翅膀长出来啦，一起飞吧！' },
  { at: 36, name: '机甲少年', pose: 'guard', size: 0.88, greeting: '新装甲就位，我们出发吧！' },
  { at: 56, name: '钢铁卫士', pose: 'hero', size: 0.94, greeting: '现在我有力量守护你了！' },
  { at: 76, name: '天翼巨神', pose: 'titan', size: 1, greeting: '还记得吗？我就是当年的奶嘴宝宝！' }
]

export const portrait = pose => `/static/robot/buddy-${pose}.webp`

const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0

// 初次见面送一份小齿轮的钱。余额为零时不能再次领取。
export function robotState(saved) {
  return {
    stars: saved ? count(saved.stars) : 2,
    feeds: count(saved?.feeds),
    energy: count(saved?.energy),
    cleared: count(saved?.cleared),
    tried: Array.isArray(saved?.tried) ? saved.tried.filter(k => ['A', 'B', 'C'].includes(k)) : [],
    dailyAt: count(saved?.dailyAt)
  }
}

export function growth(energy) {
  const i = stages.filter(s => energy >= s.at).length - 1
  const stage = stages[i]
  // 达到最终形态后仍可以积累能量，每 20 点升一级。
  const extra = i === stages.length - 1 ? Math.floor((energy - stage.at) / 20) : 0
  const start = stage.at + extra * 20
  const next = stages[i + 1]
  const target = next?.at ?? start + 20
  return {
    ...stage, level: i + 1 + extra, target, progress: energy / target,
    size: stage.size + (next ? (next.size - stage.size) * (energy - start) / (target - start) : 0)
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
  const n = robot.cleared
  const pool = books[n % books.length].questions
  const gate = n % 10 + 1
  return {
    round: Math.floor(n / 10) + 1, gate, bonus: gateBonus(gate),
    question: pool[Math.floor(n / books.length) % pool.length]
  }
}
