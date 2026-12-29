# Shopify AI Themes

[English](README.md) · [发布包](https://github.com/suwubee/shopify-ai-themes/releases) · [组件状态](docs/COMPONENT_STATUS.zh-CN.md) · [AI 编辑指南](docs/AI_EDITING.zh-CN.md)

三款 Shopify Online Store 2.0 主题共用一条购买路径。商家可以用日常语言要求暖一点的配色、增加货架或展示真实优惠。设置、现成组件和缺数据时的显示规则都有明确名称，供编辑器和代码代理查找。

在一家只有一件商品、店铺语言为英语的开发店铺，主题编辑器里的 Sidekick 添加了带标题的品牌历程，放大了文字店名，点名 Coupon 后就用了自带分区。Canvas 读了主题指南，复用常见问题，还做出了当时缺少的品牌历程。[查看真实店铺试用记录](docs/AI_EDITING.zh-CN.md#在真实店铺试用)。

## 选择店面

**Joy** 适合选礼物。首屏可以直接购买，下面是场景入口、柔和彩色商品图块和两件商品组成的第二组货架。选好快捷菜单后，可按真实预算和场合引导选购。未配置时展示有商品的系列。

![Joy 暖纸色页面，首屏可加购台灯，下方是六块浅色商品图](docs/images/joy.jpg)

**Market** 适合比较大量商品。居中搜索框下方是分类导航。每行图片、价格和关键参数对齐。第二组货架改用小图列表。

![Market 居中搜索、分类导航、缩略图入口和六列商品对比](docs/images/market.jpg)

**Trail** 适合徒步与露营装备。价格上方列出两项短参数，首组六件商品便于横向比较，第二组用大图滚动浏览。有实测数据时，商品页直接展开规格表。可选 Pine、Canyon 和 Night hike 三套配色。

![Trail 松林配色，日落下的帐篷、分类入口和六张带容量或性能及重量的装备卡片](docs/images/trail.jpg)

**活动专题页** 把优惠券、商品、步骤、对比、顾客证言、常见问题和订阅表单串在一起。[营销组件说明](docs/MARKETING.zh-CN.md)列出每一项所需的信息。

![Joy 活动页，含优惠券、商品对比、常见问题和订阅表单](docs/images/campaign.jpg)

**一句话换主色** — “把主色调改成森林绿 #21553b，其他保持原样。” 从左到右是 Market 原版蓝色、森林绿和另一次改成莓红的效果。三张预览图用本地换色工具只改了 `palette.brand`，杯子始终保持原色。

![同一商品页，按钮和链接分别为蓝色、森林绿和莓红](docs/images/brand.jpg)

截图来自虚构的 showroom、trail 和 marketing 店铺。演示库存、评分、插图和菜单只用于预览。每款主题都有三套预设配色。底座 core 也可独立使用。

## 商家快速开始

1. 从 [Releases](https://github.com/suwubee/shopify-ai-themes/releases) 下载主题压缩包：**joy-0.1.0.zip**、**market-0.1.0.zip** 或 **trail-0.1.0.zip**。0.1.0 是预览版，请先看[尚未实测的部分](docs/releases/v0.1.0.md#尚未实测)。选择主题附件，避免误用 GitHub 自动生成的源码包。
2. 在 Shopify 后台进入 **在线商店 → 模板 → 导入模板 → 上传 ZIP 文件**。保留当前主题，在未发布副本中选择菜单、图片和适用的交易信息。
3. 试着对支持该操作的 Sidekick 说“主按钮改成森林绿，其他颜色保持”。也可以直接调整调色板的品牌色。阅读 [AI 编辑指南](docs/AI_EDITING.zh-CN.md)了解传统编辑器与 Canvas 的区别。发布前核对改动。
4. 用手机验证真实规格、售罄商品、配送、语言、购物车和结账交接。主题中展示的优惠仍需在 Shopify 配置有效折扣。

[59 句常用说法](prompts/sidekick-phrases.zh-CN.md) · [换色](prompts/recolor.zh-CN.md) · [节日活动](prompts/season.zh-CN.md) · [添加组件](prompts/add-component.zh-CN.md)

## 查找页面模板

[店面模板对照表](docs/STOREFRONT_COVERAGE.md)列出与 Dawn 和 Horizon 共有的 13 个标准页面及另外 8 个备用视图。进入草稿预览，给已有页面的网址加上 `?view=faq` 或 `?view=about`，即可查看常见问题和品牌介绍。请在编辑器填写真实问答、品牌历程和图文。系列目录支持跨页排序。给文章添加标签后，博客会自动提供话题入口。

## 搭建选购指南

三套店面共用以下 [Shopify 备用模板](https://shopify.dev/docs/storefronts/themes/architecture/templates/alternate-templates)。可以直接使用店铺已有的页面、系列和文章。

| 模板 | 在主题编辑器中配置 | 在草稿预览中验证 |
| --- | --- | --- |
| `page.guide` | 选择最多六个系列并排序，选定博客后显示最新文章。 | `/pages/<页面>?view=guide` |
| `collection.guide` | 把系列说明放到第一页的筛选器前，读者可直接跳到商品区。 | `/collections/<系列>?view=guide` |
| `article.shop` | 选择关联系列，默认展示四件商品。文章的 `custom.featured_collection` 优先，类型为单个系列引用 `collection_reference`。两处都留空时不显示商品区。 | `/blogs/<博客>/<文章>?view=shop` |

在「系列快捷入口」中选择菜单或手动排列系列，已配置且有内容的菜单优先。开启自动换行后，手机可直接看到全部入口。还可分别添加指南页、全部系列和博客。商品页默认读取商品所属的系列，最多展示六个。首页文章区选定博客后才会显示。

先进入未发布主题预览，在同一浏览器会话中把示例里的占位符换为真实网址中的名称。预览参数只选择本次请求的视图，跳转到其他页面时仍使用目标页面原有的模板。文章模板内选定的系列会供所有使用该模板的文章共用。涉及多个主题时，建议留空并在每篇文章中单独设置系列引用。核对各个入口后再决定是否指派模板。

## 工作原理

```text
共用 Liquid、设置、原生表单             组件登记表与设置定义
            │                                 │
    Joy、Market 或 Trail 布局              地图和编辑指南
            └───────────── 构建 ──────────────┘
                            │
                     主题目录和上传包
                            │
                     商家设置及页面顺序
```

| 商家需求 | 常规主题中需要查找 | 本项目中的入口 |
| --- | --- | --- |
| 换主色 | 颜色方案、覆盖项和按钮样式 | 生效调色板的 brand 键，十一种区域色调自动计算对比度 |
| 加优惠 | 适用分区、应用或自定义代码 | 优惠码组件填写代码，再填优惠标题或适用条件即可，可选真实截止时间 |
| 改首屏 | 主题专用模板与资源 | 首屏横幅、快捷入口、货架布局及实例顺序 |
| 升级保留改动 | 与原安装版本的差异 | 三方合并到新草稿，冲突列出后停止 |

不同主题各有能力，许多已提供颜色方案和区块。这里同时公开[按位置查找的地图](docs/COMPONENT_MAP.zh-CN.md)、[机器可读目录](docs/component-map.json)和可重复运行的检查。

**查找商品**。页头支持三档标志大小、带可选系列图片的桌面分组菜单、手机抽屉、上滑显示导航和 Shopify 账户入口。搜索建议可包含文章和页面。列表显示结果数量、带名称的筛选条件、样本和完整品名。页脚优先使用店铺页脚菜单，支持八种社交主页和在 Shop 上关注。密码页订阅、放大文字、分享商品和兼容设备的三维查看由底座统一提供。

**页面排版**可按需添加图文并排、等宽分栏、富文本、系列图块、最新文章、手动轮播、视频演示、推荐单品和自定义 Liquid。区段共用间距、宽度与对齐设置，修改只作用于当前区段。

**购买流程**支持购物车抽屉或页面、Shopify 提供的快捷结账和分期说明、款式限购、购买周期、礼品卡收件人及已发行礼品卡。可选显示供应商和 SKU。为标记了 `custom.requires_customization` 的商品设置定制文字标题即可收集一行文字。详见[购买数据与核对方法](docs/MARKETING.zh-CN.md)。

**营销组件**包括优惠码、真实倒计时、承诺、问答、品牌历程、步骤、对比表、前后对照、场景选购、证言、邮件订阅、视频、榜单、尺寸规格、评价摘要和可选浏览记录。[状态表](docs/COMPONENT_STATUS.zh-CN.md)记录 80 项需求，其中 39 项已实现，15 项复用，26 项需要后续开发、应用或其他平台入口。另有 12 种否决设计及替代方案。数据接入前看[营销规则](docs/MARKETING.zh-CN.md)。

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

打开终端中的本地网址。用 `npm run build -- market` 构建 Market，或用 `npm run build` 构建底座。要看户外示例，先运行 `npm run build -- trail`，再运行 `npm run preview -- --dir dist/trail --fixture trail`。输出在 dist 下。用 `node tools/new-theme.mjs studio --from joy` 创建同底座主题，再运行 `npm run build -- studio`。参阅[架构](ARCHITECTURE.md)、[方法](docs/METHOD.zh-CN.md)、[经验](docs/LESSONS.md)、[新主题提示词](prompts/new-theme.zh-CN.md)和[发布升级步骤](docs/RELEASE.md)。

**第三款主题由一个代码代理按照本仓库的提示词制作。** 一个此前没接触过该项目的代理从 `818c49f` 出发，只用[新主题提示词](prompts/new-theme.zh-CN.md)和仓库文档，约 25 分钟完成四个主题文件，其中自有 CSS 约 3.4 KB。底座没有改动，但当时需要手动修改测试名单和预期数量。合入时增加了主题自动发现、多项规格展示和户外示例，并调整了布局。

## 代码代理

开发时读[仓库指引](AGENTS.md)。编辑成品时读主题自己的 AGENTS.md 和 DESIGN.md。先找已有组件，保留商家原文、适用条件、应用区块和原生购买表单。[本地评测](evals/README.md)用中英文请求检验编辑命令。

### 本地编辑试验

每个请求只运行一次，由全新的代理在构建好的主题目录中完成。第一轮覆盖当时全部 14 个请求。中间两组只复测选定请求，包括直角、商家声明的包邮条件和退货政策。最后一轮覆盖该提交当时全部 15 个请求。单次结果不能用来推算普遍通过率，也没有测量 Sidekick 的表现。

| 日期 | 代理 | 提交 | 主题 | 通过数 / 总数 |
| --- | --- | --- | --- | --- |
| 2026-12-26 | Codex，中等推理强度 | `67cde22` | Joy | 12 / 14 |
| 2026-12-26 | Codex，中等推理强度 | `43480fe` | Joy，抽测 | 2 / 2 |
| 2026-12-26 | Codex，中等推理强度 | `43480fe` | Market，抽测 | 6 / 6 |
| 2026-12-26 | Codex，中等推理强度 | `addccc1` | Joy | 15 / 15 |

## 验证范围和许可

自动测试基于 LiquidJS 和 Chromium。尚未实测营业中的店铺、后台切换预设、第三方应用、跨市场定价、支付和结账。其他浏览器需人工复核。本项目独立开发，未经过 Shopify 主题商店认证。

[更新记录](CHANGELOG.md) · [MIT 许可](LICENSE) · [第三方声明](NOTICE) · [参与贡献](CONTRIBUTING.md)
