import { makePictureRound, pictureCards, pictureModes } from './picture-english.js'

const cards = Object.fromEntries(pictureModes.map(({ id }) =>
  [id, new Map(pictureCards(id).map(card => [card.id, card]))]))

function validRound(mode, round) {
  return Array.isArray(round?.items) && round.items.length > 0 && round.items.length <= 5 &&
    Number.isInteger(round.index) && round.items[round.index] &&
    round.items.every(item => {
      const card = cards[mode].get(item?.id)
      return card && Array.isArray(item.options) && item.options.includes(card.answer) &&
        Array.isArray(item.tried) && item.tried.every(choice => item.options.includes(choice))
    })
}

export function pictureState(saved) {
  const state = { mode: 'letter', rounds: {}, progress: {} }
  for (const { id } of pictureModes) {
    if (saved?.mode === id) state.mode = id
    state.progress[id] = saved?.progress?.[id] || {}
    if (validRound(id, saved?.rounds?.[id])) state.rounds[id] = saved.rounds[id]
  }
  if (!state.rounds[state.mode]) startPictures(state, state.mode)
  return state
}

export function startPictures(state, mode, reviewIds = null) {
  const items = makePictureRound(mode, state.progress[mode], Math.random, reviewIds)
  if (!items.length) return
  state.rounds[mode] = { index: 0, items: items.map(item => ({ ...item, tried: [] })), done: false }
  state.mode = mode
}

export function pictureCard(mode, id) {
  return cards[mode].get(id)
}

// 只把首次选择计入学习记录。答错可以继续尝试，选对后再翻页。
export function choosePicture(state, option, at = Date.now()) {
  const { mode } = state
  const round = state.rounds[mode]
  const item = round.items[round.index]
  const card = pictureCard(mode, item.id)
  if (round.done || !item.options.includes(option) || item.tried.includes(option) ||
      item.tried.includes(card.answer)) return null
  const correct = option === card.answer
  const result = { correct }
  if (!item.tried.length) {
    state.progress[mode][item.id] = { correct, at }
    result.attempt = { id: `picture-${mode}-${item.id}`, at, correct }
  }
  item.tried.push(option)
  if (correct && round.index === round.items.length - 1) {
    const stars = round.items.filter(entry => entry.tried.length === 1).length
    const name = pictureModes.find(m => m.id === mode).name
    result.completion = {
      id: 'picture-' + at, at,
      text: `看图学英语 · ${name} · 一次答对 ${stars} / ${round.items.length} 张`
    }
  }
  return result
}

export function nextPicture(state) {
  const round = state.rounds[state.mode]
  const item = round.items[round.index]
  if (!item.tried.includes(pictureCard(state.mode, item.id).answer)) return
  if (round.index < round.items.length - 1) round.index++
  else round.done = true
}
