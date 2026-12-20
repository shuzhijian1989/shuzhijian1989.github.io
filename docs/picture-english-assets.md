# 看图学英语素材说明

## 插画

使用内置 image_gen 工具生成三张 4 × 4 图集，按格提取为独立 WebP，保存到 `src/static/english/`。字母和单词共用物品图片。英文标签、中文释义和发音路径见 `src/domain/picture-english.js`。图中人物和场景均为原创，供一年级看图练习使用。

## 发音

使用本机 System.Speech 的 Microsoft Zira Desktop 美式英语合成语音，语速设为 -2，经 FFmpeg 转为单声道 MP3。音频位于 `src/static/english/audio/`，包含 26 个字母名和 48 个单词或短语的独立发音。

英语期中卷第一大题复用 pencil、book、bag 的发音和学习用品插画。第二、三大题的 6 段录音另存为 `src/static/english/midterm/01.mp3` 至 `06.mp3`，使用同一美音，语速设为 -3。原文见 `src/domain/midterm-english.js`。

## 图集生成提示词

### 字母 A 至 P 的配图

```text
Use case: illustration-story. Create ONE perfectly square sprite sheet for an original first-grade picture vocabulary app. Exactly 16 delightful detailed soft 3D toy illustrations in an invisible, evenly spaced, absolutely regular 4 column by 4 row grid. Each cell is a separate square. Place each subject dead center of its cell at 12.5%, 37.5%, 62.5% and 87.5% of total width and height. Each fits inside the middle 76% of its cell, with ample pure white padding around it, isolated on pure white #ffffff. No visible grid, lines, frames, tiles, typography, watermarks, logos, numbers or letters. No extra props or objects in empty areas. Consistent polished children's picture-book clay style, rounded silhouettes, jewel-bright but gentle colors, expressive cute eyes on living creatures only, tactile details, luminous lighting from top left and a tiny soft grounding shadow. Clear and easy to distinguish from a distance. Straight-on camera. Show all 16 complete with no cropping. Follow the sequence left to right VERY precisely.
Row one: a red apple with single green leaf; a colorful round beach ball; a cute sitting orange kitten; a floppy-eared golden puppy.
Row two: a friendly pale blue elephant with trunk; a bright orange fish with fins; a yellow giraffe with spots; a cozy tiny house with red roof and blue door.
Row three: a pink ice cream scoop in a waffle cone; a large glass jar of strawberry jam with gingham red lid and strawberry picture only; a colorful diamond kite with bowed string; a happy little lion with a big round copper mane.
Row four: a cheeky little brown monkey with long curled tail; a round woven bird nest with three pale blue eggs; a ripe orange fruit with one leaf and sliced half beside it; a black and white panda cub.
```

### 字母 Q 至 Z 及 6 件学习用品

```text
Use case: illustration-story. Create ONE perfectly square sprite sheet for an original first-grade picture vocabulary app. Exactly 16 delightful detailed soft 3D toy illustrations in an invisible, evenly spaced, absolutely regular 4 column by 4 row grid. Each cell is a separate square. Place each subject dead center of its cell at 12.5%, 37.5%, 62.5% and 87.5% of total width and height. Each fits inside the middle 76% of its cell, with ample pure white padding around it, isolated on pure white #ffffff. No visible grid, lines, frames, tiles, typography, watermarks, logos, numbers or letters. No extra props or objects in empty areas. Consistent polished children's picture-book clay style, rounded silhouettes, jewel-bright but gentle colors, expressive cute eyes on living creatures only, tactile details, luminous lighting from top left and a tiny soft grounding shadow. Clear and easy to distinguish from a distance. Straight-on camera. Show all 16 complete with no cropping. Follow the sequence left to right VERY precisely.
Row one: a smiling royal young adult queen with golden crown and purple gown; a white rabbit with pink ears; a golden cartoon sun with rays; a friendly orange tiger cub with black stripes.
Row two: an open colorful umbrella with curved handle; a sky blue camper van; a smiling blue whale with tiny spout; a rainbow toy xylophone with two mallets.
Row three: a bright red yo-yo with curled string; a black and white zebra; an open hardcover picture book with colorful blank pages; a single yellow wooden pencil with pink eraser placed diagonally.
Row four: a blue and orange school backpack; a red baseball cap; a turquoise water bottle with a yellow lid; a yellow straight ruler with short ticks and no numbers.
```

### 生活动作与短语

```text
Use case: illustration-story. Create ONE perfectly square sprite sheet for an original first-grade picture vocabulary app. Exactly 16 delightful detailed soft 3D toy illustrations in an invisible, evenly spaced, absolutely regular 4 column by 4 row grid. Each cell is a separate square. Place each subject dead center of its cell at 12.5%, 37.5%, 62.5% and 87.5% of total width and height. Each fits inside the middle 76% of its cell, with ample pure white padding around it, isolated on pure white #ffffff. No visible grid, lines, frames, tiles, typography, watermarks, logos, numbers or letters. No extra props or objects in empty areas. Consistent polished children's picture-book clay style, rounded silhouettes, jewel-bright but gentle colors, expressive cute eyes on living creatures only, tactile details, luminous lighting from top left and a tiny soft grounding shadow. Clear and easy to distinguish from a distance. Straight-on camera. Show all 16 complete with no cropping. Follow the sequence left to right VERY precisely.
Each separate vignette depicts ONE friendly fully clothed 6-8 year old schoolchild doing ONE unmistakable action with the specified object. Alternate boys and girls of diverse appearances with different hairstyles and colorful clothes, simplified chibi proportions, faces large, show action clearly and naturally with as few extra props as possible. Plain white surrounds each. 
Row one: a boy reading an open book with his eyes on the pages; a girl drinking water from a glass held at her lips; a boy kicking a black and white soccer ball with his foot; a girl taking a bite out of a red apple.
Row two: a girl using crayons to draw a rainbow picture on paper; a boy wearing a helmet riding a small bicycle; a girl washing soapy hands under a running faucet; a boy brushing his teeth with a toothbrush with visible toothpaste foam.
Row three: a boy flying a small diamond kite on a visible short string above his head; a girl playing a small piano with a visible keyboard; a boy opening a slightly ajar door by its handle; a girl clapping her empty hands together with motion marks.
Row four: a girl using both hands to put a red baseball cap onto her head; a boy smelling a large flower up close; a girl hugging a brown teddy bear; a smiling boy wearing a backpack waving goodbye with one hand raised.
```
