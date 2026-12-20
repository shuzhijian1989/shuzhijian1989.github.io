import { deviceStorage } from './storage.js'

const KEY = 'midterm-quiz-wrongs-v1'

export function clearQuizWrongs(storage = deviceStorage) {
  // “清空本地学习记录”同时清除该同学两个年级的错题。
  storage.removeStorageSync(KEY, 1)
  storage.removeStorageSync(KEY, 2)
}

/** 使用数值坐标生成只读笔迹预览。 */
export function handwritingPreview(strokes = []) {
  const lines = strokes.map(stroke => stroke.filter(p => Number.isFinite(p.x) && Number.isFinite(p.y)))
  const points = lines.flat()
  if (!points.length) return ''
  const width = Math.max(320, ...points.map(p => p.x + 8))
  const height = Math.max(260, ...points.map(p => p.y + 8))
  const paths = lines.filter(line => line.length).map(line => {
    const d = line.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ')
    return `<path d="${d} l0.1,0.1"/>`
  }).join('')
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><g fill="none" stroke="#1c2430" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${paths}</g></svg>`)}`
}

export function readQuizWrongs(storage = deviceStorage) {
  const raw = storage.getStorageSync(KEY)
  if (!raw) return []
  const records = typeof raw === 'string' ? JSON.parse(raw) : raw
  if (!Array.isArray(records)) throw new Error('错题数据格式不正确')
  // 沿用 v1 存储。旧记录没有订正字段，保留原笔迹与次数。
  return records.map(item => ({ ...item, corrected: item.corrected === true }))
}

export function quizWrongStats(records) {
  const corrected = records.filter(item => item.corrected === true).length
  return { total: records.length, corrected, pending: records.length - corrected }
}

/** 同科同知识点的另一道题。不同学科可能使用相同题号。 */
export function isSimilarQuizQuestion(source, candidate) {
  if (source.subject !== candidate.subject || source.no === candidate.no) return false
  if (source.pointId) return !!source.relatedNos?.includes(candidate.no)
  return !candidate.pointId && source.topic === candidate.topic
}

/** 满分仅标记订正，保留原错答。再次失分时更新错答并重新计入待订正。 */
export function saveQuizWrong(record, storage = deviceStorage) {
  const records = readQuizWrongs(storage)
  const id = `${record.subject}-${record.no}`
  const previous = records.find(item => item.id === id)
  if (record.score >= record.full) {
    if (!previous || previous.corrected) return
    previous.corrected = true
    storage.setStorageSync(KEY, JSON.stringify(records))
    return
  }
  const next = { ...record, id, corrected: false, mistakes: (previous?.mistakes || 0) + 1, updatedAt: Date.now() }
  storage.setStorageSync(KEY, JSON.stringify([next, ...records.filter(item => item.id !== id)]))
}
