/**
 * 一年级上册期中题库240题，每次分科各抽20题。页面一次只显示一道。
 */

import { extraQuizQuestions, addReadingHelp } from './midterm-extra.js'

const originalQuestions = [
  { subject: '语文', no: 1, total: 20, type: '选择题', topic: '声母', score: 5, grade: 'choice', stem: '「爸」的声母是哪一个？', options: [{ key: 'A', text: 'b' }, { key: 'B', text: 'p' }, { key: 'C', text: 'd' }], answer: 'A', explain: '爸的声母是 b。b 的肚子朝右边。', praise: '你把 b 和 d 分开了。' },
  { subject: '语文', no: 2, total: 20, type: '选择题', topic: '韵母', score: 5, grade: 'choice', stem: '「妈」的韵母是哪一个？', options: [{ key: 'A', text: 'a' }, { key: 'B', text: 'o' }, { key: 'C', text: 'e' }], answer: 'A', explain: '妈是 m 加上 a，韵母是 a。', praise: '韵母 a 你读对了。' },
  { subject: '语文', no: 3, total: 20, type: '选择题', topic: '拼读', score: 5, grade: 'choice', stem: 'wǒ 是哪个字？', options: [{ key: 'A', text: '我' }, { key: 'B', text: '鸟' }, { key: 'C', text: '月' }], answer: 'A', explain: 'wǒ 拼出来就是「我」。', praise: '这个拼音你拼对了。' },
  { subject: '语文', no: 4, total: 20, type: '选择题', topic: '标调', score: 5, grade: 'choice', stem: '「妈」是第几声？', options: [{ key: 'A', text: '第一声' }, { key: 'B', text: '第二声' }, { key: 'C', text: '第三声' }], answer: 'A', explain: '妈读 mā，是第一声。', praise: '第一声你听出来了。' },
  { subject: '语文', no: 5, total: 20, type: '看拼音写词语', topic: '看拼音写词语', score: 5, grade: 'fill', stem: '看拼音，写出词语：mā ma', accepts: ['妈妈'], answer: '妈妈', explain: 'mā ma 写成「妈妈」。', praise: '妈妈两个字都写对了。' },
  { subject: '语文', no: 6, total: 20, type: '选择题', topic: '笔画', score: 5, grade: 'choice', stem: '「人」字一共有几笔？', options: [{ key: 'A', text: '1笔' }, { key: 'B', text: '2笔' }, { key: 'C', text: '3笔' }], answer: 'B', explain: '人是撇和捺，一共两笔。', praise: '你数对了，人是两笔。' },
  { subject: '语文', no: 7, total: 20, type: '选择题', topic: '笔顺', score: 5, grade: 'choice', stem: '「十」先写哪一笔？', options: [{ key: 'A', text: '横' }, { key: 'B', text: '竖' }, { key: 'C', text: '撇' }], answer: 'A', explain: '十是先横后竖。', praise: '先横后竖，你记得很清楚。' },
  { subject: '语文', no: 8, total: 20, type: '选字填空', topic: '选字填空', score: 5, grade: 'choice', stem: '天上有（　　）。', options: [{ key: 'A', text: '日' }, { key: 'B', text: '目' }, { key: 'C', text: '口' }], answer: 'A', explain: '日是太阳。目是眼睛，不能挂在天上。', praise: '日和目你分清了。' },
  { subject: '语文', no: 9, total: 20, type: '量词', topic: '量词', score: 5, grade: 'choice', stem: '一（　　）鸟。', options: [{ key: 'A', text: '只' }, { key: 'B', text: '条' }, { key: 'C', text: '张' }], answer: 'A', explain: '小鸟用「只」，一只鸟。', praise: '量词「只」你用对了。' },
  { subject: '语文', no: 10, total: 20, type: '词语搭配', topic: '词语搭配', score: 5, grade: 'choice', stem: '苹果又大又（　　）。', options: [{ key: 'A', text: '圆' }, { key: 'B', text: '飞' }, { key: 'C', text: '走' }], answer: 'A', explain: '苹果可以说又大又圆。', praise: '这两个词搭在一起很合适。' },
  { subject: '语文', no: 11, total: 20, type: '反义词', topic: '反义词', score: 5, grade: 'choice', stem: '「大」的反义词是哪一个？', options: [{ key: 'A', text: '小' }, { key: 'B', text: '多' }, { key: 'C', text: '上' }], answer: 'A', explain: '大和小是一对反义词。', praise: '大对小，你记得很牢。' },
  { subject: '语文', no: 12, total: 20, type: '连词成句', topic: '连词成句', score: 5, grade: 'fill', stem: '把词排成一句话：我　　爱　　妈妈', accepts: ['我爱妈妈', '我爱妈妈。'], answer: '我爱妈妈。', explain: '先说谁，再说爱妈妈。', praise: '这句话排得很顺。' },
  { subject: '语文', no: 13, total: 20, type: '补充句子', topic: '补充句子', score: 5, grade: 'choice', stem: '我去（　　）。', options: [{ key: 'A', text: '上学' }, { key: 'B', text: '苹果' }, { key: 'C', text: '大' }], answer: 'A', explain: '「去」后面跟要做的事，我去上学。', praise: '句子被你补完整了。' },
  { subject: '语文', no: 14, total: 20, type: '课文填空', topic: '课文填空', score: 5, grade: 'choice', stem: '金木水火（　　）。', options: [{ key: 'A', text: '土' }, { key: 'B', text: '山' }, { key: 'C', text: '鸟' }], answer: 'A', explain: '课文里是「金木水火土」。', praise: '这句课文你记住了。' },
  { subject: '语文', no: 15, total: 20, type: '判断题', topic: '声母', score: 5, grade: 'choice', stem: '「b」和「d」是同一个字母。', options: [{ key: '对', text: '对' }, { key: '错', text: '错' }], answer: '错', explain: 'b 的肚子在右边，d 的肚子在左边，不是同一个。', praise: '你看得很仔细，没有把 b 和 d 看成一个。' },
  { subject: '语文', no: 16, total: 20, type: '选字填空', topic: '选字填空', score: 5, grade: 'choice', stem: '小鸟站得高高的，在山（　　）。', options: [{ key: 'A', text: '上' }, { key: 'B', text: '下' }], answer: 'A', explain: '站得高高的，是在山上。', praise: '上和下你没有混。' },
  { subject: '语文', no: 17, total: 20, type: '拼读', topic: '拼读', score: 5, grade: 'choice', stem: '读一读，选出句子：wǒ ài mā ma', options: [{ key: 'A', text: '我爱爸爸' }, { key: 'B', text: '我爱妈妈' }, { key: 'C', text: '我去妈妈' }], answer: 'B', explain: '整句是「我爱妈妈」，不是爸爸，也不是去。', praise: '一整句拼音你都读对了。' },
  { subject: '语文', no: 18, total: 20, type: '连词成句', topic: '连词成句', score: 5, grade: 'fill', stem: '把词排成一句话：小鸟　　在　　山上', accepts: ['小鸟在山上', '小鸟在山上。'], answer: '小鸟在山上。', explain: '先说小鸟，再说它在山上。', praise: '你把「谁在哪里」排清楚了。' },
  { subject: '语文', no: 19, total: 20, type: '标调', topic: '标调', score: 5, grade: 'choice', stem: '「马」的拼音是哪一个？', options: [{ key: 'A', text: 'mā' }, { key: 'B', text: 'mǎ' }, { key: 'C', text: 'mà' }], answer: 'B', explain: '马是第三声，写成 mǎ。', praise: '第三声你标对了。' },
  { subject: '语文', no: 20, total: 20, type: '看图写话', topic: '看图写话', score: 5, grade: 'write', picture: '图意：一个小女孩，把一个苹果给妈妈。', stem: '请写一句完整的话。', keys: ['苹果', '妈妈'], gives: ['给', '送'], answer: '小女孩把苹果给妈妈。', explain: '要写清谁把苹果给了妈妈。', praise: '你把图里的事写成一句话了。' },
  { subject: '数学', no: 1, total: 20, type: '比大小', topic: '比大小', score: 5, grade: 'choice', stem: '18 和 15 比，18 怎么样？', options: [{ key: 'A', text: '更大' }, { key: 'B', text: '更小' }], answer: 'A', explain: '18 在 15 后面，所以 18 更大。', praise: '你看出 18 比 15 大。' },
  { subject: '数学', no: 2, total: 20, type: '比大小', topic: '比大小', score: 5, grade: 'fill', stem: '在 ○ 里填 >、< 或 =。9 ○ 12', accepts: ['<', '＜'], answer: '<', explain: '9 比 12 小，所以填 <。', praise: '小于号你用对了。' },
  { subject: '数学', no: 3, total: 20, type: '数序', topic: '数序', score: 5, grade: 'fill', stem: '12 后面的一个数是多少？', accepts: ['13'], answer: '13', explain: '12 再数一个，就是 13。', praise: '数序你接着数对了。' },
  { subject: '数学', no: 4, total: 20, type: '单双数', topic: '单双数', score: 5, grade: 'choice', stem: '8 是单数还是双数？', options: [{ key: 'A', text: '单数' }, { key: 'B', text: '双数' }], answer: 'B', explain: '8 可以两个两个地分完，是双数。', praise: '双数你分出来了。' },
  { subject: '数学', no: 5, total: 20, type: '加法', topic: '加法', score: 5, grade: 'fill', stem: '7 + 6 =（　　）', accepts: ['13'], answer: '13', explain: '7 加 6 等于 13。', praise: '这道加法你算对了。' },
  { subject: '数学', no: 6, total: 20, type: '减法', topic: '减法', score: 5, grade: 'fill', stem: '15 - 8 =（　　）', accepts: ['7'], answer: '7', explain: '15 减 8 等于 7。', praise: '这道减法你算对了。' },
  { subject: '数学', no: 7, total: 20, type: '加法', topic: '加法', score: 5, grade: 'fill', stem: '9 + 8 =（　　）', accepts: ['17'], answer: '17', explain: '9 加 8 等于 17。', praise: '进位加法你也算对了。' },
  { subject: '数学', no: 8, total: 20, type: '减法', topic: '减法', score: 5, grade: 'fill', stem: '20 - 5 =（　　）', accepts: ['15'], answer: '15', explain: '20 减 5 等于 15。', praise: '从 20 里去掉 5，你算对了。' },
  { subject: '数学', no: 9, total: 20, type: '连加', topic: '连加', score: 5, grade: 'fill', stem: '4 + 3 + 2 =（　　）', accepts: ['9'], answer: '9', explain: '从左往右，4+3=7，7+2=9。', praise: '你这道连加按顺序算，很清楚。' },
  { subject: '数学', no: 10, total: 20, type: '连减', topic: '连减', score: 5, grade: 'fill', stem: '12 - 2 - 3 =（　　）', accepts: ['7'], answer: '7', explain: '12-2=10，10-3=7。', praise: '连减你一步一步减对了。' },
  { subject: '数学', no: 11, total: 20, type: '加减混合', topic: '加减混合', score: 5, grade: 'fill', stem: '9 + 6 - 4 =（　　）', accepts: ['11'], answer: '11', explain: '先 9+6=15，再 15-4=11。', praise: '加减混合你按顺序算，很清楚。' },
  { subject: '数学', no: 12, total: 20, type: '看图列式', topic: '看图列式', score: 5, grade: 'apply', picture: '图意：左边 5 个苹果，右边 3 个苹果。', stem: '一共有多少个？写出列式和答语。', equation: ['5+3=8', '3+5=8'], result: '8', replies: ['一共', '有'], answer: '5+3=8，一共有8个。', explain: '两边合在一起，用加法。', praise: '你把图里的苹果合起来算了。' },
  { subject: '数学', no: 13, total: 20, type: '比多比少', topic: '比多比少', score: 5, grade: 'apply', stem: '小明有 6 块糖，小红比小明多 2 块。小红有几块？写出列式和答语。', equation: ['6+2=8', '2+6=8'], result: '8', replies: ['有', '小红'], answer: '6+2=8，小红有8块。', explain: '比小明多，就要用加法。', praise: '看到「多」，你用加法，方向对了。' },
  { subject: '数学', no: 14, total: 20, type: '位置', topic: '位置', score: 5, grade: 'choice', stem: '书放在桌子上面。书在桌子的哪一面？', options: [{ key: 'A', text: '上面' }, { key: 'B', text: '下面' }, { key: 'C', text: '左边' }], answer: 'A', explain: '书在桌面上，就是上面。', praise: '上面和下面你分清了。' },
  { subject: '数学', no: 15, total: 20, type: '认识图形', topic: '图形', score: 5, grade: 'choice', stem: '皮球看起来是什么形状？', options: [{ key: 'A', text: '圆' }, { key: 'B', text: '正方形' }, { key: 'C', text: '三角形' }], answer: 'A', explain: '皮球圆圆的，是圆形。', praise: '圆形你认出来了。' },
  { subject: '数学', no: 16, total: 20, type: '认识整时', topic: '整时', score: 5, grade: 'fill', stem: '分针指着 12，时针指着 3。是几时？', accepts: ['3', '3时', '三时', '3点'], answer: '3时', explain: '分针在 12，看时针指着 3，就是 3 时。', praise: '整时你看对了。' },
  { subject: '数学', no: 17, total: 20, type: '认识半时', topic: '半时', score: 5, grade: 'fill', stem: '分针指着 6，时针在 2 和 3 的中间。是几时半？', accepts: ['2时半', '2点半', '二时半'], answer: '2时半', explain: '分针在 6 是半时。时针刚过 2，所以是 2 时半。', praise: '半时你看懂了。' },
  { subject: '数学', no: 18, total: 20, type: '比大小', topic: '比大小', score: 5, grade: 'fill', stem: '先算再比。9 - 3 ○ 4 + 3', accepts: ['<', '＜'], answer: '<', explain: '左边是 6，右边是 7，6 小于 7。', praise: '你先算出两边，再比大小，很清楚。' },
  { subject: '数学', no: 19, total: 20, type: '应用题', topic: '应用题', score: 5, grade: 'apply', stem: '妈妈有 10 个苹果。吃了 3 个，又给了小明 2 个。还剩几个？写出列式和答语。', equation: ['10-3-2=5', '10-5=5'], result: '5', replies: ['还剩', '剩'], answer: '10-3-2=5，还剩5个。', explain: '先去掉吃掉的 3 个，再去掉给出去的 2 个。', praise: '两步减法你按顺序写出来了。' },
  { subject: '数学', no: 20, total: 20, type: '应用题', topic: '排队', score: 5, grade: 'apply', stem: '小华前面有 4 人，后面有 3 人。这一队一共有几人？写出列式和答语。', equation: ['4+1+3=8', '4+3+1=8', '3+1+4=8'], result: '8', replies: ['一共', '有'], answer: '4+1+3=8，一共有8人。', explain: '别忘了加上小华自己，4+1+3=8。', praise: '你把小华自己也数进去了。' }
]

export const quizQuestions = [...originalQuestions.map(q => ({ ...q, total: 120 })), ...extraQuizQuestions]
  .map(q => ({ ...q, stem: addReadingHelp(q.stem), ...(q.picture ? { picture: addReadingHelp(q.picture) } : {}) }))

/** 分科抽样后混排，题库顺序与稳定编号不变。 */
export function createQuiz(random = Math.random, source = quizQuestions) {
  function shuffle(list) {
    const result = list.slice()
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[result[i], result[j]] = [result[j], result[i]]
    }
    return result
  }
  return shuffle(['语文', '数学'].flatMap(subject => {
    const pool = source.filter(q => q.subject === subject)
    const isAdvanced = q => q.level === 'advanced' || ['write', 'apply'].includes(q.grade)
    const advanced = shuffle(pool.filter(isAdvanced)).slice(0, 4)
    return [...advanced, ...shuffle(pool.filter(q => !isAdvanced(q))).slice(0, 20 - advanced.length)]
  }))
}

const tipOf = {
  图形分解: '用纸折一个正方形，沿折痕数一数分出了几块，再数大图形。',
  按规律填数: '每天做 3 组数列，先说每次多几、少几或哪几个数重复。',
  等量代换: '每个小盒放 2 个积木，摆 3 个盒子，数一数一共几个。',
  简单推理: '用红黄蓝三个盒子藏一块积木，听两条提示，找出它在哪里。',
  声母: '每天看着 b、p、d、q，各读 5 遍。',
  韵母: 'a、o、e、i、u、ü 按顺序每天读一遍。',
  拼读: '拿 5 个拼音，先读声母再读韵母，拼给大人听。',
  标调: '把标调口诀再背一遍：有 a 标 a，没 a 找 o、e。',
  看拼音写词语: '每天看 3 个拼音，把词语写出来。',
  笔画: '把「人、十、口」各书空写 3 遍，边写边数。',
  笔顺: '写「十」和「人」时，大声说出先写哪一笔。',
  选字填空: '把「日」和「目」、「上」和「下」各说一句话。',
  量词: '一只鸟、一个苹果，每天再配 5 个量词。',
  词语搭配: '用「又大又圆」说一种水果。',
  反义词: '大对小、多对少，做成卡片天天翻一翻。',
  连词成句: '用「谁、在哪里」把 3 个词排成一句。',
  补充句子: '用「我去……」每天说 2 句完整的话。',
  课文填空: '把「金木水火土」读 3 遍，再背一遍。',
  看图写话: '看图先说谁在做什么，再写成一句话，末尾加句号。',
  比大小: '每天抽两个数，说出谁大谁小。',
  数序: '从 1 数到 20，再从 20 倒着数回 1。',
  单双数: '把 20 以内的数两个两个圈，圈得完就是双数。',
  加法: '每天做 5 道 20 以内的加法。',
  减法: '每天做 5 道 20 以内的减法。',
  连加: '连加从左往右，先把前两个加完。',
  连减: '连减也从左往右，减完一个再减下一个。',
  加减混合: '先看第一个符号，算完再看下一个符号。',
  看图列式: '看图先数清楚，再决定用加还是用减。',
  比多比少: '先圈出谁多谁少，画两排圆点，比一比相差几个。',
  位置: '把书放在桌上、桌下，说出「上面」和「下面」。',
  图形: '在家里找圆、正方形、三角形，各找 1 个。',
  整时: '分针指着 12，就读时针指着几。',
  半时: '分针指着 6 就是半时，再看时针刚走过几。',
  应用题: '先写列式，再写「答：还剩几个」。',
  排队: '数一队人时，记得加上自己。'
}

// 小练和订正只提示方法，避免使用报告里含有具体示例的复习建议。
const hints = {
  声母: '慢慢读一遍，注意音节开头的发音和字母的方向。',
  韵母: '把音节开头的声母遮起来，再读一读剩下的部分。',
  拼读: '先把每个音节拼出来，再连起来读。',
  标调: '用手比画一下，声音是平的、上扬的、先降后升的，还是下降的？',
  看拼音写词语: '把音节连起来读，想一想这个词平时怎么用。',
  笔画: '伸出手指写一遍，每次抬手就数一笔。',
  笔顺: '试着在空中写一遍这个字，留意起笔的位置。',
  选字填空: '把每个字放回句子里，读一读意思通不通。',
  量词: '试着用不同的词数一数，哪一种说法最熟悉？',
  词语搭配: '想一想物品的样子，再选合适的词来形容。',
  反义词: '找一个和它意思正好相反的词。',
  连词成句: '先找谁，再想在哪里、做什么，最后读一遍。',
  补充句子: '想想前半句说了什么，再把选项连起来读。',
  课文填空: '从这句的开头慢慢背，听听空格前后的读音。',
  看图写话: '说清谁、做了什么、给了谁，最后别忘了标点。',
  比大小: '先算出两边的数。大口对着大数，尖角对着小数。',
  数序: '看清题目问的是前面还是后面，再在数线上走一步。',
  单双数: '两个两个地圈，看看最后有没有单独的一个。',
  加法: '先看看能不能凑成十，再把剩下的加上。',
  减法: '从第一个数开始，往回数一数。',
  连加: '先把前两个数加起来，再接着加。',
  连减: '从左往右，减完一次，记住剩下的数再减。',
  加减混合: '从左往右算，每算一步都看清下一个符号。',
  看图列式: '先看两边各有多少，再想想是合起来还是拿走。',
  比多比少: '画两排点，先对齐一样多的部分，再画多出来的部分。',
  位置: '用手指按题目给的顺序点一点，再看问的是哪个方向。',
  图形: '观察物体的轮廓，有没有尖角？',
  整时: '看一看短针指着哪个数字。',
  半时: '看短针刚走过哪个数，再想想长针走了多少圈。',
  应用题: '先圈出原来的数量，再找出每次变化，算完记得写答语。',
  排队: '画一个点代表自己，再画前面和后面的人。自己只数一次。',
  图形分解: '试着画出来，注意题目是只数小块，还是连大图形也数。',
  按规律填数: '先比一比相邻的数差多少，也可以找找重复出现的一组数。',
  等量代换: '画出每个盒子，把每盒的数量加起来。',
  简单推理: '把每个条件用一次，划掉不符合的选项。'
}

export function quizHint(topic) {
  return hints[topic]
}

/** 去掉空格和标点，便于和标准答案比对。 */
function normalize(value) {
  return String(value)
    .trim()
    .replace(/\s/g, '')
    .replace(/[。！!，,、.]/g, '')
    .replace(/＝/g, '=')
    .replace(/－/g, '-')
    .replace(/＞/g, '>')
    .replace(/＜/g, '<')
}

/** 选择题、判断题是否选对。 */
function choiceHit(question, text) {
  const found = question.options.find((option) => option.key === text || option.text === text)
  if (found) {
    return found.key === question.answer
  }
  return text.toUpperCase() === question.answer
}

/** 填空、连词成句是否和任一合格答案相同。 */
function fillHit(question, text) {
  const given = normalize(text)
  const accepted = [question.answer].concat(question.accepts || [])
  return accepted.some((item) => normalize(item) === given)
}

/** 看图写话按要素、语句、句末给分。满分 5 分。 */
function gradeWrite(question, text) {
  const notes = []
  let score = 0
  const hasKeys = question.keys.every((key) => text.includes(key))
  const hasGive = question.gives.some((word) => text.includes(word))
  if (hasKeys && hasGive) {
    score += 3
  } else if (question.keys.some((key) => text.includes(key)) || hasGive) {
    score += 1
    notes.push('要把苹果和「给妈妈」写进去')
  } else {
    notes.push('要把苹果和「给妈妈」写进去')
  }
  if (normalize(text).length >= 7) {
    score += 1
  } else {
    notes.push('句子再写完整一点')
  }
  if (/[。！!]$/.test(text)) {
    score += 1
  } else {
    notes.push('写完加上句号')
  }
  return { score, note: notes.join('。') }
}

/** 应用题按列式、得数、答语给分。满分 5 分。 */
function gradeApply(question, text) {
  const notes = []
  let score = 0
  const given = normalize(text).replace(/：/g, ':')
  const equations = given.match(/\d+(?:[+-]\d+)+=\d+/g) || []
  const canonical = equation => {
    const [left, right] = equation.split('=')
    return /^\d+(?:\+\d+)+$/.test(left) ? `${left.split('+').sort((a, b) => Number(a) - Number(b)).join('+')}=${right}` : equation
  }
  const equationOk = equations.some(equation => question.equation.some(item => canonical(normalize(item)) === canonical(equation)))
  if (equationOk) {
    score += 3
  } else {
    notes.push('列式要写出来')
  }
  const results = equations.map(equation => equation.split('=')[1])
    .concat((given.replace(/\d+(?:[+-]\d+)+=\d+/g, '').match(/\d+/g) || []))
  if (results.includes(question.result)) {
    score += 1
  } else {
    notes.push('得数再算一次')
  }
  if (question.replies.some((word) => text.includes(word))) {
    score += 1
  } else {
    notes.push('补上一句答语')
  }
  return { score, note: notes.join('。') }
}

/** 判一道题。空答案抛出错误，不记分。 */
export function gradeQuizAnswer(question, raw) {
  const text = String(raw == null ? '' : raw).trim()
  if (!text) {
    throw new Error('先写一个答案')
  }
  let score = 0
  let note = ''
  if (question.grade === 'choice') {
    score = choiceHit(question, text) ? question.score : 0
  } else if (question.grade === 'fill') {
    score = fillHit(question, text) ? question.score : 0
  } else if (question.grade === 'write') {
    const graded = gradeWrite(question, text)
    score = graded.score
    note = graded.note
  } else if (question.grade === 'apply') {
    const graded = gradeApply(question, text)
    score = graded.score
    note = graded.note
  } else {
    throw new Error('这道题还不能批改')
  }
  const correct = score === question.score
  const comment = correct ? question.praise : '没关系，我们看看哪里要注意。'
  return {
    score,
    correct,
    comment,
    answer: question.options ? `${question.answer}（${question.options.find(option => option.key === question.answer).text}）` : question.answer,
    explain: question.explain,
    note
  }
}


/** 先看错得最多的知识点。次数相同时保持卷面顺序。 */
function rankTopics(wrongs) {
  const topics = new Map()
  for (const { subject, topic } of wrongs) {
    const key = subject + topic
    if (!topics.has(key)) topics.set(key, { subject, topic, count: 0 })
    topics.get(key).count++
  }
  return [...topics.values()].sort((a, b) => b.count - a.count)
}

/** 只根据本次实际作答给建议。短练习和期中卷使用相同的统计口径。 */
export function buildQuizReport(records) {
  const wrongs = records.filter(item => item.score < item.full)
  const topics = rankTopics(wrongs)
  const subjects = ['语文', '数学', '英语'].map(name => {
    const rows = records.filter(item => item.subject === name)
    return {
      name,
      score: rows.reduce((sum, r) => sum + r.score, 0),
      full: rows.reduce((sum, r) => sum + r.full, 0),
      wrongs: wrongs.filter(item => item.subject === name),
      weak: topics.filter(t => t.subject === name).slice(0, 3).map(t => t.topic)
    }
  })
  const [chinese, math] = subjects
  const focus = topics[0]
  const suggestions = topics.map(t => tipOf[t.topic]).filter(Boolean)
  const summary = focus
    ? `这次的${focus.subject}「${focus.topic}」有 ${focus.count} 道题没拿满分。先挑一道，遮住答案再做一遍吧。`
    : '这一组全答对了！挑一道你觉得最有意思的题，说说你是怎么想的。'
  return {
    subjects: subjects.filter(row => row.full), wrongCount: wrongs.length,
    totalScore: subjects.reduce((sum, row) => sum + row.score, 0),
    chineseScore: chinese.score, mathScore: math.score,
    chineseWrongs: chinese.wrongs, mathWrongs: math.wrongs,
    chineseWeak: chinese.weak, mathWeak: math.weak,
    summary,
    suggestions: [...new Set([...suggestions, '试着把一道题讲给家人听。', '换一组题，看看还能不能独立做出来。'])].slice(0, 3)
  }
}
