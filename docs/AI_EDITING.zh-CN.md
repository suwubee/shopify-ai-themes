# 用 AI 编辑主题

[English](AI_EDITING.md) · [商家常用说法](../prompts/sidekick-phrases.zh-CN.md)

## 先选编辑入口

**主题编辑器。** 先打开要改的主题，已发布或未发布都可以，再对 [Sidekick](https://help.shopify.com/en/manual/ai-powered-tools/sidekick/help-and-guidance) 说需求。按 Shopify 的说明，它能修改颜色、间距等全局设置，修改分区和区块的设置，也能添加、移动、隐藏或移除主题里已有的分区和区块。看过预览后点“保存”，保存前不会生效。主题里没有的区块，它不能直接添加，要改用[生成区块](https://help.shopify.com/en/manual/online-store/themes/customizing-themes/theme-editor/sidekick)，这会新增 Liquid 文件。生成的区块可能和已有组件重复，所以先按名称请它添加现有组件。要展示优惠码，可以说“在第一排商品下方添加优惠码分区”，也可以手动添加“优惠码”分区再拖到位。Sidekick 对每家店有每日用量上限。不要假定这里的助手会读两份指南或能任意修改文件。

**开发店铺试用记录（2026-12-27）** 在未发布的 Joy 0.1.0 草稿中，Sidekick 改了主色、圆角和退货说明，用现有的常见问题区块在购买按钮下方添加问答，并拒绝了两次虚假催单请求。包邮进度需要第二次提示，商品卡片间距需要澄清影响范围。全局设置要说清楚范围，如“在主题设置中把全店间距设为紧凑”。若店铺已设置全店满 80 包邮，也可说“在主题设置中把购物车包邮进度条设为 80”。[查看实际结果](../prompts/sidekick-phrases.zh-CN.md)。尚未实测 Canvas、营业中的店铺、支付或第三方应用。

**查找商品**。页头支持三档标志大小、带可选系列图片的桌面分组菜单、手机抽屉、上滑显示导航和 Shopify 账户入口。搜索建议可包含文章和页面。列表显示结果数量、带名称的筛选条件、样本和完整品名。页脚优先使用店铺页脚菜单，支持八种社交主页和在 Shop 上关注。密码页订阅、放大文字、分享商品和兼容设备的三维查看由底座统一提供。

**Canvas。** 在桌面端查看主题是否有 [Canvas](https://help.shopify.com/en/manual/online-store/themes/canvas/) 标识或“在 Canvas 中复制”入口。先核对[使用条件与限制](https://help.shopify.com/en/manual/online-store/themes/canvas/requirements)，包括套餐、编辑代码权限和剩余主题名额。保留原件。[编辑流程](https://help.shopify.com/en/manual/online-store/themes/canvas/customizing)说明了自动保存和单独发布。需要新增区块时，请 Sidekick 操作。已有内容的文字和设置可在支持的位置直接修改。

- 副本和原件独立变化。在 Canvas 编辑过的主题只能在 Canvas 打开，不接收主题更新，后台也无法下载主题文件。开始前另存源码包。不要依赖导出副本做三方升级。
- 应用区块和嵌入项的原设置会带入，无法在 Canvas 中新增、删除或配置。先在主题编辑器的独立副本里处理。
- Canvas 不支持按市场分别定制，也不能直接翻译主题内容。翻译请用 Translate & Adapt。分别测试语言、币种和市场适用条件。

**本地代理。** 提供独立的构建目录或最新备份，说明具体页面、实例和本次范围。保留原版，审查文件差异。在源码仓库运行 `node tools/check.mjs FOLDER` 和 `npm run preview -- --dir FOLDER`。检查器以本项目登记表为准，可能标出第三方代码。店铺导出文件和日志不要公开。

## Shopify 约定和本项目约定

Shopify 说明 Canvas 的 Sidekick 会读取主题根目录的 [AGENTS.md](https://shopify.dev/docs/storefronts/themes/agentic-workflows/agents-md)。这是源码中的工作指引，与公开的购物代理页面分开。[DESIGN.md](https://shopify.dev/docs/storefronts/themes/agentic-workflows/design-md) 记录设计意图，Canvas 中的 Sidekick 在调整样式前会读取它，也可能更新它。Shopify CLI 4.8.4 及以上版本和 Shopify 的 GitHub 集成均支持这两个文件。仍需人工审核结果。

Shopify 的[调色板设置](https://shopify.dev/docs/storefronts/themes/architecture/settings/input-settings#color_palette)在全局设置定义里，settings_data.json 的已保存值优先。本项目约定了十一种颜色键、区域色调、组件位置、证据要求、单一优惠顺序和单行日志。单改指南不会改变页面。

先找[区段预设](METHOD.zh-CN.md#在编辑器中安排内容)。说明系列顺序、博客、商品或视频。移动后复查隐藏内容。Shopify 的 [Liquid 设置](https://shopify.dev/docs/storefronts/themes/architecture/settings/input-settings#liquid) 仅支持部分语法。将已审核代码放入自定义 Liquid 区段或区块，切勿包含隐私数据。检查资源缺失、键盘操作和标题层次。预览支持 HTML 和 `{{ product.title | escape }}` 等简单标题表达式，其他表达式请在未发布的 Shopify 草稿中验证。

## 审核示例

可以说“主要按钮改成森林绿 #21553b，其余保持”。核对生效调色板的 brand 键，再检查深浅背景的文字、悬停和焦点。记录一行 `日期 | 请求 | 文件和键 | 原值 | 验证`。商家给出的优惠码和条款即可展示。到期时间必须含时区偏移。主题不能创建折扣。共享文案按店铺主语言撰写，商家提供的原话照录。

商家给出的本店事实可以直接采用。先修改，再用一句话说明核对方法。仅在必需值缺失或说法相互矛盾时提问。美元店铺说“满 80 美元包邮”，将 `free_shipping` 设为 80，再核对门槛处购物车页、抽屉与结账结果。全店改直角只需将当前设置的 `corner_style` 改为 `sharp`。

若无法运行 Shopify Theme Check，逐个解析改动的 JSON 文件，按相应架构核对键名和取值，明确说明“未运行 Theme Check”及原因。这些核对只覆盖部分主题检查。

在手机和桌面预览，切换规格，加购一次并核对总额。真实政策、折扣和应用需要在未发布的店铺主题中验证。[评测工具](../evals/README.md)用模拟数据检查本地命令，无法证明 Sidekick、Canvas 或实际结账的效果。
