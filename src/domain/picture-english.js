export const pictureModes = [
  { id: 'letter', name: '认字母' },
  { id: 'word', name: '猜单词' },
  { id: 'phrase', name: '学短语' }
]

const words = [
  ['apple', '苹果'], ['ball', '球'], ['cat', '猫'], ['dog', '狗'],
  ['elephant', '大象'], ['fish', '鱼'], ['giraffe', '长颈鹿'], ['house', '房子'],
  ['ice cream', '冰淇淋'], ['jam', '果酱'], ['kite', '风筝'], ['lion', '狮子'],
  ['monkey', '猴子'], ['nest', '鸟巢'], ['orange', '橙子'], ['panda', '大熊猫'],
  ['queen', '王后'], ['rabbit', '兔子'], ['sun', '太阳'], ['tiger', '老虎'],
  ['umbrella', '雨伞'], ['van', '面包车'], ['whale', '鲸鱼'], ['xylophone', '木琴'],
  ['yo-yo', '悠悠球'], ['zebra', '斑马'], ['book', '书'], ['pencil', '铅笔'],
  ['bag', '书包'], ['cap', '有帽檐的帽子'], ['bottle', '瓶子'], ['ruler', '尺子']
]

const phrases = [
  ['read a book', '读书'], ['drink water', '喝水'],
  ['kick a ball', '踢球'], ['eat an apple', '吃苹果'],
  ['draw a picture', '画画'], ['ride a bike', '骑自行车'],
  ['wash your hands', '洗手'], ['brush your teeth', '刷牙'],
  ['fly a kite', '放风筝'], ['play the piano', '弹钢琴'],
  ['open the door', '开门'], ['clap your hands', '拍手'],
  ['put on a cap', '戴上帽子'], ['smell a flower', '闻花香'],
  ['hug a teddy bear', '抱一抱玩具熊'], ['wave goodbye', '挥手告别']
]

function card([text, cn]) {
  const id = text.replaceAll(' ', '-')
  return {
    id, text, cn, answer: text,
    image: `/static/english/${id}.webp`,
    audio: `/static/english/audio/${id}.mp3`
  }
}

const wordCards = words.map(card)
const decks = {
  letter: wordCards.slice(0, 26).map(item => ({
    ...item, answer: item.text[0].toUpperCase() + item.text[0]
  })),
  word: wordCards,
  phrase: phrases.map(card)
}

export function pictureCards(mode) {
  if (!Array.isArray(decks[mode])) throw new Error('请选择一种看图英语玩法')
  return decks[mode]
}

// 第一组从熟悉的物品和动作开始，后续组由每种玩法各自的作答记录决定。
const starters = {
  letter: ['apple', 'ball', 'cat', 'sun', 'dog'],
  word: ['cat', 'apple', 'kite', 'dog', 'ball'],
  phrase: ['read-a-book', 'kick-a-ball', 'drink-water', 'clap-your-hands', 'eat-an-apple']
}

// 同一画面可能同时出现的物品、相似动作不互作干扰项。
const confusable = [
  ['fish', 'whale'], ['ball', 'yo-yo'], ['jam', 'apple', 'orange'],
  ['book', 'pencil', 'bag', 'ruler'], ['ball', 'dog', 'cat'],
  ['read-a-book', 'draw-a-picture'], ['drink-water', 'brush-your-teeth', 'eat-an-apple'],
  ['clap-your-hands', 'wave-goodbye', 'wash-your-hands'], ['open-the-door', 'wave-goodbye']
]

// 同一物品也可能被孩子叫作 kitten、puppy、princess、car 等。
const otherInitials = {
  cat: 'K', dog: 'P', queen: 'P', van: 'CBT', rabbit: 'B',
  'ice-cream': 'C', 'yo-yo': 'B', house: 'B', nest: 'BE', ball: 'FS',
  jam: 'S', fish: 'G', panda: 'B'
}

function shuffled(items, random) {
  const result = items.slice()
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    const temp = result[i]
    result[i] = result[j]
    result[j] = temp
  }
  return result
}

function selectCards(mode, deck, progress, random, reviewIds) {
  const byId = id => deck.find(item => item.id === id)
  if (reviewIds != null) return [...new Set(reviewIds)].map(byId).filter(Boolean).slice(0, 5)
  const seen = deck.filter(item => progress[item.id])
  if (!seen.length) return starters[mode].map(byId)

  seen.sort((a, b) => progress[a.id].at - progress[b.id].at)
  const fresh = shuffled(deck.filter(item => !progress[item.id]), random)
  // 错题最多占两个优先名额，其余留给新图或最久没练的图。
  const wrongs = seen.filter(item => progress[item.id].correct === false).slice(0, 2)
  const others = fresh.concat(seen.filter(item => !wrongs.includes(item)))
  const selected = others.slice(0, 5 - wrongs.length)
  wrongs.forEach((item, i) => selected.splice(1 + 2 * i, 0, item))
  return selected
}

export function makePictureRound(mode, progress = {}, random = Math.random, reviewIds = null) {
  const deck = pictureCards(mode)
  const selected = selectCards(mode, deck, progress, random, reviewIds)
  // 每三个位置各出现一次，相邻题的答案位置错开。
  const first = shuffled([0, 1, 2], random)
  const last = shuffled([0, 1, 2], random)
  if (first[2] === last[0]) last.reverse()
  const positions = first.concat(last)
  return selected.map((item, i) => {
    const pool = deck.filter(other => {
      if (other.id === item.id) return false
      if (mode === 'letter') return !otherInitials[item.id]?.includes(other.answer[0])
      return !confusable.some(group => group.includes(item.id) && group.includes(other.id))
    })
    const options = shuffled(pool, random).slice(0, 2).map(other => other.answer)
    options.splice(positions[i], 0, item.answer)
    return { id: item.id, options }
  })
}
