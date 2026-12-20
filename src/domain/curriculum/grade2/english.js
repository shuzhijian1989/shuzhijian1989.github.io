// lessons 归纳单元活动，便于按学习主题导航。
export default {
  id: 'en',
  subject: '英语',
  edition: '人教PEP版（一年级起点）',
  basis: '本册为地方课程可选的预备级教材。依据人教社教材简介及公开的二年级上册目录、分单元课文和词表整理，未逐页核验 2026 秋印次。同步选择题考查文字理解，期中卷按第 1～3 单元编写，实际进度以学校为准。',
  sources: [
    { title: '人民教育出版社 · 人教版英语（PEP）一至六年级新教材简介', url: 'https://www.pep.com.cn/xw/zt/hd/12/xjcjs/xx/202409/t20240920_1995564.html' },
    { title: '天天点读 · 人教 PEP 版英语二年级上册目录', url: 'https://www.ai2book.com/diandu/book/45821' },
    { title: '英语朗读宝 · 人教 PEP 二年级上册目录与分单元课文', url: 'https://yy.suyang123.com/xiaoxue/ernianji/rjbp_shangce.html' },
    { title: '英语朗读宝 · 二年级上册单元词汇表', url: 'https://yy.suyang123.com/xiaoxue/ernianji/rjbp_shangce_listen9.html' },
    { title: '英语朗读宝 · 第五单元 Work time 课文', url: 'https://yy.suyang123.com/xiaoxue/ernianji/rjbp_shangce_listen5.html' },
    { title: '英语朗读宝 · 复习单元 Happy time! 活动', url: 'https://yy.suyang123.com/xiaoxue/ernianji/rjbp_shangce_listen6.html' }
  ],
  units: [
    {
      id: 'g2-en-u1',
      title: 'Unit 1 Fun numbers and letters',
      lessons: ['从一数到十', '在画中找数字和字母', '唱字母歌', '数一数字母和单词'],
      lesson: {
        title: '分清字母和单词',
        explain: '看看 red bag。先数一数字母，一个一个点过去，空格跳过，一共六个字母。再数单词，空格两边各有一个词，合起来就是两个单词。',
        ask: '读一读 a pen。你能数出几个字母、几个单词？',
        answer: '四个字母，两个单词。a、p、e、n 各算一个字母，a 自己也能当一个单词。'
      },
      points: [
        {
          id: 'g2-en-u1-01', module: '核心词汇', name: '读出星星的数量',
          goal: '数出一组图形，匹配相应的英语数词。',
          stem: '卡片上有 ★★ ★★★。用哪个英语单词说出星星的总数？',
          choices: ['four', 'five', 'three'], answer: 1,
          hint: '从左往右点着数，中间空了一格也要接着数。',
          explain: '两颗加三颗，一共五颗。五是 five，四是 four，三是 three。'
        },
        {
          id: 'g2-en-u1-02', module: '核心词汇', name: '接着数到十',
          goal: '根据前后两个数词找出漏掉的数词。',
          stem: '小熊按顺序往上数。six, seven, ____, nine, ten。漏了哪个词？',
          choices: ['five', 'four', 'eight'], answer: 2,
          hint: '先把空格两边的词换成数字，再想它们中间是哪一个数。',
          explain: 'seven 是七，nine 是九。七和九中间是八，读作 eight。'
        },
        {
          id: 'g2-en-u1-03', module: '句意理解', name: '分清数字和数量',
          goal: '区分看见一个数字与看见几件物品的说法。',
          stem: 'Sam 说“I see number 4.”。他指出了什么？',
          choices: ['数字 4', '四支铅笔', '四个字母'], answer: 0,
          hint: '留心 4 前面的词，再看看句中有没有物品的名称。',
          explain: 'number 4 指数字 4。说四支铅笔要用 four pencils。'
        },
        {
          id: 'g2-en-u1-04', module: '情景对话', name: '报告自己看到的物品',
          goal: '用 I see 同时说对物品和数量。',
          stem: '寻宝游戏中，你找到了两本书。怎么告诉同伴？',
          choices: ['I see two bags.', 'I see two books.', 'I see three books.'], answer: 1,
          hint: '给每句话找出两个线索，先看找到什么，再看有几个。',
          explain: 'two 表示两个，books 指书。two bags 是两个书包，three books 是三本书。'
        },
        {
          id: 'g2-en-u1-05', module: '字母认读', name: '找到相邻的字母',
          goal: '按字母表顺序补出缺失的字母。',
          stem: '字母小火车从左往右开，依次是 M、N、____、P。哪节车厢掉队了？',
          choices: ['字母 O', '字母 Q', '字母 L'], answer: 0,
          hint: '从 M 开始轻声唱一唱字母歌，唱到 P 就停。',
          explain: '这一段的顺序是 M、N、O、P。O 在 N 和 P 之间。'
        },
        {
          id: 'g2-en-u1-06', module: '字母认读', name: '数出单词中的字母',
          goal: '逐个数字母，重复的字母也计入总数。',
          stem: '看单词 book。I see ____ letters. 空格里填哪个词？',
          choices: ['two', 'three', 'four'], answer: 2,
          hint: '用手指依次点过每一个位置。碰到长得一样的字母也继续数。',
          explain: 'book 中依次是 b、o、o、k，共四个字母，所以填 four。'
        },
        {
          id: 'g2-en-u1-07', module: '句意理解', name: '按空格数单词',
          goal: '区分短句中的单词数和字母数。',
          stem: '小雨想数“I see pens.”里有几个单词。她该怎么说？',
          choices: ['Two words.', 'Three words.', 'Eight words.'], answer: 1,
          hint: '留心单词之间的空格，句号不用单独数。',
          explain: 'I、see、pens 各是一个单词，共三个单词。句子里还有八个字母，和单词数不同。'
        }
      ]
    },
    {
      id: 'g2-en-u2',
      title: 'Unit 2 A great picture',
      lessons: ['认识颜色', '用颜色描述画面', '一起画宠物公园', '字母 Aa、Bb、Cc'],
      lesson: {
        title: '把颜色放在物品前',
        explain: '画一只蓝猫，可以说 a blue cat。想把它改成红猫，就把 blue 换成 red，变成 a red cat。颜色词要放在 cat 前面。',
        ask: '小狗是 dog。你会用英语说“一只黄色的小狗”吗？',
        answer: 'a yellow dog。先说 a，把表示黄色的 yellow 放在 dog 前面。'
      },
      points: [
        {
          id: 'g2-en-u2-01', module: '核心词汇', name: '按颜色挑选画笔',
          goal: '把颜色词与所需的彩笔配对。',
          stem: '小鹿要用棕色画树干。应该递给它哪支笔？',
          choices: ['green', 'blue', 'brown'], answer: 2,
          hint: '想一想，读到每个单词时你会想到哪一种颜色？',
          explain: 'brown 是棕色，green 是绿色，blue 是蓝色。'
        },
        {
          id: 'g2-en-u2-02', module: '核心词汇', name: '辨认表示颜色的 orange',
          goal: '结合物品和句子判断 orange 的意思。',
          stem: '画上写着“The cat is orange.”。这只猫是什么颜色的？',
          choices: ['橙色', '红色', '黄色'], answer: 0,
          hint: '先找到画的是谁，再看 is 后面写的是什么颜色。',
          explain: 'orange 在这里形容猫的颜色，意思是橙色。红色是 red，黄色是 yellow。'
        },
        {
          id: 'g2-en-u2-03', module: '句意理解', name: '分清哪幅画是自己的',
          goal: '根据 my 和 your 判断物品属于谁。',
          stem: '乐乐对你说“My flower is blue. Your flower is red.”。你画的花是什么颜色？',
          choices: ['蓝色', '红色', '白色'], answer: 1,
          hint: '想一想，乐乐说话时，哪个词指向正在听的你？',
          explain: '乐乐用 my 说自己的花，用 your 说你的花。你的花是 red，红色的。'
        },
        {
          id: 'g2-en-u2-04', module: '情景对话', name: '邀请同伴一起画',
          goal: '选出同时表达邀请、颜色和动物的句子。',
          stem: '你想邀同伴一起画一只白兔，怎么说？',
          choices: ['Let’s draw a white rabbit.', 'Let’s draw a brown rabbit.', 'Let’s draw a white cat.'], answer: 0,
          hint: '三句话开头相同，仔细比一比后面的颜色和动物。',
          explain: 'Let’s draw 表示“一起画吧”，white 是白色，rabbit 是兔子。'
        },
        {
          id: 'g2-en-u2-05', module: '句意理解', name: '读懂涂色建议',
          goal: '从涂色指令中找出对象和目标颜色。',
          stem: '小画家指着一条鱼说“Let’s colour it green.”。接下来要做什么？',
          choices: ['把鱼涂成黄色', '再画一条绿鱼', '把这条鱼涂成绿色'], answer: 2,
          hint: '比较 colour 和 draw 的动作，再看 it 指向什么。',
          explain: 'colour 是涂色，it 指已经画好的鱼，green 是绿色。'
        },
        {
          id: 'g2-en-u2-06', module: '字母认读', name: '给单词找首字母',
          goal: '按单词的开头匹配大写字母 A、B、C。',
          stem: '把 cat、apple、bag 依次放进首字母信箱。信箱顺序应该是哪一组？',
          choices: ['B、A、C', 'C、A、B', 'C、B、A'], answer: 1,
          hint: '分别圈出单词最左边的字母，再想对应的大写字母。',
          explain: 'cat 以 c 开头，apple 以 a 开头，bag 以 b 开头，对应 C、A、B。'
        },
        {
          id: 'g2-en-u2-07', module: '综合运用', name: '给彩色动物配说明',
          goal: '结合数量和颜色读懂两句画面介绍。',
          stem: '“I see three birds. They’re yellow.” 哪张画和介绍一样？',
          choices: ['三只黄色小鸟', '两只黄色小鸟', '三只蓝色小鸟'], answer: 0,
          hint: '第一句告诉你有几只，第二句补充了它们的颜色。',
          explain: 'three birds 是三只小鸟。They 指前面的鸟，yellow 说明它们是黄色的。'
        }
      ]
    },
    {
      id: 'g2-en-u3',
      title: 'Unit 3 Helpful hands',
      lessons: ['在家帮忙', '打扫房间和喂宠物', '询问同伴会做什么', '字母 Dd、Ee、Ff'],
      lesson: {
        title: '把“我会”改成问句',
        explain: '“I can help Mum.” 说的是我能帮妈妈。想问同伴能不能帮妈妈，就把开头换成 Can you，变成“Can you help Mum?”',
        ask: '小兰说“I can water the plants.” 你想问同桌会不会给植物浇水，怎么问？',
        answer: 'Can you water the plants? 开头换成 Can you，后面浇水的动作照着说。'
      },
      points: [
        {
          id: 'g2-en-u3-01', module: '核心词汇', name: '分清地面和桌子',
          goal: '读懂打扫指令中的地点或物品。',
          stem: '值日卡上写着“Clean the floor.”。轮到你做哪件事？',
          choices: ['擦桌子', '打扫地面', '给植物浇水'], answer: 1,
          hint: '先读表示动作的词，再看 the 后面要打扫的地方。',
          explain: 'clean 是打扫，floor 是地面。擦桌子要说 clean the table。'
        },
        {
          id: 'g2-en-u3-02', module: '核心词汇', name: '给小动物喂食',
          goal: '选用表示喂食的动词补全短语。',
          stem: '小鱼饿了，乐乐准备喂鱼。I can ____ the fish.',
          choices: ['draw', 'clean', 'feed'], answer: 2,
          hint: '想想小鱼现在需要什么，再找出对应的动作。',
          explain: 'feed 表示喂食，feed the fish 就是喂鱼。draw 是画，clean 是清洁。'
        },
        {
          id: 'g2-en-u3-03', module: '句意理解', name: '读懂谁在帮助谁',
          goal: '从 I can help 后面找出被帮助的人。',
          stem: '弟弟在收拾书包。姐姐对妈妈说“I can help my brother.” 她愿意帮谁？',
          choices: ['她的弟弟', '她的妈妈', '她的爸爸'], answer: 0,
          hint: '顺着 help 往后看，找出表示家人的词。',
          explain: '说话的是姐姐，她说的 my brother 在这里指她的弟弟。'
        },
        {
          id: 'g2-en-u3-04', module: '情景对话', name: '肯定回答能力提问',
          goal: '用肯定答语回应 Can you 开头的问句。',
          stem: '爸爸问“Can you feed the dog?”。你想说自己会，怎么答？',
          choices: ['Can you help?', 'Yes, I can.', 'I see a dog.'], answer: 1,
          hint: '你要直接回答爸爸的问题。想想回答自己会做时应以谁作主语。',
          explain: 'Can you ...? 问“你能……吗”。回答自己能做到，可以说“Yes, I can.”。'
        },
        {
          id: 'g2-en-u3-05', module: '情景对话', name: '询问能否帮忙',
          goal: '区分询问同伴和介绍自己的能力。',
          stem: '做家务小调查时，你想问同桌能不能擦桌子。怎么问？',
          choices: ['Can you clean the table?', 'I can clean the table.', 'Can you clean the floor?'], answer: 0,
          hint: '既要向对方提问，也要确认问的是哪项家务。',
          explain: 'Can you 用来问对方能不能做，clean the table 是擦桌子。I can 说的是自己会做。'
        },
        {
          id: 'g2-en-u3-06', module: '字母认读', name: '匹配开头字母相同的词',
          goal: '比较 D、E、F 对应单词的开头字母。',
          stem: '给 fly 找一张首字母相同的单词卡。该拿哪张？',
          choices: ['dog', 'elephant', 'fish'], answer: 2,
          hint: '读一读卡片左边的第一个字母，不用比较单词的长短。',
          explain: 'fly 和 fish 都以 f 开头。dog 以 d 开头，elephant 以 e 开头。'
        },
        {
          id: 'g2-en-u3-07', module: '综合运用', name: '核对帮忙清单',
          goal: '从两项家务中找出搭配完全相符的清单。',
          stem: '小安说“I can help Dad. I can water the plants and feed the dog.”。他的清单上有哪两件事？',
          choices: ['擦桌子和喂狗', '浇花草和喂鱼', '浇花草和喂狗'], answer: 2,
          hint: '找到 and，把前后的两件事分别读一遍，再逐一核对。',
          explain: 'water the plants 是给植物浇水，feed the dog 是喂狗，两项都要选对。'
        }
      ]
    },
    {
      id: 'g2-en-u4',
      title: "Unit 4 I'm happy!",
      lessons: ['询问感受', '说说大家的心情', '制作心情转盘', '字母 Gg、Hh、Ii'],
      lesson: {
        title: '说说他和她的感受',
        explain: '妹妹生气时说“I’m angry.” 你把她的感受告诉爸爸，可以说“She’s angry.” 心情没变，说话的人换了，开头也要换。',
        ask: '弟弟说“I’m hungry.” 你怎么用英语告诉妈妈“他饿了”？',
        answer: 'He’s hungry. 说弟弟的感受，用 He’s 开头，后面保留 hungry。'
      },
      points: [
        {
          id: 'g2-en-u4-01', module: '核心词汇', name: '识别伤心的心情',
          goal: '把表示难过的单词与心情卡配对。',
          stem: '小兔的风筝飞走了。它很难过，该把哪张卡片放到心情罐里？',
          choices: ['sad', 'angry', 'happy'], answer: 0,
          hint: '试着做出每张卡片代表的表情，再想小兔想表达什么。',
          explain: 'sad 是难过的，angry 是生气的，happy 是开心的。'
        },
        {
          id: 'g2-en-u4-02', module: '核心词汇', name: '分清饿了和累了',
          goal: '根据身体感受选用 hungry 或 tired。',
          stem: '走了很久，小鹿想说“我累了，想休息”。哪句话说出了它的疲劳感？',
          choices: ['I’m hungry.', 'I’m angry.', 'I’m tired.'], answer: 2,
          hint: '分别想想吃东西、休息和生气时会说什么。',
          explain: 'I’m tired. 表示“我累了”。hungry 说的是饿，angry 说的是生气。'
        },
        {
          id: 'g2-en-u4-03', module: '情景对话', name: '关心朋友的感受',
          goal: '在需要了解朋友感受时选出合适的问句。',
          stem: '同桌坐着不说话，你想问他“你感觉怎么样”。怎么说？',
          choices: ['What’s your name?', 'How do you feel?', 'Can you help me?'], answer: 1,
          hint: '想想哪一句适合让同桌说说自己的心情。',
          explain: 'How do you feel? 用来询问感受。另外两句分别是问名字和请求帮助。'
        },
        {
          id: 'g2-en-u4-04', module: '情景对话', name: '说出自己的心情',
          goal: '用第一人称回答关于自己感受的问题。',
          stem: '老师问你“How do you feel?”。你刚获得一颗星，想说自己很开心。',
          choices: ['He’s happy.', 'I’m happy.', 'She’s happy.'], answer: 1,
          hint: '三句话都提到开心。看看是谁在回答，谁得到了星星。',
          explain: '你说自己的感受要用 I’m。He’s 和 She’s 用来介绍他或她的感受。'
        },
        {
          id: 'g2-en-u4-05', module: '句意理解', name: '分清我们和他们',
          goal: '根据 we 和 they 区分两组人的感受。',
          stem: '蓝队队长指着红队说“They’re tired.”，又指着自己这一队说“We’re hungry.”。哪队饿了？',
          choices: ['红队', '两队都说饿了', '蓝队'], answer: 2,
          hint: '跟着队长手指的方向读，想想每句话说的是哪一队。',
          explain: 'We’re 指队长所在的蓝队，hungry 是饿了。They’re tired. 说的是红队累了。'
        },
        {
          id: 'g2-en-u4-06', module: '字母认读', name: '配对大小写字母',
          goal: '把 G、H、I 与单词开头的小写字母对应起来。',
          stem: 'horse、iguana、gorilla 的首字母换成大写，依次是哪一组？',
          choices: ['H、I、G', 'G、I、H', 'H、G、I'], answer: 0,
          hint: '用手遮住每个单词的后半部分，看看最前面的字母。',
          explain: '三个词的首字母依次是 h、i、g。对应的大写字母是 H、I、G。'
        },
        {
          id: 'g2-en-u4-07', module: '综合运用', name: '读懂安慰家人的计划',
          goal: '从短句中看出谁需要安慰以及同伴提议的做法。',
          stem: '小明只有一个妹妹。他说“My sister is sad. Let’s sing a song for her.” 大家打算怎么做？',
          choices: ['给妹妹唱歌', '给小明唱歌', '给妹妹做蛋糕'], answer: 0,
          hint: '先读出是谁难过，再看 Let’s 后面提出的活动。',
          explain: 'my sister 在这里指小明的妹妹。sing a song 是唱歌，for her 表示唱给她听。'
        }
      ]
    },
    {
      id: 'g2-en-u5',
      title: 'Unit 5 Work time',
      lessons: ['介绍自己的玩具', '把玩具收好', '准备学习用品', '字母 Jj、Kk'],
      lesson: {
        title: '用 it 代替玩具名',
        explain: '“I have a kite. I put it away.” 我有一只风筝，我把它收起来。前一句已经说过风筝了，后一句用 it 指这只风筝就行。',
        ask: '“I have a ball. I put it away.” 试着把 it 换成玩具名，第二句怎么说？',
        answer: 'I put the ball away. 回到前一句找到 ball，第二句的 it 就是指这个球。'
      },
      points: [
        {
          id: 'g2-en-u5-01', module: '核心词汇', name: '分清小船和球',
          goal: '辨认形近的玩具名称 boat 和 ball。',
          stem: '玩具架要贴标签。哪一组依次是“小船、球、小汽车”？',
          choices: ['ball, boat, car', 'boat, car, ball', 'boat, ball, car'], answer: 2,
          hint: '两个 b 开头的单词容易弄混，继续往后看一看。',
          explain: 'boat 是小船，ball 是球，car 是小汽车。boat 和 ball 的第二个字母就不同。'
        },
        {
          id: 'g2-en-u5-02', module: '情景对话', name: '介绍自己有的玩具',
          goal: '用 I have 表达自己拥有某件物品。',
          stem: '玩具分享会上，你想告诉大家“我有一个玩偶”。该说哪句？',
          choices: ['I see a doll.', 'I have a doll.', 'I have a ball.'], answer: 1,
          hint: '看见一样东西和拥有一样东西，用的词一样吗？再核对玩具名称。',
          explain: 'I have 表示“我有”，doll 表示玩偶。I see 只表示“我看见”。'
        },
        {
          id: 'g2-en-u5-03', module: '句意理解', name: '读懂收纳指令',
          goal: '根据 put ... away 判断物品要放到哪里。',
          stem: '游戏结束了，老师说“Put your toy car away, please.”。你该怎么做？',
          choices: ['把玩具车收好', '拿出玩具车', '画一辆玩具车'], answer: 0,
          hint: '把句子里的物品暂时遮住，看一看剩下的动作词。',
          explain: 'put ... away 是“把……收起来”。这里要把自己的玩具车收好。'
        },
        {
          id: 'g2-en-u5-04', module: '句意理解', name: '找出 it 指的玩具',
          goal: '联系前一句找出 it 所代表的物品。',
          stem: '“I have a toy boat. It’s blue. My ball is red.” 哪件玩具是蓝色的？',
          choices: ['球', '玩具船', '玩具车'], answer: 1,
          hint: '回到 It’s blue. 前一句，找找刚介绍了什么。',
          explain: 'It 指刚介绍的 toy boat，所以蓝色的是玩具船。球是红色的。'
        },
        {
          id: 'g2-en-u5-05', module: '核心词汇', name: '辨认拿出和收起',
          goal: '分清 take out 和 put away 两个动作。',
          stem: '“I take out my pencils.” 小安对铅笔做了什么？',
          choices: ['把铅笔收起来', '给铅笔涂色', '把铅笔拿出来'], answer: 2,
          hint: '想想 out 表示的方向，再判断铅笔是往里放还是往外拿。',
          explain: 'take out 表示拿出来，put away 表示收起来。这里是拿出铅笔。'
        },
        {
          id: 'g2-en-u5-06', module: '字母认读', name: '认读 J 和 K',
          goal: '根据单词首字母为 J、K 两列分组。',
          stem: '按首字母分组，jeep 在 J 组，kangaroo 在 K 组。kite 和谁一组？',
          choices: ['和 kangaroo 一组', '和 jeep 一组', '这两组都不放'], answer: 0,
          hint: '只比较每个词开头的字母，别被单词的长短影响。',
          explain: 'kite 和 kangaroo 都以小写 k 开头，对应大写 K。'
        },
        {
          id: 'g2-en-u5-07', module: '综合运用', name: '按学习安排准备物品',
          goal: '根据学习时间和具体任务，选择恰当的准备动作。',
          stem: '“It’s study time. Let’s read.” 玩具球在桌上，书在书包里。哪种准备最合适？',
          choices: ['Take out the ball.', 'Put away the ball. Take out the book.', 'Put away the book.'], answer: 1,
          hint: '先想接下来要进行的活动需要什么，再对照桌上和包里的东西。',
          explain: 'study time 是学习时间，read 是读书。先把桌上的球收好，再拿出书，就可以读了。'
        }
      ]
    },
    {
      id: 'g2-en-u6',
      title: 'Revision Happy time!',
      lessons: ['给词语分类', '分享彩色玩具', '一起整理房间', '交流感受'],
      lesson: {
        title: '说清玩具的数量和颜色',
        explain: '玩具架上有四个白色的球。按“几个、什么颜色、什么玩具”依次说，就是 four white balls。球有好几个，ball 末尾要加 s。',
        ask: '玩具箱里有五辆蓝色的小汽车（car）。用英语怎么说这组玩具？',
        answer: 'five blue cars。先说数量 five，再说颜色 blue，最后说 cars，记得加上 s。'
      },
      points: [
        {
          id: 'g2-en-u6-01', module: '综合运用', name: '给混在一起的词分类',
          goal: '找出只含数词的一组词卡。',
          stem: '只有写着数字的英语词卡能进“数字屋”。哪组词卡可以全部放进去？',
          choices: ['one, ten, toy', 'six, sad, seven', 'two, nine, four'], answer: 2,
          hint: '逐个读过去，如果碰到表示玩具或心情的词，就换下一组。',
          explain: 'two、nine、four 分别是二、九、四。toy 是玩具，sad 是难过的。'
        },
        {
          id: 'g2-en-u6-02', module: '综合运用', name: '核对玩具的数量和颜色',
          goal: '把两组玩具各自的数量和颜色正确配对。',
          stem: '“I have two green cars and three red boats.” 玩具盒里有哪一组玩具？',
          choices: ['两辆绿车和三条红船', '三辆绿车和两条红船', '两辆红车和三条绿船'], answer: 0,
          hint: '先从 and 前面找出一组，再对照后面的另一组。',
          explain: 'two green cars 是两辆绿车，three red boats 是三条红船。'
        },
        {
          id: 'g2-en-u6-03', module: '综合运用', name: '读懂两种颜色的组合',
          goal: '根据两个颜色词挑出对应的双色玩具。',
          stem: '“My ball is white and yellow.” 小狗应该叼回哪个球？',
          choices: ['蓝黄相间的球', '白绿相间的球', '白黄相间的球'], answer: 2,
          hint: 'and 把两个颜色词连在一起。只对上一种颜色还不够。',
          explain: 'white 表示白色，yellow 表示黄色。这个球有白、黄两种颜色。'
        },
        {
          id: 'g2-en-u6-04', module: '综合运用', name: '读懂小伙伴的分工',
          goal: '从两人的分工中找出指定人物的任务。',
          stem: '安安说“I can feed the cat.”。冬冬说“I can clean the floor.”。谁来照顾小动物？',
          choices: ['冬冬', '安安', '两个人都喂猫'], answer: 1,
          hint: '读每个人说的话，找一找哪句话里提到了小动物。',
          explain: '安安说 feed the cat，表示自己能喂猫。冬冬负责打扫地面。'
        },
        {
          id: 'g2-en-u6-05', module: '综合运用', name: '找出同时出现的两种感受',
          goal: '从 but 连接的两个短句中提取完整信息。',
          stem: '小宇打扫完房间说“I’m tired, but I’m happy.”。他的感受是什么？',
          choices: ['有点累，也很开心', '肚子饿，也很开心', '有点累，也很难过'], answer: 0,
          hint: '把 but 前后各读一次，两处表示感受的词都要对上。',
          explain: 'tired 是累，happy 是开心，but 表示“但是”。小宇虽然累，心里却很开心。'
        },
        {
          id: 'g2-en-u6-06', module: '综合运用', name: '找出合适的活动建议',
          goal: '根据对方说出的身体需要选择直接回应。',
          stem: '野餐时，朋友说“I’m hungry.”。你想邀请他先一起吃东西，怎么说？',
          choices: ['Let’s play!', 'Let’s eat!', 'Let’s draw!'], answer: 1,
          hint: '先确定朋友的需要，再看各句提出的活动。',
          explain: 'hungry 表示饿了。Let’s eat! 是邀请对方一起吃东西。play 是玩，draw 是画画。'
        },
        {
          id: 'g2-en-u6-07', module: '综合运用', name: '按顺序整理桌面',
          goal: '按两个动作的先后顺序选出正确的整理步骤。',
          stem: '“Put away the toys. Then clean the table.” 按提示，应该先做什么，再做什么？',
          choices: ['先擦桌子，再收玩具', '先收玩具，再打扫地面', '先收玩具，再擦桌子'], answer: 2,
          hint: 'Then 表示“然后”。在这里停一下，把前后两件事分别想清楚。',
          explain: '先把玩具收起来。Then 后面的 clean the table 表示接着擦桌子。'
        }
      ]
    }
  ]
}

// 期中练习按 Unit 1～3 编写。第一大题复用单词图音，第二、三大题使用本卷的句子录音。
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
  return { audio: `/static/english/midterm2/${id}.mp3`, transcript }
}

export const midtermSections = [
  {
    title: '一、听单词，选出对应的图片',
    items: [
      listenForPicture(1, ['bag', 'apple', 'orange'], 'apple'),
      listenForPicture(2, ['cat', 'rabbit', 'dog'], 'cat'),
      listenForPicture(3, ['dog', 'elephant', 'fish'], 'fish')
    ]
  },
  {
    title: '二、听句子，选出正确的答案',
    items: [
      choice('1. 看到了几支铅笔？', ['7 支', '5 支', '6 支'], 'C', recording('01', 'I see six pencils.')),
      choice('2. 书包是什么颜色的？', ['蓝色', '棕色', '绿色'], 'B', recording('02', 'My bag is brown.')),
      choice('3. 说话的小朋友会做什么？', ['喂狗', '喂鱼', '画狗'], 'A', recording('03', 'I can feed the dog.'))
    ]
  },
  {
    title: '三、听一听，选出对方想表达的意思',
    items: [
      choice('1. 对方在问你能不能做什么？', ['擦桌子', '打扫地面', '喂小狗'], 'A', recording('04', 'Can you clean the table?')),
      choice('2. 同意对方的提议，该一起做什么？', ['画一朵红花', '画一只蓝鸟', '画一朵蓝花'], 'C', recording('05', 'Let’s draw a blue flower!')),
      choice('3. 对方要把什么送给你？', ['一本书', '一幅画', '一支铅笔'], 'B', recording('06', 'This picture is for you!'))
    ]
  },
  {
    title: '四、看图补单词，选出开头的字母',
    items: [
      choice('1. _ag', ['a', 'c', 'b'], 'C', { image: picture('bag') }),
      choice('2. _og', ['d', 'e', 'f'], 'A', { image: picture('dog') }),
      choice('3. _lephant', ['f', 'e', 'd'], 'B', { image: picture('elephant') })
    ]
  },
  {
    title: '五、读一读，判断说法是否正确',
    items: [
      { stem: '1. ★★★ ★★ 可以说成 four stars。（　）', answer: '×（共五颗星，应该说 five stars）' },
      { stem: '2. pen 这个单词里有 three letters。（　）', answer: '√（p、e、n 是三个字母）' },
      { stem: '3. I see a cat. 这句话里有 three words。（　）', answer: '×（I、see、a、cat 是四个单词）' }
    ]
  },
  {
    title: '六、根据情景选出你要说的话',
    items: [
      choice('1. 想告诉同桌你在画中发现了数字 8。', ['I see eight birds.', 'I see number 8.', 'I see the letter B.'], 'B'),
      choice('2. 你提议一起画一棵绿色的树。', ['Let’s draw a green tree.', 'Let’s draw a green bird.', 'Let’s draw a brown tree.'], 'A'),
      choice('3. 想问新朋友在家能不能帮忙。', ['I can help at home.', 'I can help you.', 'Can you help at home?'], 'C')
    ]
  },
  {
    title: '七、读任务卡，选出对应的动作',
    items: [
      choice('1. Feed the fish.', ['喂鱼', '喂猫', '画鱼'], 'A'),
      choice('2. Clean the floor.', ['擦桌子', '打扫地面', '给植物浇水'], 'B'),
      choice('3. Draw a yellow rabbit.', ['画一只棕兔子', '画一只黄色的猫', '画一只黄兔子'], 'C')
    ]
  },
  {
    title: '八、选词补全句子',
    items: [
      choice('1. 我看到了十个苹果。I see ____ apples.', ['two', 'ten', 'nine'], 'B'),
      choice('2. 你的钢笔是红色的。____ pen is red.', ['My', 'His', 'Your'], 'C'),
      choice('3. 我能帮爸爸。I can ____ Dad.', ['help', 'count', 'draw'], 'A')
    ]
  },
  {
    title: '九、读对话，选出正确的答案',
    dialogue: [
      'Amy: Look at my picture!',
      'Ben: I see two cats.',
      'Amy: Yes! A white cat and a brown cat.',
      'Ben: Let’s draw a blue fish.',
      'Amy: OK!'
    ],
    items: [
      choice('1. 是谁请对方看自己的画？', ['Ben', 'Sam', 'Amy'], 'C'),
      choice('2. 两只猫分别是什么颜色？', ['白色和蓝色', '白色和棕色', '蓝色和棕色'], 'B'),
      choice('3. 他们接下来打算画什么？', ['一条蓝鱼', '一只蓝猫', '一条白鱼'], 'A')
    ]
  },
  {
    title: '十、开口说英语',
    items: [
      {
        stem: '1. 看看这排字母 G H I J。用英语说一说，你看到了几个字母？',
        answer: 'I see four letters.',
        rubric: '用英语说出四个字母的数量。能说出 Four letters. 也可以。'
      },
      {
        stem: '2. 邀请同伴画一朵花，颜色由你来选。',
        answer: 'Let’s draw a red flower.',
        rubric: '能用英语发出画画邀请，说清要画花和自己选的颜色即可。'
      },
      {
        stem: '3. 告诉家人你在家会做的一件事。',
        answer: 'I can clean the table.',
        rubric: '能用 I can 说清一项家务即可。喂宠物、擦桌子或打扫地面都可以。'
      }
    ]
  }
]
