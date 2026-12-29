# 组件状态

80 · built 39 · shared 15 · later 5 · app 16 · outside 5 · 否决设计 12

由登记表生成。默认表示底座已放置，仍需满足数据条件。未启用项给出建议位置。

## 1. 主题已支持 (54)

| 编号 | 需求 | 组件 | 位置 | 默认 | 填写或满足 |
|---|---|---|---|---|---|
| A01 | 单条公告 | _announcement | 公告 | 是 | 公告内容 |
| A02 | 包邮条件 | commerce-facts | 公告或购物车 | 是 | 商家给出的全店包邮门槛 |
| A04 | 节日礼物导航 | navigation, shortcuts | 菜单或 H2 | 否 | 场合菜单链接 |
| A05 | 首单优惠 | coupon | H4 或购物车 | 否 | 首单码及优惠标题或适用条件 |
| A06 | 地区服务 | localization | 页头或页脚 | 是 | 启用多语言或多国家 |
| A09 | 帮助与客服 | contact, _footer-text | S6 或页脚 | 是 | 联系页面或页脚联系方式 |
| A10 | 邮件订阅 | newsletter, signup | 页脚 / 密码页 | 是 | 打开页脚或开店订阅，或填写订阅标题 |
| B01 | 可购主推 | hero, quick-action | H1 | 是 | 商品目录或指定商品 |
| B02 | 场景图文 | hero | H1 或专题 | 是 | 主图与系列 |
| B03 | 分类捷径 | shortcuts, collection-tiles | H2、系列总览、指南或商品页 | 是 | 菜单、有商品的系列或商品所属系列，可附加页面、系列目录和博客。 |
| B04 | 按用途选购 | gift-finder | H2 | 否 | 需求及对应系列链接 |
| B05 | 按预算选购 | navigation, shortcuts | H2 | 否 | 菜单链接到真实价格筛选 |
| B06 | 热卖前五 | ranking | H5 | 否 | 按销量排序的系列、国家、时段和口径 |
| B07 | 选购问答 | gift-finder | H4 | 否 | 问题和带链接的答案 |
| B08 | 选购指南 | content, picture-text, columns, article-row | H4 后或 L7 | 否 | 审核过的指南内容 |
| B09 | 按场景搭配购 | lookbook | 专题或 S8 后 | 否 | 场景图与标注的在售商品 |
| C01 | 搜索建议 | predictive-search | 页头 / 搜索页 | 是 | 搜索词和可用资源 |
| C03 | 分类筛选 | filters | L3 | 是 | 店铺筛选项和可选样本 |
| C04 | 一键筛选 | filters | L3 或 H2 | 是 | 启用单项筛选 |
| C05 | 状态角标 | badge, stock | 卡片图角 | 是 | 售罄、真实降价或跟踪低库存 |
| C06 | 单位价与件数 | unit-price | 卡片价格旁 | 是 | 计量单位和单价 |
| C07 | 卡片评分 | rating | 卡片品名下 | 是 | 评分及数量 |
| C08 | 快速加购 | _product-card, quick-action | 卡片操作区 | 是 | 商品总共只有一个规格，可售且无额外选择 |
| C10 | 无结果引导 | no-results | L6 | 是 | 搜索无结果 |
| D01 | 优惠摘要 | _offer | S3 | 是 | 无优先优惠时填写说明 |
| D02 | 比较价和节省额 | price | S1 或卡片 | 是 | 更高的真实比较价 |
| D03 | 数量阶梯 | quantity-breaks, _offer, quantity, cart-lines | S3 | 是 | 款式数量规则、阶梯价和购物车内符合条件的单买件数 |
| D06 | 活动截止 | deadline, campaign | S3 或 H4 内 | 否 | 标题及带偏移的截止时刻 |
| D07 | 复制优惠码 | coupon, campaign, _offer | H4 / S3 | 是 | 优惠码加优惠标题或适用条件。默认商品优惠区也读取 custom.campaign |
| D10 | 定期配送 | product-form | S4 购买方式 | 是 | 款式可选计划、周期和服务商提供的续费条款 |
| E01 | 评分摘要 | rating, review-summary | S2 | 是 | 商品评分及数量 |
| E02 | 星级分布 | review-summary | S7 开头 | 否 | 五档数量与总数、均分一致 |
| E08 | 实时浏览 | viewers | S6 | 否 | 去重活跃人数及时间 |
| E09 | 产地与认证 | origin | S6 或 S8 | 否 | 产地、对象、核实日期及凭证链接 |
| E10 | 品牌比较 | comparison | 首页后段或 S8 | 否 | 对象、可比行、方法、日期及来源 |
| F01 | 关键规格 | product, _product-card, featured-product | S2 或卡片 | 是 | custom.key_spec 单行文本或有序列表，卡片数量由 spec_count 控制。 |
| F02 | 实物尺度图 | gallery | S0 | 是 | 体现比例的商品媒体 |
| F03 | 色卡与试色 | swatch | S4 或卡片 | 是 | 选项色样 |
| F05 | 前后效果对照 | before-after | S8 | 否 | 两图、同条件说明及来源 |
| F06 | 使用步骤 | steps | S8 | 否 | 在 _step 中填步骤 |
| F07 | 短视频演示 | video | S0 或 S8 | 否 | 带字幕的上传视频或 YouTube 或 Vimeo 链接 |
| F08 | 包装清单 | box-contents | S8 或 S1 旁 | 否 | custom.box_contents |
| F09 | 规格对照表 | specs | S8 或比较栏 | 否 | custom.specifications 参数行。Market 和 Trail 商品页已放置。 |
| F10 | 常见问题 | faq, _faq | S8 或首页后段 | 否 | 问题及答案 |
| G01 | 主加购按钮 | product-form, quick-action | S5 或 H1 | 是 | 可售款式，完成选项和必填定制文字 |
| G02 | 快捷结账 | product-form, cart-summary | S5 后或购物车 | 是 | 开启快捷结账，且 Shopify 在商品页、购物车页或抽屉提供可用按钮 |
| G03 | 吸底购买栏 | sticky-buy | 手机端同步 S5 | 是 | 选择可售规格且主按钮离开视野 |
| G04 | 预计送达 | delivery, commerce-facts | S6 | 是 | 配送时效或政策 |
| G05 | 服务与退换 | promises, services, commerce-facts | S6 或 H7 | 是 | 商家给出的条款，如在 returns 填写退货期限 |
| G06 | 包邮进度 | _free-shipping, commerce-facts | 购物车合计前 | 是 | 以店铺币种为单位的正整数门槛 |
| G07 | 搭配加购 | recommendations, add-ons | S9 或购物车商品行下方 | 是 | 可售搭配商品 |
| G08 | 同类替代 | recommendations, add-ons | S10 或缺货提示旁 | 是 | 可售相关商品 |
| G10 | 减免明细 | cart-summary, cart-lines | 购物车摘要 | 是 | 当前币种的商品行价格、减免和订单合计 |
| H01 | 最近浏览 | recently-viewed | L5 后或首页后段 | 否 | 启用记录、同意偏好存储并浏览商品 |

## 2. 暂未实现 (26)

每组按通用价值排序。S、M、L 仅估算主题工作量，不含外部服务。购物车页和抽屉已支持兼容的应用区块，服务由应用提供。其余接入点为建议。

### theme-later (5)

| 编号 | 需求 | 原因 | 依赖 | 提供方 | 接入点 | 工作量 |
|---|---|---|---|---|---|---|
| H02 | 收藏清单 | 需独立的授权和移除流程。 | 商品 ID、本地许可、清除与恢复控件 | 主题后续开发 | L4 _product-card + page | L |
| C09 | 比较栏 | 不同分类的参数不能直接比较。 | 相同分类、规格数据与单位换算 | 主题后续开发 | L4 _product-card + specs | L |
| F04 | 适配检查 | 猜测兼容性会导致错购。 | 型号、协议及例外表 | 元对象 | S4 custom.compatibility | M |
| B10 | 新到货架 | 创建时间不能证明首次上架。 | 首次可售日期及展示周期 | 元对象 | H6 featured-products + custom.first_available_at | S |
| A03 | 限期活动入口 | 到期后须恢复原菜单入口。 | 菜单项、系列、截止时刻与备用链接 | 主题后续开发 | Header navigation | S |

### app-candidate (16)

| 编号 | 需求 | 原因 | 依赖 | 提供方 | 接入点 | 工作量 |
|---|---|---|---|---|---|---|
| H03 | 到货通知 | 主题无法在未来主动通知。 | 规格补货事件、订阅与退订服务 | 邮件服务 | S6 product @app | M |
| E03 | 图文评价 | 评价提交及审核需要持久存储。 | 含商品、日期及图片授权的已审核评价 | 应用 | S7 product-details @app | M |
| D08 | 固定套装 | 组合库存须同步。 | 组合规格、组件比例及库存同步 | 应用 | S8 product @app | M |
| D04 | 买赠 | 结账时仍需满足赠品条件。 | 赠品规格库存和已验证折扣规则 | 应用 | S6 product @app | M |
| H06 | 积分预估 | 积分需要真实余额及规则。 | 会员账本及合格小计接口 | 应用 | cart / cart-drawer @app (between lines and totals) | S |
| C02 | 热门搜索词 | 主题没有汇总搜索日志。 | 已审核的匿名词频和统计周期 | 应用 | Header search-field | S |
| D09 | 自选套装 | 服务端须拒绝无效组合。 | 可选规格、数量、校验与定价服务 | 应用 | S6 product @app | L |
| D05 | 最低价商品优惠 | 浏览器不能决定实际折扣分摊。 | 合格商品行和 Shopify 折扣分摊 | 应用 | S3 _offer + bag cart-lines | M |
| A08 | 会员权益入口 | 访问无法证明会员身份。 | 登录会员等级和有效权益 | 应用 | Footer @app | S |
| E07 | 实际销量 | 订单原量会高估净销量。 | 按商品、时段、国家扣除退货后的净件数 | 元对象 | S2 custom.net_sales | S |
| E04 | 买家图墙 | 用户可撤回图片授权。 | 可撤销授权及关联商品的图片 | 应用 | S7 product-details @app | M |
| G09 | 附加服务 | 服务收费须跟随主商品。 | 服务规格、商品行关联及移除规则 | 应用 | cart / cart-drawer @app (between lines and totals) | M |
| H04 | 降价提醒 | 价格监控依赖后台事件。 | 规格价格历史、授权与发送频率 | 邮件服务 | S6 product @app | M |
| E06 | 商家回复 | 回复需验证作者。 | 按已审核评价 ID 关联公开回复 | 应用 | S7 product-details @app | S |
| E05 | 评价要点 | 摘要需有代表性依据。 | 评价样本、平衡摘要及原文链接 | 应用 | S7 product-details @app | M |
| A07 | 渠道欢迎语 | 网址参数不能证明资格。 | 验证过的活动归因和落地页文案 | 应用 | H1 hero | S |

### outside (5)

| 编号 | 需求 | 原因 | 依赖 | 提供方 | 接入点 | 工作量 |
|---|---|---|---|---|---|---|
| H08 | 再次购买 | 历史订单位于账户中。 | 已登录订单与当前规格 | 客户账户扩展 | Account order detail extension | S |
| H07 | 购后搭配 | 订单已经确认。 | 感谢页扩展位置和独立可购链接 | 结账扩展 | Thank you extension | S |
| H10 | 评价邀请 | 送达发生在访问结束之后。 | 送达事件、许可及中立邀请 | 邮件服务 | Fulfilment webhook → mail | S |
| H05 | 补货提醒 | 复购提醒需定时发送。 | 订单日期、使用周期与可取消定时服务 | 邮件服务 | Account opt-in → mail | S |
| H09 | 推荐奖励 | 推荐奖励需归因与防滥用检查。 | 推荐 ID、核实转化和奖励账本 | 客户账户扩展 | Account referral extension | M |

## 3. 否决的设计

| 设计 | 商家说法 | 原因 | 替代方案 |
|---|---|---|---|
| 重置倒计时 | evergreen urgency / 每次十分钟 | 刷新会伪造截止时间。 | deadline 真实截止时刻 |
| 虚构人数或库存 | only two left, watching now / 仅剩两件、正在浏览 | 随机数字误导买家。 | stock 或 viewers 读取实数 |
| 随机下单通知 | someone bought / 刚刚下单 | 虚构订单不能作证。 | 用净销量 ranking |
| 虚假好评或徽章 | five stars / 五星好评 | 伪造评分歪曲体验。 | 真实 review-summary 或 testimonial |
| 默认勾选与擅自加购 | preselect add-on, add a gift automatically / 预选附加项、自动加赠 | 收费须经买家选择。 | 自主选择 add-ons |
| 隐藏订阅条款 | hide recurring fee / 隐藏续费 | 买家需要知道扣款周期。 | product-form 展示周期 |
| 进店弹窗 | welcome popup / 首屏弹窗 | 进店即遮挡商品。 | 采用 newsletter 或 coupon。后续可在互动后提示，允许关闭并记住选择。 (theme-later) |
| 转盘抽奖 | spin to win / 幸运大转盘 | 主题无法核实概率和发奖。 | 明确条款的 coupon |
| 自动有声播放 | autoplay sound / 自动外放 | 突然外放剥夺选择。 | video 封面点播 |
| 多重角标 | show every badge / 角标叠加 | 堆叠遮挡商品和主要信息。 | 按 badge 优先级选一个 |
| 虚构原价 | inflate compare-at / 抬高划线价 | 虚构节省金额。 | price 真实比较价 |
| 无证书的认证标志 | trust stamp / 权威认证 | 标志暗示独立核验。 | origin 凭证或 promises 真实承诺 |
