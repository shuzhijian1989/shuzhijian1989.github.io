import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { makePictureRound, pictureCards, pictureModes } from '../src/domain/picture-english.js'
import { choosePicture, nextPicture, pictureCard, pictureState, startPictures } from '../src/domain/picture-session.js'
import { clearStudy, learningSummary, readStudy, saveAnswer, savePictureStudy, startRound } from '../src/domain/study.js'

assert.deepEqual(pictureModes, [
  { id: 'letter', name: '认字母' },
  { id: 'word', name: '猜单词' },
  { id: 'phrase', name: '学短语' }
])

const words = 'apple,ball,cat,dog,elephant,fish,giraffe,house,ice cream,jam,kite,lion,monkey,nest,orange,panda,queen,rabbit,sun,tiger,umbrella,van,whale,xylophone,yo-yo,zebra,book,pencil,bag,cap,bottle,ruler'.split(',')
const phrases = 'read a book,drink water,kick a ball,eat an apple,draw a picture,ride a bike,wash your hands,brush your teeth,fly a kite,play the piano,open the door,clap your hands,put on a cap,smell a flower,hug a teddy bear,wave goodbye'.split(',')
const expected = { letter: words.slice(0, 26), word: words, phrase: phrases }
const first = { letter: 'apple', word: 'cat', phrase: 'read-a-book' }
const ids = round => round.map(item => item.id)
const unique = items => assert.equal(new Set(items).size, items.length)
const random = () => 0

function checkRound(mode, round, count = 5) {
  const deck = pictureCards(mode)
  assert.equal(round.length, count)
  unique(ids(round))
  const positions = []
  for (const { id, options } of round) {
    const item = deck.find(card => card.id === id)
    assert.ok(item, id)
    assert.equal(options.length, 3)
    unique(options)
    assert.ok(options.every(answer => deck.some(card => card.answer === answer)))
    assert.ok(options.includes(item.answer), id)
    const position = options.indexOf(item.answer)
    assert.notEqual(position, positions.at(-1))
    positions.push(position)
    if (mode === 'letter' && id === 'van') assert.ok(!options.includes('Cc'))
    if (mode === 'word' && id === 'whale') assert.ok(!options.includes('fish'))
    if (mode === 'phrase' && id === 'clap-your-hands') assert.ok(!options.includes('wave goodbye'))
  }
  assert.equal(new Set(positions).size, Math.min(count, 3))
}

for (const { id: mode } of pictureModes) {
  const deck = pictureCards(mode)
  assert.deepEqual(deck.map(card => card.text), expected[mode])
  unique(ids(deck))
  unique(deck.map(card => card.answer))
  for (const [index, card] of deck.entries()) {
    const id = expected[mode][index].replaceAll(' ', '-')
    assert.equal(card.id, id)
    assert.ok(card.cn.trim())
    assert.equal(card.image, `/static/english/${id}.webp`)
    assert.equal(card.audio, `/static/english/audio/${id}.mp3`)
    const letter = String.fromCharCode(65 + index)
    assert.equal(card.answer, mode === 'letter' ? letter + letter.toLowerCase() : card.text)
  }

  const initial = makePictureRound(mode, {}, random)
  checkRound(mode, initial)
  assert.equal(initial[0].id, first[mode])
  assert.deepEqual(initial, makePictureRound(mode, {}, random))
  assert.notDeepEqual(initial, makePictureRound(mode, {}, () => 0.9999))

  // 只复习指定卡片，不能为了凑五题把答对的图片加回来。
  for (let count = 0; count <= 5; count++) {
    const missed = ids(initial).slice(0, count)
    const review = makePictureRound(mode, {}, random, [...missed, ...missed, 'unknown'])
    checkRound(mode, review, count)
    assert.deepEqual(ids(review).sort(), missed.sort())
  }

  // 即使每组都答错，仍要持续出现新图，直到学完全部卡片。
  const progress = {}
  let round = initial
  for (let at = 1; at <= deck.length; at++) {
    const before = Object.keys(progress).length
    if (before === deck.length) break
    if (before > 0) assert.ok(round.some(item => progress[item.id]?.correct === false))
    for (const { id } of round) progress[id] = { correct: false, at }
    assert.ok(Object.keys(progress).length > before)
    const copy = structuredClone(progress)
    round = makePictureRound(mode, progress, random)
    assert.deepEqual(progress, copy)
    checkRound(mode, round)
  }
  assert.equal(Object.keys(progress).length, deck.length)

  // 全部学完后按时间轮换。刚练过的错题可以插入，但不会占满下一组。
  const done = Object.fromEntries(deck.map((item, i) => [item.id, { correct: true, at: deck.length - i }]))
  const oldest = ids(deck).reverse()
  assert.deepEqual(ids(makePictureRound(mode, done, random)), oldest.slice(0, 5))
  for (const item of deck.slice(0, 5)) done[item.id].correct = false
  const mixed = makePictureRound(mode, done, random)
  assert.equal(mixed.filter(item => !done[item.id].correct).length, 2)
  assert.ok(oldest.slice(0, 3).every(id => ids(mixed).includes(id)))

  // 覆盖整副卡片的选项与干扰项，验证原始目录顺序不受出题影响。
  for (let i = 0; i < deck.length; i += 5) {
    const group = ids(deck.slice(i, i + 5))
    for (const roll of [0, 0.16, 0.38, 0.55, 0.72, 0.92]) {
      checkRound(mode, makePictureRound(mode, done, () => roll, group), group.length)
    }
  }
  assert.deepEqual(pictureCards(mode).map(item => item.text), expected[mode])
}
// 字母卡共用单词图片和读音，另外各有一个字母发音文件。
const allCards = pictureModes.flatMap(({ id }) => pictureCards(id))
const images = new Set(allCards.map(card => card.image))
const audio = new Set(allCards.map(card => card.audio))
for (const card of pictureCards('letter')) audio.add(`/static/english/audio/letter-${card.answer[1]}.mp3`)
assert.equal(images.size, 48)
assert.equal(audio.size, 74)
for (const path of [...images, ...audio]) {
  const file = statSync(new URL('../src' + path, import.meta.url))
  assert.ok(file.isFile() && file.size > 0, path)
}

const memory = new Map()
const storage = {
  getStorageSync: key => memory.get(key),
  setStorageSync: (key, value) => memory.set(key, value),
  removeStorageSync: key => memory.delete(key)
}
const study = () => readStudy(storage)
let at = new Date(2026, 9, 15, 10).getTime()

// 先留下未完成的小练和已完成的单个考点，检查看图英语是否会覆盖旧数据。
const daily = startRound('daily', '', study(), [], random)
const answered = q => ({ subject: q.subject, no: q.no, full: q.score, score: q.score, result: { correct: true } })
saveAnswer('daily', daily, [answered(daily[0])], { storage, at: at++ })
const point = daily.find(q => q.subject === '英语')
saveAnswer('curriculum', [point], [answered(point)], { storage, at: at++, scopeId: point.pointId })
const previous = study()
assert.equal(previous.pictures, undefined)
let state = pictureState(previous.pictures)
const round = () => state.rounds[state.mode]
const current = () => round().items[round().index]
const answer = () => pictureCard(state.mode, current().id).answer

// 每次操作后从真实 JSON 存档恢复，验证题序、选项、已试答案和当前页。
function persist(result = {}) {
  savePictureStudy(state, result, storage)
  const restored = pictureState(study().pictures)
  assert.deepEqual(restored, state)
  state = restored
}
function choose(option) {
  const result = choosePicture(state, option, ++at)
  if (result) persist(result)
  return result
}
function advance() {
  nextPicture(state)
  persist()
}

assert.equal(state.mode, 'letter')
const mistakes = current().options.filter(option => option !== answer())
const missed = choose(mistakes[0])
assert.deepEqual(missed.attempt, { id: 'picture-letter-apple', correct: false, at })
assert.equal(choose(mistakes[0]), null)
advance()
assert.equal(round().index, 0)
startPictures(state, 'word')
choose(answer())
advance()
assert.equal(current().id, 'apple')
choose(answer())
advance()
startPictures(state, 'phrase')
choose(answer())
advance()
assert.deepEqual(pictureModes.map(({ id }) => state.rounds[id].index), [0, 2, 1])
assert.equal(state.progress.word.apple.correct, true)
assert.equal(state.progress.letter.apple.correct, false)
assert.equal(state.progress.phrase['read-a-book'].correct, true)

// 同一张卡再试两次才做对，保留首次作答结果。最后一张答完但尚未翻页时也不能重复结算。
state.mode = 'letter'
persist()
assert.deepEqual(current().tried, [mistakes[0]])
assert.deepEqual(choose(mistakes[1]), { correct: false })
assert.deepEqual(choose(answer()), { correct: true })
assert.deepEqual(state.progress.letter.apple, { correct: false, at: missed.attempt.at })
assert.equal(study().attempts.length, previous.attempts.length + 4)
for (let i = 1; i < 5; i++) {
  advance()
  assert.equal(round().index, i)
  const result = choose(answer())
  assert.equal(result.attempt.correct, true)
  if (i < 4) assert.equal(result.completion, undefined)
  else assert.match(result.completion.text, /认字母.*4 \/ 5/)
}
assert.equal(choose(answer()), null)
advance()
assert.equal(round().done, true)
assert.equal(choose(answer()), null)
persist()
const saved = study()
assert.deepEqual(saved.rounds, previous.rounds)
assert.deepEqual(saved.pointResults, previous.pointResults)
assert.deepEqual(saved.history.slice(1), previous.history)
assert.match(saved.history[0].text, /认字母.*4 \/ 5/)
assert.deepEqual(saved.attempts.slice(0, previous.attempts.length), previous.attempts)
const attempts = saved.attempts.slice(previous.attempts.length)
assert.equal(attempts.length, 8)
unique(attempts.map(item => item.id))
const summary = learningSummary(saved, [], { attempts: [], wrongs: [], recordRows: [] }, at)
assert.equal(summary.today.count, previous.attempts.length + 8)
assert.equal(summary.today.correct, previous.attempts.length + 7)

// 新开一轮专项复习后，原来答错的卡片才有新的首次选择记录。
startPictures(state, 'letter', ['apple'])
assert.match(choose(answer()).completion.text, /认字母.*1 \/ 1/)
advance()
assert.equal(state.progress.letter.apple.correct, true)
assert.equal(study().attempts.length, saved.attempts.length + 1)
assert.equal(study().history.length, saved.history.length + 1)
assert.deepEqual(state.rounds.word, saved.pictures.rounds.word)
assert.deepEqual(state.rounds.phrase, saved.pictures.rounds.phrase)

clearStudy(storage)
assert.deepEqual(study(), { rounds: {}, attempts: [], history: [] })
const fresh = pictureState(study().pictures)
assert.deepEqual(fresh.progress, { letter: {}, word: {}, phrase: {} })
assert.deepEqual(Object.keys(fresh.rounds), ['letter'])
assert.equal(fresh.rounds.letter.index, 0)
assert.deepEqual(fresh.rounds.letter.items[0].tried, [])
console.log('通过：看图英语选题与轮换、三种玩法独立续答、重试与结算去重、旧记录保留与清空、48 张图片和 74 段音频。')
