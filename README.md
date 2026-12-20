# AI 学习机学生端

uni-app、Vue 3、Pinia 实现的本地学习应用。H5 使用 hash 路由，底部保留「今日学」「错题库」「我的」三个入口。当前使用内置题库和本机存档，没有账号、云同步或在线大模型。

## 启动和验证

推荐使用 Node.js 22。安装依赖后执行以下命令。

```bash
npm install
npm run dev:h5
npm test
npm run build:h5
```

开发时访问终端中带 `/dist/build/h5/` 的地址。构建产物位于版本库中的 `dist/build/h5/`。本地预览构建时，在仓库根目录启动静态服务器，再访问该子目录。部署路径由 `vite.config.js` 和 `src/manifest.json` 共同指定。

## 2026 年秋季 · 一年级上册同步题库

从「今日学 → 同步题库」或「我的 → 教材与同步题库」进入。可按学科、教材单元或知识模块浏览考查目标，练单题或整组。每个考点有一道原创单选题，提供方法提示和解析。137 道配套题与原有 240 道语数题共用作答和订正流程，合计 377 道。其中 114 道原题可从相应考点加练，不重复计数。时间与周长拓展单独管理。

| 学科与教材 | 教材结构 | 模块及考点数 | 配套题 | 关联加练 |
| --- | --- | --- | ---: | ---: |
| 语文 · 统编版 | 入学教育和 8 个单元 | 字词句运用 11、口语交际 6、学习习惯 1、识字与写字 10、阅读 10、汉语拼音 16 | 54 | 58 |
| 数学 · 人教版 | 数学游戏和 6 个单元，含复习与关联 | 综合与实践 4、位置与方向 2、数的认识 14、数的运算 14、解决问题 7、图形的认识 6 | 47 | 56 |
| 英语 · 人教 PEP 一年级起点 | 5 个单元和 A robot show 复习活动 | 情景对话 9、句意理解 6、核心词汇 11、课堂指令 4、综合运用 6 | 36 | 0 |

2026 年秋季为适用学期。按公开修订说明、配套目录和教学进度核对单元，未逐页核验各地使用的当季印次。模块和考点由项目归纳，配套题用于练习，不代表考试范围。文字选择题只反映本题作答，听说、实际书写和动手操作需另行观察。

- 语文参考[人教社一年级上册修订要点](https://www.pep.com.cn/bks/xxyw/jzjd/202505/W020250531415592673618.pdf)及[2026 年秋季教学计划](https://zy.21cnjy.com/26451020)。
- 数学参考[人教社新版教材简介](https://www.pep.com.cn/xw/zt/hd/12/xjcjs/xx/202409/t20240920_1995566.html)及[2026 秋同步配套书目](https://www.yuntaigo.com/book.action?recordid=b2hsbW5iYWM5Nzg3NTY1MTYyMjUx)。
- 英语采用[人教社说明](https://www.pep.com.cn/xw/zt/hd/12/xjcjs/xx/202409/t20240920_1995564.html)中的地方课程可选预备级，参考[2026 秋教学进度表](https://jx.panqjy.cn/doc-18658599.html)。各校选用版本可能不同。

题库源数据分别在 `src/domain/curriculum/chinese.js`、`math.js`、`english.js`。各科包含版本、核验说明、来源、单元、篇目或活动主题及考点。`points[].answer` 是从 0 开始的选项下标。`src/domain/question-bank.js` 生成单元和模块索引、练习组及统一题库，判题答案转换为 A、B 或 C。`related.js` 只通过学科内原题号建立加练关联。维护时保留已发布的考点 ID 和原题号，避免错题或续答记录指向其他题目。

## 学习流程

### 看图学英语

首页点击小猫插画进入。认字母时根据物品图片和单词发音选择英文首字母，猜单词时匹配 32 个物品或动物，学短语时匹配 16 个生活动作。点图册中的图片可听英文，字母卡先读字母名再读单词。全部使用[本地插画和发音](docs/picture-english-assets.md)，不需要相机或在线识别服务。

每轮 5 张图，第一次选对可获得一颗星。选错可继续尝试，结束后可单独复习本轮失分的图片。三种玩法各自续答。看图英语属于兴趣拓展，进度保存在 `study-rounds-v1` 的 `pictures` 中。每轮每张图首次选择计入近七天统计，整轮完成后写入学习记录。图卡在本玩法内复习，不影响每日小练题量、同步教材进度或考试错题。

### 机器人小屋

从「今日学」点小机器人，或从「我的」进入「机器人小屋」。初次见面送 2 颗星。选中零件后，按喂养按钮一次完成兑换和喂养。小齿轮、能量电池、星光芯片分别用 2、4、7 颗星兑换，增加 2、5、10 点能量。休息不会掉级。

- 星星闯关每轮 10 关，按语文、数学、英语依次从同步题库选题。每关答对得 1 颗星，第 5 关另加 2 颗，第 10 关另加 3 颗，共 15 颗。答错后可以看提示、重新选，近七天统计只记首答，答对后更新错题订正状态。进度随答随存，下一轮接着学。
- 每天首次做完一组 10 题每日小练可得 5 颗星，按本地交卷日期结算。看图英语每张图首次选对获得的星星也能用来喂小芽。
- 成长图鉴可预览全部形态。在 0、5、12、22、36、56、76 点能量时，小芽分别是奶嘴宝宝、学步小芽、星章队员、飞行队长、机甲少年、钢铁卫士和天翼巨神。之后每增加 20 点能量继续升级。形象和素材见[机器人插画说明](docs/robot-assets.md)。
- 进度、星星和能量存入 `study-rounds-v1` 的 `robot` 字段。清空本地学习记录会重置机器人。主要代码在 `src/domain/robot.js`、`src/domain/study.js` 和 `src/pages/robot/`。

### 其他学习入口

参考[科大讯飞 AI 学习机产品介绍](https://edu.iflytek.com/solution/family/learning-pad)中的诊断、学习规划、互动微课与启发式辅导流程，以及[讯飞错题本说明](https://zskzs.iflytek.com/myfiles/c3742620-d654-49cf-9e3d-4c19c361f4c4/gzhqd.html)中的错题归类、解析和订正。不同机型与学段支持范围有差异，以下规则由本项目在本地实现。

| 入口 | 行为 | 主要代码 |
| --- | --- | --- |
| 每日小练 | 三科交替出 10 题，语文 4 题，数学和英语各 3 题，每题 5 分，满分 50 分。同科考点不重复，优先匹配易错点。上一题失分后可立即返回重做，末题也可从报告中重做。订正单独记入学习记录，保留小练首答成绩。 | `src/domain/study.js`、`src/pages/today/quiz.vue` |
| 期中试卷 | 语文、数学、英语各 10 大题，分别含 26、30、30 道小题。通过分科目录跳题，右上角可查看或隐藏参考答案。英语卷围绕同步题库前 3 个单元，含 9 道可重复播放的听力题、18 道看图与读句等练习和 3 道口语题。听力原文和口语评价要点随答案显示。 | `src/domain/midterm-paper.js`、`midterm-english.js`、`src/pages/mine/paper.vue` |
| 期中练习 | 从 240 题中分科各抽 20 题，每科含 4 道进阶题。共 200 分，逐题批改并生成分科报告。 | `src/domain/midterm-quiz.js`、`midterm-extra.js` |
| 数学精准学 | 时间与周长拓展，覆盖 4 章、6 个知识点。首次诊断从 6 题开始，最多 10 题。按先修关系和掌握度安排薄弱点学习路径。 | `src/domain/content.js`、`diagnostic.js`、`path.js`、`mastery.js` |
| 互动课 | 换数试算、必答反馈、要点回顾、每组 3 题。全对按已掌握处理，低于 60% 时优先补基础，同一知识点只下调一次。优先使用新题，题库用完后允许跨组复用。 | `src/pages/lesson/`、`src/domain/session.js` |
| 问老师 | 练习带题进入、选择例题或输入收录的数学拓展题。先引导列式，可请求提示或分步解析。变式做对或查看最终答案时记一次作答。 | `src/domain/tutor.js`、`src/pages/tutor/` |
| 错题库 | 按科目和订正状态筛选。三科练习失分即收录，原题重做满分后保留历史错答与笔迹。有其他同知识点题时可另练 1 至 3 题。数学拓展可带题答疑，同题答对或同一知识点一组 3 题全对后标记订正。 | `src/domain/quiz-wrongs.js`、`src/pages/mine/wrongs.vue` |
| 学情报告 | 近七个本地自然日的答题次数、正确率、练习天数，另列累计订正率、薄弱点及完成记录。重练计入答题次数，满分计为答对。互动试算和微课必答不计入。时间与周长掌握度单独计算，未测保留未测。 | `src/store/summary.js`、`src/pages/mine/parent.vue` |

### 作答与存档

- 旧 6 题版未完成的小练补为 10 题。旧 20 题版已答不足 10 题时保留前 10 题的顺序和已有答案。已答 10 至 19 题时将原始记录保留到 `previousDaily`，原有作答统计不变，新开一组 10 题。已完成的旧卷保留原始成绩。

- 部分数学填空支持本地手写识别，字符为 `0–9` 和 `+ - = < >`。请在同一行书写，字符间留空隙。识别不确定时需核对文字后再提交。识别使用笔迹模板，存在误识别可能。汉字、答语、写话用输入框作答，可用系统手写输入法。写话与应用题按题库规则给分，不能覆盖所有等价表述。
- `learning-state-v1` 保存数学拓展会话，`midterm-quiz-wrongs-v1` 按学科和题号记录三科错题。旧记录没有时间戳时保留在历史中，不纳入近七天统计。
- `study-rounds-v1` 保存每日小练和期中卷最近一轮、同步题库各组的未完成进度、各考点配套题的最近一次结果、最近 2000 次作答和 100 条完成记录。退出后从第一道未提交的题继续。未提交草稿、单题订正和举一反三的中间进度不恢复。
- 「我的」中清空学习记录需确认，清空范围包括以上三个存档。切换设备或浏览器不会同步。

### 自检

`npm test` 依次运行 `check:domain`、`check:midterm`、`check:handwriting`、`check:study`、`check:tutor`、`check:curriculum`、`check:pictures`、`check:robot`，包含诊断路径、40 题完整流程、手写板、断点续答、错题订正、近七天统计、题干匹配、提示防泄题、三科单元与模块覆盖、选项判分、加练关联、英语图卡、关卡奖励、喂养升级与存档兼容性校验。

### 小芽的原始形象

`src/static/images/study-buddy.webp` 使用内置 image_gen 生成并转为 WebP。生成提示词如下。

> Use case: stylized-concept. A single delightful high-end 3D illustration for a Chinese elementary school learning app. Fully transparent background. An original little white study robot with glossy dark teal visor, two luminous mint smiling eyes and a tiny friendly mouth, yellow ear pads and a tiny green two-leaf sprout antenna. The robot floats joyfully, waving one arm while holding an oversized golden pencil with the other arm, above a slightly tilted open white and turquoise textbook with a yellow bookmark. A few small floating yellow 4-point stars, one pale yellow plus symbol, and a small white paper plane around it. Rounded polished toy vinyl materials, mint and teal accents, clean crisp silhouettes, soft bright studio lighting, subtle ambient occlusion, cheerful and inviting. Compact composition a little wider than tall, robot large and legible even at small size. Entire objects visible, minimal margin. No letters, no writing, no text, no logo, no panels, no ground, no frame, no background.
