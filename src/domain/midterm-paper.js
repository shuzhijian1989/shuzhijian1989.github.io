/** 各年级上册固定期中试卷，每科十道大题。随机组卷由 midterm-quiz.js 单独管理。 */
import { englishSections } from './midterm-english.js'
import { midtermSections as chinese2 } from './curriculum/grade2/chinese.js'
import { midtermSections as math2 } from './curriculum/grade2/math.js'
import { midtermSections as english2 } from './curriculum/grade2/english.js'

export function paperForGrade(grade) {
  if (grade !== 2) return midtermPaper
  const sections = { cn: chinese2, ma: math2, en: english2 }
  return {
    title: '二年级上册期中试卷',
    pages: midtermPaper.pages.map(page => ({ ...page, sections: sections[page.id] }))
  }
}

export const midtermPaper = {
  title: '一年级上册期中试卷',
  pages: [
    {
      id: 'cn',
      subject: '语文',
      sections: [
        {
          title: '一、读拼音，选出正确的句子',
          items: [
            {
              stem: '1. bà ba lái le',
              options: [
                { key: 'A', text: '爸爸来了' },
                { key: 'B', text: '妈妈来了' },
                { key: 'C', text: '爸爸去了' }
              ],
              answer: 'A'
            },
            {
              stem: '2. wǒ ài mā ma',
              options: [
                { key: 'A', text: '我爱爸爸' },
                { key: 'B', text: '我爱妈妈' },
                { key: 'C', text: '我去妈妈' }
              ],
              answer: 'B'
            },
            {
              stem: '3. xiǎo niǎo zài shān shàng',
              options: [
                { key: 'A', text: '小鸟在山上' },
                { key: 'B', text: '小鸟在水上' },
                { key: 'C', text: '小鸟在山下' }
              ],
              answer: 'A'
            }
          ]
        },
        {
          title: '二、分一分，圈出每组中不同类的一个',
          items: [
            { stem: '1. b　　p　　a　　m', answer: 'a（其余都是声母）' },
            { stem: '2. i　　t　　u　　ü', answer: 't（其余都是单韵母）' },
            { stem: '3. zhi　　chi　　shi　　sh', answer: 'sh（其余都是整体认读音节）' }
          ]
        },
        {
          title: '三、拼一拼，写出音节',
          items: [
            { stem: '1. m — ǎ →（　　　　）', answer: 'mǎ' },
            { stem: '2. g — u — ā →（　　　　）', answer: 'guā' },
            { stem: '3. q — ǜ →（　　　　）', answer: 'qù' }
          ]
        },
        {
          title: '四、读词语，圈出正确的读音',
          items: [
            { stem: '1. 大山　　dà sān　　dà shān', answer: 'dà shān' },
            { stem: '2. 小鱼　　xiǎo yú　　xiǎo yǔ', answer: 'xiǎo yú' },
            { stem: '3. 白云　　bái yùn　　bái yún', answer: 'bái yún' }
          ]
        },
        {
          title: '五、数笔画，写一写',
          items: [
            { stem: '1. “三”共（　）画，最长的是第（　）画。', answer: '3，3' },
            { stem: '2. “十”共（　）画，第一笔是（　）。', answer: '2，横（一）' },
            { stem: '3. “口”共（　）画，第二笔是（　）。', answer: '3，横折' }
          ]
        },
        {
          title: '六、选字填空',
          items: [
            {
              stem: '1. 月亮在天（　　）。',
              hint: '上　　下',
              answer: '上'
            },
            {
              stem: '2. 红（　　）从东方升起。',
              hint: '日　　目',
              answer: '日'
            },
            {
              stem: '3. 爸爸比我（　　）。',
              hint: '大　　小',
              answer: '大'
            }
          ]
        },
        {
          title: '七、读一读，按课文填空',
          items: [
            { stem: '1. 一二（　）四五，金木水火（　）。', answer: '三，土' },
            { stem: '2. 天地分（　）下，（　）月照今古。', answer: '上，日' }
          ]
        },
        {
          title: '八、连词成句，别忘了标点',
          items: [
            {
              stem: '1. 看书　　我　　在',
              lines: 1,
              answer: '我在看书。'
            },
            {
              stem: '2. 水里　　小鱼　　在　　游',
              lines: 1,
              answer: '小鱼在水里游。'
            }
          ]
        },
        {
          title: '九、读短文，回答问题',
          passage: '小雨洗了两个苹果，一个大，一个小。她把大的苹果送给妈妈，自己拿了小的。妈妈笑着说：“谢谢你，小雨！”',
          items: [
            { stem: '1. 小雨洗了（　）个苹果。', answer: '两（或 2）' },
            { stem: '2. 妈妈拿到的是（　）苹果。', hint: '大　　小', answer: '大' },
            { stem: '3. 小雨听到妈妈说“谢谢”，可以怎么回答？', lines: 1, answer: '妈妈，不用谢！', rubric: '能礼貌地回应妈妈的感谢即可。' }
          ]
        },
        {
          title: '十、看图写一句话',
          items: [
            {
              stem: '1. 图上有谁？她在做什么？写一句完整的话，不会写的字可以用拼音。',
              image: '/static/english/draw-a-picture.webp',
              lines: 3,
              answer: '小女孩正在画一道彩虹。',
              rubric: '写清人物和动作，句子通顺，句末有合适的标点。其他符合图意的说法也可以。'
            }
          ]
        }
      ]
    },
    {
      id: 'ma',
      subject: '数学',
      sections: [
        {
          title: '一、直接写出得数',
          items: [
            { stem: '1. 3 + 2 =（　　）', answer: '5' },
            { stem: '2. 8 - 3 =（　　）', answer: '5' },
            { stem: '3. 6 + 4 =（　　）', answer: '10' },
            { stem: '4. 9 - 5 =（　　）', answer: '4' },
            { stem: '5. 7 + 1 =（　　）', answer: '8' },
            { stem: '6. 10 - 4 =（　　）', answer: '6' }
          ]
        },
        {
          title: '二、数的分与合',
          items: [
            { stem: '1. 5 可以分成 2 和（　　）。', answer: '3' },
            { stem: '2. 3 和 4 合起来是（　　）。', answer: '7' },
            { stem: '3. 两个不同的数都比 3 大，合起来是 10。小的数是（　　），大的数是（　　）。', answer: '4，6' }
          ]
        },
        {
          title: '三、比一比，在 ○ 里填 >、< 或 =',
          items: [
            { stem: '1. 8 ○ 10 - 1', answer: '<' },
            { stem: '2. 6 + 2 ○ 8', answer: '=' },
            { stem: '3. 9 - 3 ○ 4 + 3', answer: '<' },
            { stem: '4. 10 - 2 ○ 5 + 2', answer: '>' }
          ]
        },
        {
          title: '四、按顺序填数，再排一排',
          items: [
            { stem: '1. 一个一个往后数。0、1、（　　）、3、（　　）、5。', answer: '2，4' },
            { stem: '2. 一个一个倒着数。10、9、（　　）、7、（　　）、5。', answer: '8，6' },
            { stem: '3. 把 4、10、7、0 从大到小排一排。', lines: 1, answer: '10 > 7 > 4 > 0' }
          ]
        },
        {
          title: '五、数一数，填一填',
          items: [
            { stem: '1. ★ ★ ★　★ ★ ★　共有（　　）颗星。', answer: '6' },
            { stem: '2. ● ▲ ● ● ▲ ● ▲　有（　　）个圆形，（　　）个三角形。', answer: '4，3' }
          ]
        },
        {
          title: '六、看位置，说第几',
          items: [
            { stem: '1. 从左到右排着猫、狗、兔、羊。兔从左数排第（　　），从右数排第（　　）。', answer: '3，2' },
            { stem: '2. 小雨排在小华前面，小华排在小林前面。三人排成一队，最前面是（　　），最后面是（　　）。', answer: '小雨，小林' }
          ]
        },
        {
          title: '七、认一认立体图形，圈出答案',
          items: [
            { stem: '1. 乒乓球的形状像什么？', hint: '圆柱　　球　　正方体', answer: '球' },
            { stem: '2. 哪种积木两头有平平的圆面，横着放能滚动？', hint: '正方体　　长方体　　圆柱', answer: '圆柱' },
            { stem: '3. 把两个一样大的正方体积木拼在一起，两个面完全贴合，拼成了什么？', hint: '长方体　　正方体　　球', answer: '长方体' }
          ]
        },
        {
          title: '八、在 ○ 里填 + 或 -',
          items: [
            { stem: '1. 7 ○ 3 = 10', answer: '+' },
            { stem: '2. 9 ○ 4 = 5', answer: '-' },
            { stem: '3. 6 ○ 2 ○ 1 = 5', answer: '先填 -，再填 +' }
          ]
        },
        {
          title: '九、看图列式',
          items: [
            { stem: '1. ●●●　○○○○○　把黑圆和白圆合起来，写出两道加法算式。', lines: 2, answer: '3 + 5 = 8，5 + 3 = 8' },
            { stem: '2. ★★★★　☆☆☆　从总数中分别去掉黑星和白星，写出两道减法算式。', lines: 2, answer: '7 - 4 = 3，7 - 3 = 4' }
          ]
        },
        {
          title: '十、解决问题',
          items: [
            { stem: '1. 树上有 6 只鸟，飞走 2 只。还剩几只？', lines: 2, answer: '6 - 2 = 4，还剩 4 只。' },
            { stem: '2. 妈妈有 10 个苹果。吃了 3 个，又给了小明 2 个。还剩几个？', lines: 2, answer: '10 - 3 - 2 = 5，还剩 5 个。' }
          ]
        }
      ]
    },
    {
      id: 'en',
      subject: '英语',
      subtitle: '听力 9 题 · 读图与对话 18 题 · 口语 3 题',
      sections: englishSections
    }
  ]
}
