# 小芽的成长形象

素材保存在 [src/static/robot](../src/static/robot/)。四个零件与奖励图标及草地场景为项目内绘制的 SVG。角色用内置 imagegen 生成透明背景图集，经 FFmpeg 分格导出成透明 WebP。脚底在图像高度约 95% 处，切换形态时保持落脚位置一致。能量、大小和等级见 [robot.js](../src/domain/robot.js)。

| 用途 | 文件 |
| --- | --- |
| 奶嘴宝宝 | `buddy-baby.webp` |
| 学步小芽、捧齿轮 | `buddy-1.webp`、`buddy-2.webp` |
| 星章队员、飞行队长 | `buddy-3.webp`、`buddy-4.webp` |
| 机甲少年、钢铁卫士、天翼巨神 | `buddy-guard.webp`、`buddy-hero.webp`、`buddy-titan.webp` |

## 学步、进食、星章与飞行形象

以 `src/static/images/study-buddy.webp` 为形象参考。

```text
Use case: identity-preserve. Create ONE square transparent game sprite atlas of the attached little sprout robot. Make exactly FOUR isolated, full-body poses of this same mascot, one centered within each equal quadrant of an invisible 2×2 grid, in the order below. Keep a wide completely transparent gutter along both centerlines and margins around the outside. All four poses must be separate, self-contained and easy to cut apart at the exact midlines. Feet, hands, sprout, crown and wings completely inside each cell.

Reference image: keep the exact toy design of the robot only. Same large glossy rounded ivory head, deep dark teal glass face with glowing mint happy arched eyes and a little smiling open mouth, two lime-green sprout leaves, yellow round ear cups, mint joints, small white toy body, glowy teal chest light and rounded white boots. Premium 3D toy render with soft studio lighting, smooth molded surfaces, cute expressive gestures. Face the viewer. Match the camera angle, size, lighting and head-to-body proportions across the four cells.

TOP LEFT: friendly front-view robot standing on both feet, waving one open hand hello, other arm relaxed.
TOP RIGHT: happy eating robot, holding ONE golden toothed cogwheel with a clear central hole in both hands at its mouth, ready to munch, smiling face visible.
BOTTOM LEFT: grown robot proudly standing with a mint-green scarf around its neck and a small golden star medal on the chest. One hand on its hip.
BOTTOM RIGHT: maximal upgrade, celebrating, arms flung up and outward, a small golden crown tilted to one side beside its visible sprout, a pair of short light-blue and white flying wings spread behind it and visible beyond the arms.

Genuine transparent alpha background. No ground shadow, decorative marks, effects, sparkles, letters, words, labels, numbers, outlines, boxes or dividing lines. No pencil, no book, no paper plane or other supporting objects.
```

## 宝宝、少年和两种成年机甲

以 `buddy-1.webp` 为参考生成初稿。

```text
Create one square game sprite sheet with exactly FOUR different growth stages, one per quadrant of an invisible 2×2 grid. The reference is the same robot at childhood. Use it as identity reference for the head markings, round yellow ear cups, small green sprout with two lime green leaves, cute glowing mint smiling eyes on glossy dark teal glass face. Drastically CHANGE the body proportions as the robot ages, keeping this recognizable face. The two bottom characters MUST be TALL imposing adult mecha with small heads and long legs. Each character is rendered to fill its own quadrant, isolated on genuine transparent alpha, facing forward, premium studio 3D toy-like render, soft highlights and detailed polished armor. All of them are friendly and heroic.

TOP LEFT only: an adorable round-headed baby robot SITTING down with tiny arms and stubby feet sticking forward. A very obvious, large light BLUE PACIFIER IN ITS MOUTH with a big round hanging ring, in the center of the lower face, and a tiny white baby bib. Keep the green sprout.
TOP RIGHT only: adolescent standing guardian robot, sporty slim and tall, small light mint and white shoulder armor and matching shin guards, a glowing star on chest, ready stance, noticeably long legs. 4 head-heights tall.
BOTTOM LEFT only: a fully grown adult heroic giant mecha robot, SIX heads tall with a SMALL head. Striking muscular upright action figure silhouette, enormous broad shoulders, thick powerful armored arms ending in clenched fists by its sides, tall strong long legs. Gold and ivory white heavy armor with luminous teal joints. Impressive heroic stance. No wings. NO baby proportions on bottom row.
BOTTOM RIGHT only: the mightiest final form, towering adult action figure-shaped guardian mech with very SMALL head, SEVEN heads tall, shining brilliant white and gold super-heavy armor, massive shoulders, glowing turquoise chest reactor, huge muscular long legs, feet apart in heroic stance. Spectacular huge spread pair of segmented metallic celestial WINGS in gold and white extending up behind shoulders. Wings must fit in this quadrant. Retain small green sprout and friendly glowing eyes.

All four characters complete from sprout to toe, including tips of wings, no clipping. Each character fills most of its own square but leaves transparent margins within it. Keep the exact vertical and horizontal center lines and outside border transparent with room between figures for cropping. Uniform studio light. No weapons, no text or letters or numbers, no backgrounds, no shadow on ground, no props, no floating effects, no additional characters, no boxes, no dividing lines.
```

以初稿为参考精修，最终使用这版图集的四张图。

```text
Use case: identity-preserve. Refine this existing single square 2x2 robot growth sprite sheet, transparent alpha background, one character centered within each quadrant. The four body designs, poses, accessories and materials are already correct, preserve them closely. Make these precise improvements only:

1. TOP LEFT infant: clearly sucking the big blue ring pacifier. Slide the pacifier UP slightly so that it fully covers the glowing smiling mouth. The mouth is hidden behind the pacifier. Only the happy green eyes are visible above it. Keep both hands and short feet and the pretty white bib and two green leaves as-is.
2. TOP RIGHT youth: make its entire head assembly including the face and yellow ear pads a little larger relative to the body. Height from head to toe should be 4 heads. Keep the fresh mint and white armor, glowing star and stance.
3. BOTH BOTTOM adult mechs: Enlarge the small heads and ear cups of BOTH adult guardians by a factor of 1.7 relative to their current tiny heads. Preserve their massively powerful broad shoulders and torso, clenched fists, strong long legs and grounded hero stance; all adult body proportions. Their happy glowing eyes, little mint smile, dark teal face, yellow ear pads and leafy sprout must read clearly at small game size. Aim for heroic proportions of SIX or SEVEN heads tall. Left one with no wings, right one with spectacular gold and white mechanical wings.
4. Add a little more margin between figures and all four edges so all four figures are fully inside their separate square cells with generous transparent space. Scale down the winged guardian a little to ensure both wings are completely in frame. Four full bodies visible from sprout to soles. Invisible 2×2 layout grid with clear gutters.

Preserve the exact beautiful studio 3D render toy aesthetic and palette of the input. True transparent background only. No shadow on the ground, no words, letters, numbers, frames, or additional elements.
```

## 女孩版小芽

以原版两组角色图集为参考，使用内置 imagegen 绘制女孩版，再用 FFmpeg 按透明背景分格导出。与原版同名的八张图片位于 [girl](../src/static/robot/girl/)。后期三个阶段分别为机甲少女、星光卫士和天翼女神。选择形象时保留原有能量和成长进度。

### 学步、捧齿轮、星章和飞行

```text
Use case: identity-preserve. Edit this square 2 by 2 transparent game sprite sheet into the GIRL version of the same sprout robot companion for a first grader. Preserve the four distinct poses, body proportions and exact grid order. Retain her glossy dark teal digital face, bright mint eyes and fresh green two-leaf sprout, cheerful kind expression. Replace the mint costume palette with polished pearl white, cherry blossom pink and lavender armor, warm rose gold ear cups and metallic trim, a 3D pink flower hair clip and a small satin bow at the base of her sprout. Clear readable girl robot silhouette. Delightful high-end 3D collectible toy with glossy surfaces, big specular highlights, gentle softbox lighting. Premium and playful. All-ages friendly, children’s learning app. TOP LEFT standing and waving hello. TOP RIGHT smiling while holding one yellow gear to her mouth in both hands. BOTTOM LEFT her lavender scarf and gold star medal, hand on hip. BOTTOM RIGHT royal golden princess tiara and small pink-white wings, both arms open wide. Exactly four figures. Same standing height, generous transparent padding. One full character centered within each of four equal cells, clear transparent margins all around and between figures. Entire leaves, hands, boots, wings all within their own cell. Genuine transparent alpha background only. No ground, shadows, extra objects, text, numbers, watermarks or frames.
```

### 奶嘴宝宝与三段机甲形态

```text
Use case: identity-preserve. Make the GIRL version of this 2 by 2 square game sprite sheet of four robot growth stages. Preserve body proportions and exact poses of the reference grid in this precise order. Retain her glossy dark teal digital face, bright mint eyes and green two-leaf sprout. Replace mint costume palette with polished pearl white, cherry blossom pink and lavender armor, warm rose gold ear cups and metallic trim. Add a small pink flower hair clip and satin bow near sprout. Delightful high-end 3D collectible toys with softbox lighting. TOP LEFT only: seated baby with big pink ring PACIFIER covering her mouth, white bib, tiny arms, pink booties sticking forward, flower near her sprout. TOP RIGHT: taller, slim 4-heads-high teen guardian in lavender and white armor, shining star chest, long legs, small rose bow and sprout. BOTTOM LEFT: powerful regal six-heads-high armored female mecha hero, broad ornate pauldrons and solid long boots, white with rose gold and pink metal. BOTTOM RIGHT: ultimate seven-heads-tall winged heroine, impressive rose gold segmented mechanical wings in white and pink with violet iridescent crystals, gold tiara, magnificent heavy armor and long legs, hero stance. Important: keep the bottom two heroic proportions, tall and imposing, small heads very different from the baby. All robots completely covered by toy armor. No weapons. No gendered body anatomy, only accessory and color changes. Exactly four figures, one centered in each quadrant of an invisible equal 2 by 2 square grid. Sufficient space between all characters to allow cropping individually. Complete leaves, hands, boots, wings all within their own cell. Genuine transparent alpha only. No ground, shadows, extra objects, text, numbers, watermarks or frames.
```
