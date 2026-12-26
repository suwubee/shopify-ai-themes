# Shopify AI Themes

[English](README.md) · [发布包](https://github.com/suwubee/shopify-ai-themes/releases) · [组件状态](docs/COMPONENT_STATUS.zh-CN.md) · [AI 编辑指南](docs/AI_EDITING.zh-CN.md)

两款 Shopify Online Store 2.0 主题共用一条购买路径。商家可以用日常语言要求暖一点的配色、增加货架或展示真实优惠。设置、现成组件和缺数据时的显示规则都有明确名称，供编辑器和代码代理查找。

## 选择店面

**Joy** 适合选礼物。首屏可以直接购买，下面是场景入口、柔和彩色商品图块和两件商品组成的第二组货架。选好快捷菜单后，可按真实预算和场合引导选购。未配置时展示有商品的系列。

![Joy 暖纸色页面，首屏可加购台灯，下方是六块浅色商品图](docs/images/joy.jpg)

**Market** 适合比较大量商品。居中搜索框下方是分类导航。每行图片、价格和关键参数对齐。第二组货架改用小图列表。

![Market 居中搜索、分类导航、缩略图入口和六列商品对比](docs/images/market.jpg)

**活动专题页** 把优惠券、商品、步骤、对比、顾客证言、常见问题和订阅表单串在一起。[营销组件说明](docs/MARKETING.zh-CN.md)列出每一项所需的信息。

![Joy 活动页，含优惠券、商品对比、常见问题和订阅表单](docs/images/campaign.jpg)

**一句话换主色** — “把主色调改成森林绿 #21553b，其他保持原样。” 从左到右是 Market 原版蓝色、森林绿和另一次改成莓红的效果。三张预览图用本地换色工具只改了 `palette.brand`，杯子始终保持原色。

![同一商品页，按钮和链接分别为蓝色、森林绿和莓红](docs/images/brand.jpg)

截图来自虚构的 showroom 和 marketing 店铺。演示库存、评分、插图和菜单只用于预览。两款主题各有三套预设配色。底座 core 也可独立使用。

## 商家快速开始

1. 发布后从 [Releases](https://github.com/suwubee/shopify-ai-themes/releases) 下载带版本号的主题压缩包，例如 **joy-0.1.0.zip** 或 **market-0.1.0.zip**。首次发布前可按下方开发者步骤自行构建。选择主题附件，避免误用 GitHub 自动生成的源码包。
2. 在 Shopify 后台进入 **在线商店 → 模板 → 导入模板 → 上传 ZIP 文件**。保留当前主题，在未发布副本中选择菜单、图片和适用的交易信息。
3. 试着对支持该操作的 Sidekick 说“主按钮改成森林绿，其他颜色保持”。也可以直接调整调色板的品牌色。阅读 [AI 编辑指南](docs/AI_EDITING.zh-CN.md)了解传统编辑器与 Canvas 的区别。发布前核对改动。
4. 用手机验证真实规格、售罄商品、配送、语言、购物车和结账交接。主题中展示的优惠仍需在 Shopify 配置有效折扣。

[38 句常用说法](prompts/sidekick-phrases.zh-CN.md) · [换色](prompts/recolor.zh-CN.md) · [节日活动](prompts/season.zh-CN.md) · [添加组件](prompts/add-component.zh-CN.md)

## 工作原理

```text
共用 Liquid、设置、原生表单             组件登记表与设置定义
            │                                 │
    Joy 或 Market 页面布局                 地图和编辑指南
            └───────────── 构建 ──────────────┘
                            │
                     主题目录和上传包
                            │
                     商家设置及页面顺序
```

| 商家需求 | 常规主题中需要查找 | 本项目中的入口 |
| --- | --- | --- |
| 换主色 | 颜色方案、覆盖项和按钮样式 | 生效调色板的 brand 键，十一种区域色调自动计算对比度 |
| 加优惠 | 适用分区、应用或自定义代码 | 优惠码组件填代码和条款即可，可选真实截止时间 |
| 改首屏 | 主题专用模板与资源 | 首屏横幅、快捷入口、货架布局及实例顺序 |
| 升级保留改动 | 与原安装版本的差异 | 三方合并到新草稿，冲突列出后停止 |

不同主题各有能力，许多已提供颜色方案和区块。这里同时公开[按位置查找的地图](docs/COMPONENT_MAP.zh-CN.md)、[机器可读目录](docs/component-map.json)和可重复运行的检查。

**营销组件**包括优惠码、真实倒计时、承诺、问答、步骤、对比表、前后对照、场景选购、证言、邮件订阅、视频、榜单、尺寸规格、评价摘要和可选浏览记录。[状态表](docs/COMPONENT_STATUS.zh-CN.md)记录 80 项需求，其中 39 项已实现，15 项复用，26 项需要后续开发、应用或其他平台入口。另有 12 种否决设计及替代方案。数据接入前看[营销规则](docs/MARKETING.zh-CN.md)。

## 主题开发者

使用 Node 22 或更高版本和 Git。

```sh
npm ci
npx --no-install playwright-core install chromium
npm run check
npm test
npm run build -- joy
npm run preview -- --dir dist/joy --fixture showroom
```

打开终端中的本地网址。用 `npm run build -- market` 构建 Market，或用 `npm run build` 构建底座。输出在 dist 下。用 `node tools/new-theme.mjs studio --from joy` 创建同底座主题，再运行 `npm run build -- studio`。参阅[架构](ARCHITECTURE.md)、[方法](docs/METHOD.zh-CN.md)、[经验](docs/LESSONS.md)、[新主题提示词](prompts/new-theme.zh-CN.md)和[发布升级步骤](docs/RELEASE.md)。

## 代码代理

开发时读[仓库指引](AGENTS.md)。编辑成品时读主题自己的 AGENTS.md 和 DESIGN.md。先找已有组件，保留商家原文、适用条件、应用区块和原生购买表单。[本地评测](evals/README.md)用中英文请求检验编辑命令。

## 验证范围和许可

自动测试基于 LiquidJS 模拟和 Chromium。上传、Sidekick、Canvas、后台预设切换、第三方应用、跨市场定价、支付和结账仍需真实店铺验证。其他浏览器需人工复核。本项目独立开发，未经过 Shopify 主题商店认证。

[更新记录](CHANGELOG.md) · [MIT 许可](LICENSE) · [第三方声明](NOTICE) · [参与贡献](CONTRIBUTING.md)
