// 围绕同步题库 Unit 1–3 的问候、学习用品和课堂指令设计。听力原文随答案显示。
const picture = id => `/static/english/${id}.webp`

function choice(stem, texts, answer, extra = {}) {
  const options = texts.map((text, i) => ({ key: 'ABC'[i], text }))
  return { stem, options, answer, ...extra }
}

function listenForPicture(number, ids, word) {
  const options = ids.map((id, i) => ({ key: 'ABC'[i], image: picture(id) }))
  return {
    stem: `${number}. 听单词`,
    audio: `/static/english/audio/${word}.mp3`,
    transcript: word,
    options,
    answer: options[ids.indexOf(word)].key
  }
}

function recording(id, transcript) {
  return { audio: `/static/english/midterm/${id}.mp3`, transcript }
}

export const englishSections = [
  {
    title: '一、听单词，选出对应的图片',
    items: [
      listenForPicture(1, ['book', 'pencil', 'bag'], 'pencil'),
      listenForPicture(2, ['bag', 'ruler', 'book'], 'book'),
      listenForPicture(3, ['bag', 'book', 'pencil'], 'bag')
    ]
  },
  {
    title: '二、听句子，选出合适的答语',
    items: [
      choice('1. 怎么回答？', ['Good morning!', 'Goodbye!', 'Good night!'], 'A', recording('01', 'Good morning!')),
      choice('2. 怎么回答？', ['Bye, Sam!', 'Thank you!', 'I’m Sam.'], 'C', recording('02', 'What’s your name?')),
      choice('3. 怎么回答？', ['Open your book.', 'Nice to meet you, too.', 'Look at me.'], 'B', recording('03', 'Nice to meet you.'))
    ]
  },
  {
    title: '三、听课堂指令，选出正确的动作',
    items: [
      choice('1. 怎么做？', ['把书合上', '打开书包', '翻开书'], 'C', recording('04', 'Open your book, please.')),
      choice('2. 怎么做？', ['给老师看铅笔', '给老师看书', '把铅笔收好'], 'A', recording('05', 'Show me your pencil.')),
      choice('3. 怎么做？', ['先打招呼，再听', '先听，再打招呼', '先听，再读书'], 'B', recording('06', 'Listen. Say hello!'))
    ]
  },
  {
    title: '四、看图补单词，选出开头的字母',
    items: [
      choice('1. _ook', ['p', 'b', 'r'], 'B', { image: picture('book') }),
      choice('2. _encil', ['p', 'r', 'b'], 'A', { image: picture('pencil') }),
      choice('3. _uler', ['b', 'p', 'r'], 'C', { image: picture('ruler') })
    ]
  },
  {
    title: '五、看图，判断短语与图片是否相符',
    items: [
      { stem: '1. read a book（　）', image: picture('read-a-book'), answer: '√（读书）' },
      { stem: '2. clap your hands（　）', image: picture('draw-a-picture'), answer: '×（图中是画画，draw a picture）' },
      { stem: '3. wave goodbye（　）', image: picture('wave-goodbye'), answer: '√（挥手告别）' }
    ]
  },
  {
    title: '六、想一想，你会怎么说？',
    items: [
      choice('1. 在校门口见到小雨，想跟她打招呼。', ['Bye, Xiaoyu!', 'I’m Xiaoyu.', 'Hi, Xiaoyu!'], 'C'),
      choice('2. 想知道新同桌叫什么名字。', ['What’s your name?', 'Good morning!', 'Look at my book.'], 'A'),
      choice('3. 放学了，要和老师道别。', ['Hello!', 'Goodbye!', 'Nice to meet you.'], 'B')
    ]
  },
  {
    title: '七、读一读，选出该做的动作',
    items: [
      choice('1. 小老师说 “Look at my book.”', ['看自己的书', '看小老师的书', '看小老师的铅笔'], 'B'),
      choice('2. 老师说 “Say after me. Hello!”', ['跟着说 “Hello!”', '只挥挥手', '说 “Bye!”'], 'A'),
      choice('3. 同桌说 “Show me your bag.”', ['读一读书', '拿出尺子', '给同桌看书包'], 'C')
    ]
  },
  {
    title: '八、选一选，把句子补完整',
    items: [
      choice('1. 想请大家听。____, please.', ['Read', 'Look', 'Listen'], 'C'),
      choice('2. 想礼貌地说“请”。Open your book, ____.', ['bye', 'please', 'hello'], 'B'),
      choice('3. 想说“我们一起读书”。____ read together.', ['We', 'I', 'My'], 'A')
    ]
  },
  {
    title: '九、读对话，选出正确的答案',
    dialogue: ['Ben: Hi! I’m Ben.', 'Lily: Hello! I’m Lily.', 'Ben: Look at my pencil.', 'Lily: Look at my book.'],
    items: [
      choice('1. 谁先打招呼？', ['Ben', 'Lily', 'Sam'], 'A'),
      choice('2. Ben 请 Lily 看什么？', ['书包', '书', '铅笔'], 'C'),
      choice('3. 谁请对方看自己的书？', ['Ben', 'Lily', 'Sam'], 'B')
    ]
  },
  {
    title: '十、开口说英语',
    items: [
      {
        stem: '1. 和新同学打个招呼，再介绍自己的名字。',
        answer: 'Hello! I’m Lele.',
        rubric: '能用 Hi 或 Hello 问好，再说出自己的名字即可。'
      },
      {
        stem: '2. 你来当小老师，请大家翻开书。',
        answer: 'Open your book, please.',
        rubric: '说清“翻开书”的指令，并用 please 表达礼貌。'
      },
      {
        stem: '3. 拿起自己的铅笔，请同桌看一看。',
        answer: 'Look at my pencil.',
        rubric: '能用英语请同桌看自己的铅笔，意思清楚即可。'
      }
    ]
  }
]
