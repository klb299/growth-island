# 成长岛

一款公司内部员工成长 H5 原型。员工完成学习、协作和复盘任务，获得经验、等级称号和徽章。人物、学习记录与公司规则均为演示数据。

[**在线试玩成长岛**](https://klb299.github.io/growth-island/) · 无需登录，支持手机和电脑。点击「去学习」，答对第一道微课题就能体验升级和解锁徽章。

![成长岛首页](预览.png)

## 1 分钟试玩

双击 **成长岛-单文件版.html**。它已包含图片、代码和样式，可单独复制到其他电脑，用现代浏览器离线打开。

1. 在「我的任务」点击「去学习」。初始微课选第二项，提交后获得 50 EXP，升到 Lv.4，解锁「乘风破浪」。答错可根据提示重试。
2. 写一张感谢卡，再提名一位 AI 先行者。初始存档已完成本周目标回顾，此时四项任务全部达成，解锁「全力以赴」。
3. 点击「立即签到」。从已连续签到 3 天开始，点击右上角头像，选「模拟下一天」，再签到。重复 3 次即可看到第 7 天宝箱。
4. 打开「徽章图鉴」查看获取条件。点头像可查记录或重置进度，点岛上的小橘猫可查看提示。

## 规则与取舍

| 行为 | 成功条件 | 奖励 | 周期 |
| --- | --- | ---: | --- |
| 微课 | 答对当日课程题目，三节课轮换 | 50 EXP | 每日 |
| 感谢卡 | 选同事并填写具体的感谢内容 | 30 EXP | 每日 |
| AI 先行者 | 选同事和场景，填写提名理由 | 80 EXP | 每周 |
| 目标回顾 | 查看示例目标，提交一条改进计划 | 30 EXP | 每周 |
| 签到 | 当天首次签到 | 10 EXP | 每日 |
| 宝箱 | 每连续签到满 7 天自动开启 | 额外 80 EXP | 每七连签 |

每日零点、周一零点分别刷新。断签只清空连续天数，徽章永久保留。每项任务每周期结算一次。提名奖励对应提交行为，同事获评和真实审批不在演示范围内。

Lv.1 升级需要 100 EXP，此后每级多 50 EXP，超出门槛的部分带入下一级。初始总经验为 410，距离 Lv.4 的 450 差 40。这样第一节微课就能完整展示升级。Lv.4 到 Lv.5 需要 250 EXP，只做微课、感谢卡和签到，每天可得 90 EXP，约 3 天升级。具体奖励数值是设计假设，未经过真实员工留存验证。

## 源码与存档

- `index.html`、`style.css`、`app.js` 构成页面。离线进度保存在当前浏览器，本地文件被移到新位置或更换浏览器后，存档可能独立。
- `game.js` 管理任务、结算、升级与徽章。`art.js` 绘制像素图标。`assets` 放置场景和标志。
- 可选服务模式用 Node.js 24 运行 `node server.js`，浏览器打开 <http://127.0.0.1:4173/>。用 Ctrl+C 停止。服务只监听本机，首次运行会创建独立的 `growth.sqlite` 单人存档。GET /api/game 读取进度，POST /api/game 校验动作，根据规则计算奖励，用版本号防止旧进度覆盖新进度。
- 在本目录运行 `node --test game.test.js` 验证规则。修改源码后，运行 `node pack.js` 更新单文件版。无需安装第三方依赖。

演示未连接飞书、企业微信或真实绩效系统。卡片和提名不会发送给他人，请使用示例内容。服务模式下分享源码前请排除个人存档文件。

<details>
<summary>场景素材与生成提示词</summary>

场景 [assets/island.png](assets/island.png) 由内置图像生成工具生成。原始提示词如下。

```text
Use case: stylized-concept
Asset type: panoramic wide pixel art RPG game landscape, background banner without text. Create a very wide 3:1 image, 2304 x 768.
A sunny flying island in a gorgeous airy blue sky. A highly art-directed cozy 16-bit Japanese indie pixel game environment. Entire illustration is made of beautifully deliberate visible crisp square pixels with chunky stair-stepped silhouettes, tidy clusters of pixels, colorful dark outline shading, limited vibrant palette, like a meticulously handmade widescreen pixel-art wallpaper. No gradients or blur. Cheerful warm sunlight from the upper left.
Important layout: the ENTIRE LEFT HALF (x=0%-50%) is very quiet flat light pale cyan blue sky, nearly empty with only a few tiny white sky wisps and large fluffy white clouds hugging the bottom edge. It is intended as blank sky for a later title. Keep the sky light and airy. The richer blue sky with puffy white cumulus and tiny distant floating green islets is on the right half. A few white pixel birds in the distance.
On the RIGHT HALF centered at x=74% y=53%, a gorgeous lush floating island with a bright green grass top, cliffs of layered warm brown rock, tufts of hanging vines, a little turquoise waterfall cascading down out of the bottom, tall round leafy trees with lime sunlit canopies, little fence, red and yellow wildflowers, a winding dirt path. On the plateau is ONE cozy cream timber cottage with striking orange-red peaked tile roof, chimney, attic window, little red waving flag on pole. In front of this cottage on the left side of its garden stands ONE adorable chibi orange tabby kitten adventurer with pointy ears, tiny black eyes, a white muzzle, tiny paws, green neck scarf and brown backpack happily facing viewer, prominent enough to be a recognizable mascot. The cat is around 1/4 the height of the image. Whole island from 52% to 95% frame width. Keep its flag, roof, and cat within the central 72% of height for a further panoramic crop. Some of the underside of rock can run off the bottom. A tiny satellite floating rock with a tree near the right edge. Atmospheric depth. Beautiful composed whimsical pixel scenery. No letters, no words, no signage, no logos, no frames, no panels, no interface elements, absolutely no typography.
```

</details>
