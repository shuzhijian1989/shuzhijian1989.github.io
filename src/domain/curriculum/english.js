// 一年级上册预备级。lessons 是按单元内容概括的学习主题，供导航与复习使用。
export default {
  id: 'en',
  subject: '英语',
  edition: '人教PEP版（一年级起点）',
  basis: '本册为地方课程可选的预备级教材。依据人教社教材简介及公开的一年级上册目录、单元词表和教学资料整理，未逐页核验 2026 秋印次。题目考查文字理解，听说表现需另行观察。',
  sources: [
    { title: '人民教育出版社 · 人教版英语（PEP）一至六年级新教材简介', url: 'https://www.pep.com.cn/xw/zt/hd/12/xjcjs/xx/202409/t20240920_1995564.html' },
    { title: '英语朗读宝 · 人教 PEP 一年级上册目录与分单元词表', url: 'https://yy.suyang123.com/xiaoxue/yinianji/rjbp_shangce.html' },
    { title: '教习网 · 2026 年秋季学期小学英语人教版 PEP 一年级上册教学进度表', url: 'https://jx.panqjy.cn/doc-18658599.html' },
    { title: '夜雨聆风学习网 · 2026 秋人教版 PEP 一年级上册教学资料', url: 'https://www.yeyulingfeng.com/a/1450152.html' },
    { title: '英语朗读宝 · 一年级上册机器人展复习活动', url: 'https://yy.suyang123.com/xiaoxue/yinianji/rjbp_shangce_listen6.html' }
  ],
  units: [
    {
      id: 'en-u1',
      title: 'Unit 1 Hello!',
      lessons: ['见面问好', '互相认识', '挥手道别'],
      lesson: {
        title: '问好和自我介绍',
        explain: '小兔见到米娅，挥手说“Hi, Mia!” 米娅指着自己说“I’m Mia.” 同一个名字，放在 Hi 后面是在叫朋友，放在 I’m 后面是在介绍自己。',
        ask: '你叫可可（Keke），新朋友想知道你的名字，你会怎么说？',
        answer: 'I’m Keke. 指指自己，说完 I’m 就接上自己的名字。'
      },
      points: [
        {
          id: 'en-u1-01', module: '情景对话', name: '初次打招呼',
          goal: '在见面场景中选出问候语。',
          stem: '新同桌刚走进教室。你想说“你好”，选哪句？',
          choices: ['Hello!', 'Bye!', 'Thank you!'], answer: 0,
          hint: '想一想，哪句话适合在刚见面时说？',
          explain: 'Hello! 是见面时的问候。Bye! 用来道别，Thank you! 用来道谢。'
        },
        {
          id: 'en-u1-02', module: '句意理解', name: '问候中的人名',
          goal: '从问候语中找出被问候的人。',
          stem: 'Tom 笑着说“Hi, Lily!”。他在和谁打招呼？',
          choices: ['Tom', 'Ben', 'Lily'], answer: 2,
          hint: '分清谁在说话、谁的名字被叫到了。',
          explain: 'Hi 后面叫的是 Lily 的名字。Tom 是说话的人。'
        },
        {
          id: 'en-u1-03', module: '情景对话', name: '介绍自己的名字',
          goal: '选出用 I’m 介绍自己姓名的句子。',
          stem: '你叫乐乐，要告诉大家自己的名字。你会怎么说？',
          choices: ['Hi, Lele!', 'I’m Lele.', 'Bye, Lele!'], answer: 1,
          hint: '找一找，哪一句开头的意思是“我是”？',
          explain: 'I’m 是“我是”的意思，后面可以接自己的名字。'
        },
        {
          id: 'en-u1-04', module: '句意理解', name: '询问姓名',
          goal: '判断对方询问姓名时想知道的信息。',
          stem: '新朋友问“What’s your name?”。他想知道什么？',
          choices: ['我在哪一班', '我叫什么名字', '我几岁了'], answer: 1,
          hint: '想想自己在名牌上写的是什么。',
          explain: 'name 指名字，your name 就是“你的名字”。这句话在问你叫什么。'
        },
        {
          id: 'en-u1-05', module: '情景对话', name: '表达初识的喜悦',
          goal: '选择表达很高兴认识对方的句子。',
          stem: '两人刚刚互相介绍。哪一句表示“很高兴认识你”？',
          choices: ['Nice to meet you.', 'I’m Mei.', 'Bye, Mei!'], answer: 0,
          hint: '先排除介绍自己和说再见的那两句。',
          explain: 'Nice to meet you. 常在初次认识时使用，表达见到对方很高兴。'
        },
        {
          id: 'en-u1-06', module: '情景对话', name: '回应道别',
          goal: '根据分别的场景选出道别语。',
          stem: '放学了，安安挥手说“Bye!”。你也想说再见，怎么回？',
          choices: ['Hello!', 'Hi!', 'Bye!'], answer: 2,
          hint: '想一想，你们是刚碰面还是要分开？',
          explain: '分别时可以互相说 Bye!。Hi! 和 Hello! 用在见面时。'
        }
      ]
    },
    {
      id: 'en-u2',
      title: 'Unit 2 My first class',
      lessons: ['早晨的问候', '认识书和铅笔', '看懂课堂指令'],
      lesson: {
        title: '听动作，找物品',
        explain: '老师说“Show me your book.” 听到 Show me，准备拿东西给老师看。听到最后的 book，就知道该举起书了。',
        ask: '小熊说“Show me your bag.” 你会拿什么给它看？',
        answer: '拿我的书包给小熊看。动作没变，最后一个词换成了 bag。'
      },
      points: [
        {
          id: 'en-u2-01', module: '情景对话', name: '早晨问好',
          goal: '在早晨上课的情境中选出对应问候语。',
          stem: '早上第一节课，你想对老师说“早上好”。选哪句？',
          choices: ['Goodbye!', 'Good morning!', 'Good night!'], answer: 1,
          hint: '注意上课的时间。哪一个词表示早晨？',
          explain: 'morning 指早晨。Good morning! 就是“早上好”。'
        },
        {
          id: 'en-u2-02', module: '核心词汇', name: '辨认书写工具',
          goal: '将 pencil 与铅笔这一实物对应。',
          stem: '小文给铅笔贴英文标签。应该用哪一张？',
          choices: ['book', 'bag', 'pencil'], answer: 2,
          hint: '想想你拿在手里写字的东西用英语怎么说。',
          explain: 'pencil 是铅笔。book 是书，bag 是包。'
        },
        {
          id: 'en-u2-03', module: '核心词汇', name: '辨认阅读用品',
          goal: '在几个学习用品名称中辨认 book。',
          stem: '桌上有张词卡写着 book。应该把它放在哪件物品旁？',
          choices: ['书', '铅笔', '书包'], answer: 0,
          hint: '试着说出三件物品的英文名，再和词卡比一比。',
          explain: 'book 指书。故事书和课本都可以叫 book。'
        },
        {
          id: 'en-u2-04', module: '课堂指令', name: '理解打开的指令',
          goal: '根据 open 和物品名选择对应动作。',
          stem: '老师说“Open your book, please.”。你该怎么做？',
          choices: ['合上书', '举起铅笔', '翻开书'], answer: 2,
          hint: '先找要用的物品，再看开头的动作词。',
          explain: 'open 表示打开，book 是书。把书翻开就完成了指令。'
        },
        {
          id: 'en-u2-05', module: '课堂指令', name: '展示指定的物品',
          goal: '分辨 show me 指令要求展示的物品。',
          stem: '老师想检查文具，说“Show me your pencil.”。选出合适的动作。',
          choices: ['拿书给老师看', '拿铅笔给老师看', '把铅笔收起来'], answer: 1,
          hint: '留意句首要求做什么，也要留意句末提到了什么。',
          explain: 'Show me 表示“给我看”，your pencil 是“你的铅笔”。'
        },
        {
          id: 'en-u2-06', module: '情景对话', name: '礼貌地提请求',
          goal: '在课堂请求中选择表示“请”的礼貌用语。',
          stem: '你当小老师，请同桌翻书。想加上“请”，空格里填什么？Open your book, ___.',
          choices: ['please', 'hello', 'bye'], answer: 0,
          hint: '排除见面和分别时用的词。',
          explain: 'please 表示“请”，放在请求的句末可以让语气更礼貌。'
        }
      ]
    },
    {
      id: 'en-u3',
      title: 'Unit 3 Look, listen and learn',
      lessons: ['看与听', '跟说和读书', '描述课堂活动'],
      lesson: {
        title: '像回声一样跟着说',
        explain: '听到 Say after me，先等老师说完。老师说“Say after me. Good morning!” 你就像回声一样，只跟着说后面的问候语。',
        ask: '小老师说“Say after me. Bye, Max!” 你跟着说哪一句？',
        answer: 'Bye, Max! 前一句是请你跟读，跟着说后一句就好。'
      },
      points: [
        {
          id: 'en-u3-01', module: '课堂指令', name: '找到要看的对象',
          goal: '按 look at 后面的词判断要看哪里。',
          stem: '小老师拿着一本书，说“Look at my book.”。你要看什么？',
          choices: ['小老师的帽子', '自己的书', '小老师的书'], answer: 2,
          hint: '注意说话人是谁，my 指的是谁的东西？',
          explain: 'Look at 是“看”，my book 是说话人自己的书。'
        },
        {
          id: 'en-u3-02', module: '核心词汇', name: '辨认听的动作',
          goal: '根据动作场景辨认 listen 的含义。',
          stem: '小雨把手放在耳朵旁，示意大家仔细听。哪张动作卡最合适？',
          choices: ['Listen!', 'Look!', 'Read!'], answer: 0,
          hint: '在心里做一遍三个动作，分清它们各用到什么。',
          explain: 'listen 表示听，look 表示看，read 表示读。'
        },
        {
          id: 'en-u3-03', module: '课堂指令', name: '跟着示范说',
          goal: '理解 say after me 要求重复示范的话。',
          stem: '老师说“Say after me. Open your book.”。你应该怎么做？',
          choices: ['只翻开书', '跟着说“Open your book.”', '和老师打招呼'], answer: 1,
          hint: '先弄清第一句话要你做什么。',
          explain: 'Say after me. 是“跟我说”。这里要跟着老师说出第二句话。'
        },
        {
          id: 'en-u3-04', module: '核心词汇', name: '区分读书和翻书',
          goal: '区分 read 和 open 对应的动作。',
          stem: '书已经打开了。哪条指令请你读书？',
          choices: ['Read your book.', 'Open your book.', 'Show me your book.'], answer: 0,
          hint: '三句里都有 book，重点比较开头的动作词。',
          explain: 'read 是读。open 是打开，show 是展示。'
        },
        {
          id: 'en-u3-05', module: '句意理解', name: '辨认一起做动作的人',
          goal: '根据 I 和 we 分辨一个人和一组人的活动。',
          stem: '小组长说“We read.”。这句话里，谁在读？',
          choices: ['只有小组长', '只有老师', '小组长和伙伴们'], answer: 2,
          hint: '想想小组长说的第一个词和 I 有什么不同。',
          explain: 'we 是“我们”，包括说话的人和一起活动的伙伴。'
        },
        {
          id: 'en-u3-06', module: '综合运用', name: '按顺序做动作',
          goal: '按两条简短指令出现的先后确定动作顺序。',
          stem: '游戏规定按顺序做动作。两张卡依次是 Listen! 和 Say hello!。怎么做？',
          choices: ['先打招呼，再听', '先听，再打招呼', '先读书，再听'], answer: 1,
          hint: '逐张看动作卡，做完第一张再看第二张。',
          explain: 'Listen! 要求听，Say hello! 要求说你好。两张卡的顺序是先听后说。'
        }
      ]
    },
    {
      id: 'en-u4',
      title: 'Unit 4 Ready for school',
      lessons: ['整理上学物品', '介绍自己的物品', '出发前的准备'],
      lesson: {
        title: '介绍我的文具',
        explain: '拿起自己的铅笔，说“This is my pencil.” 这里的 my 是“我的”。换一样东西介绍时，保留 This is my，换掉后面的物品名。',
        ask: '你拿起自己的笔盒（pencil case），可以怎样介绍？',
        answer: 'This is my pencil case. 在 my 后面把笔盒的名字完整说出来。'
      },
      points: [
        {
          id: 'en-u4-01', module: '核心词汇', name: '认识随身水瓶',
          goal: '根据物品用途辨认 bottle。',
          stem: '上学要带一个装水的瓶子。清单上哪一个词指它？',
          choices: ['book', 'bottle', 'bag'], answer: 1,
          hint: '三个词都以 b 开头，试着把整个词认完。',
          explain: 'bottle 是瓶子。book 是书，bag 是包。'
        },
        {
          id: 'en-u4-02', module: '核心词汇', name: '区分铅笔与笔盒',
          goal: '分辨 pencil 与 pencil case 表示的不同物品。',
          stem: '同学写下 pencil case。要找的是哪样东西？',
          choices: ['铅笔盒', '铅笔', '帽子'], answer: 0,
          hint: '看完整个词组，别漏掉第二个词。',
          explain: 'pencil 是铅笔，加上 case 就表示装铅笔的盒子或笔袋。'
        },
        {
          id: 'en-u4-03', module: '核心词汇', name: '认识装书的包',
          goal: '联系上学场景辨认 bag。',
          stem: '书和笔盒都装进了书包。哪个词可以给书包做标签？',
          choices: ['cap', 'book', 'bag'], answer: 2,
          hint: '想想哪件物品能把其他学习用品一起带走。',
          explain: 'bag 是包，在上学的场景里可以指书包。'
        },
        {
          id: 'en-u4-04', module: '核心词汇', name: '辨认帽子',
          goal: '将 cap 与可戴在头上的帽子对应。',
          stem: '小可说“This is my cap.”。她介绍的是什么？',
          choices: ['水瓶', '帽子', '书包'], answer: 1,
          hint: '重点看句末那个表示物品的短词。',
          explain: 'cap 指帽子，my cap 就是“我的帽子”。'
        },
        {
          id: 'en-u4-05', module: '句意理解', name: '介绍自己的物品',
          goal: '用 This is my ... 对应物品和所属人。',
          stem: '小东指着自己的水瓶说“这是我的水瓶”。哪句和他的意思一样？',
          choices: ['This is your bottle.', 'This is my bag.', 'This is my bottle.'], answer: 2,
          hint: '检查两件事，物品对不对，是谁的？',
          explain: 'my 表示“我的”。bottle 是瓶子，这里指水瓶。your bottle 指对方的水瓶。'
        },
        {
          id: 'en-u4-06', module: '情景对话', name: '说明已经准备好',
          goal: '选择表达自己已做好准备的句子。',
          stem: '上学的东西都带齐了。你想告诉家人“我准备好了”，选哪句？',
          choices: ['I’m ready!', 'I’m Lin.', 'I’m a teacher.'], answer: 0,
          hint: '三句话开头一样。比较后面说的是状态、名字还是身份。',
          explain: 'ready 表示准备好了。I’m ready! 可以用在收拾好东西、准备出发时。'
        }
      ]
    },
    {
      id: 'en-u5',
      title: 'Unit 5 People around me',
      lessons: ['家庭称谓', '老师与同学', '看照片介绍人物', '表达对家人的爱'],
      lesson: {
        title: '说说礼物送给谁',
        explain: '小鹿画了一幅画，递给爸爸时说“This is for you.” 这里的 for 是“给”，后面的 you 是“你”。小鹿正对着爸爸说话，画就送给了爸爸。',
        ask: '小鹿拿着一朵花，对妈妈说“This is for you.” 花送给了谁？',
        answer: '送给了妈妈。听到 you，看看小鹿正在对谁说话。'
      },
      points: [
        {
          id: 'en-u5-01', module: '核心词汇', name: '分清父母的称呼',
          goal: '把 mum、dad 与妈妈、爸爸一一对应。',
          stem: '两张照片从左到右是妈妈、爸爸。英文标签怎样摆？',
          choices: ['dad、mum', 'mum、sister', 'mum、dad'], answer: 2,
          hint: '按照片的顺序先看左边，再确认右边。',
          explain: 'mum 是妈妈，dad 是爸爸。妈妈的照片在左，先放 mum。'
        },
        {
          id: 'en-u5-02', module: '核心词汇', name: '兄弟姐妹的称呼',
          goal: '根据亲属关系分辨 brother 和 sister。',
          stem: '小文想把哥哥和弟弟的照片放在同一组。哪个词两个都能用？',
          choices: ['brother', 'sister', 'dad'], answer: 0,
          hint: '英语里有的称呼能同时指比自己大和比自己小的家人。',
          explain: 'brother 可以指哥哥或弟弟。sister 可以指姐姐或妹妹。'
        },
        {
          id: 'en-u5-03', module: '核心词汇', name: '辨认校园中的人物',
          goal: '根据教学和同班学习的关系区分 teacher 与 classmate。',
          stem: '小青和我在同一个班上课。我要介绍她是我的同班同学，选哪个词？',
          choices: ['teacher', 'classmate', 'mum'], answer: 1,
          hint: '先想两个人在学校是什么关系。',
          explain: 'classmate 指同班同学，teacher 指老师。'
        },
        {
          id: 'en-u5-04', module: '情景对话', name: '回答关于男孩的提问',
          goal: '根据 Who’s he? 和已知关系选择回答。',
          stem: '同桌指着你弟弟的照片问“Who’s he?”。你要告诉她这是你的弟弟，怎么说？',
          choices: ['He’s my dad.', 'He’s my brother.', 'She’s my sister.'], answer: 1,
          hint: '先看提问用 he 还是 she，再确认照片中的家人。',
          explain: '问句里的 he 指照片里的男孩。my brother 可以表示“我的弟弟”。'
        },
        {
          id: 'en-u5-05', module: '情景对话', name: '询问照片里的女士',
          goal: '根据人物和回答选出与 she 相符的身份提问。',
          stem: '小乐指着照片中的女老师回答“She’s my teacher.”。刚才朋友问的是哪句？',
          choices: ['Who’s he?', 'What’s your name?', 'Who’s she?'], answer: 2,
          hint: '想一想，朋友想知道的是照片里的人还是小乐自己的名字。',
          explain: 'she 指她。Who’s she? 问“她是谁”，可以回答她是我的老师。'
        },
        {
          id: 'en-u5-06', module: '句意理解', name: '表达对家人的爱',
          goal: '区分表达喜爱、介绍人物和向人问候。',
          stem: '小晴有一个妹妹，没有姐姐。她写下“I love my sister.”，想表达什么？',
          choices: ['我爱我的妹妹。', '这是我的妹妹。', '我的妹妹在读书。'], answer: 0,
          hint: '三个选项里都有家人，重点看 I 后面的词。',
          explain: 'love 表示爱。sister 可以指姐姐或妹妹，小晴说的是妹妹。'
        },
        {
          id: 'en-u5-07', module: '句意理解', name: '找到礼物的收件人',
          goal: '理解 for 后面的人是要收到物品的人。',
          stem: '小米拿着一张贺卡说“This is for my teacher.”。贺卡要送给谁？',
          choices: ['妈妈', '同桌', '老师'], answer: 2,
          hint: '留意 for 后面的人物称呼。',
          explain: 'for 在这里表示“给”。my teacher 是“我的老师”，这张卡要送给老师。'
        }
      ]
    },
    {
      id: 'en-u6',
      title: 'Revision A robot show',
      lessons: ['相约看展', '与机器人互动', '介绍朋友和家人'],
      lesson: {
        title: '邀请机器人一起玩',
        explain: '在展台前，朵朵想和机器人一起读书。她说“Let’s read!” 用 Let’s 邀请伙伴一起做事，后面再说想做的动作。',
        ask: '唱歌可以说 sing。你想邀请机器人一起唱歌，怎么说？',
        answer: 'Let’s sing! 先用 Let’s 发出邀请，再接上唱歌的动作 sing。'
      },
      points: [
        {
          id: 'en-u6-01', module: '综合运用', name: '读懂一起出发的提议',
          goal: '在看展情境中判断 Let’s go! 提议的行动。',
          stem: '看机器人展的伙伴都到齐了。小明说“Let’s go!”。他提议大家做什么？',
          choices: ['一起出发', '互相道别', '打开课本'], answer: 0,
          hint: '想想大家已经集合好了，接下来能一起做什么。',
          explain: 'Let’s 表示提议大家一起做事。go 是走、去，合起来就是“我们走吧”。'
        },
        {
          id: 'en-u6-02', module: '综合运用', name: '分清问候和自我介绍',
          goal: '在连续的问候和自我介绍中提取说话人的名字。',
          stem: '小机器人说“Hi, Tao! I’m Kiki.”。机器人自己叫什么？',
          choices: ['Tao', 'Hi', 'Kiki'], answer: 2,
          hint: '一个名字是对方的，一个名字是自己的。留意 I’m 在哪里。',
          explain: '机器人先向 Tao 问好，再用 I’m 介绍自己，所以它叫 Kiki。'
        },
        {
          id: 'en-u6-03', module: '综合运用', name: '从对话判断人物关系',
          goal: '结合名字和称谓确定一起看展的人是谁。',
          stem: '机器人问“Who’s she?”。安安答“She’s Lan, my classmate.”。小兰是安安的谁？',
          choices: ['姐姐', '同班同学', '老师'], answer: 1,
          hint: '名字后面还有一个说明两人关系的词。',
          explain: 'Lan 是名字，my classmate 说明小兰和安安在同一班。'
        },
        {
          id: 'en-u6-04', module: '综合运用', name: '选择动作和物品都对的指令',
          goal: '同时核对展示动作和展示物品，选出正确指令。',
          stem: '展台上有帽子和水瓶。你要请机器人把水瓶给你看，选哪条指令？',
          choices: ['Show me a bottle, please.', 'Show me a cap, please.', 'Open a bottle, please.'], answer: 0,
          hint: '先比较开头的动作，再核对物品名。',
          explain: 'Show me 表示给我看。bottle 是瓶子，这里指水瓶。Open a bottle 是打开瓶子，动作不同。'
        },
        {
          id: 'en-u6-05', module: '综合运用', name: '分清对话中的物品归属',
          goal: '结合说话人和听话人理解 your 指谁的物品。',
          stem: '亮亮和机器人各有一个包。机器人对亮亮说“Open your bag, please.”。亮亮该打开哪个包？',
          choices: ['机器人的包', '亮亮自己的包', '老师的包'], answer: 1,
          hint: '找出这句话是谁对谁说的，再想“你”指的是谁。',
          explain: '机器人在对亮亮说话，your bag 就是亮亮的包。'
        }
      ]
    }
  ]
}
