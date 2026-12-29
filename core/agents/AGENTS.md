# Editing this storefront

## Start here

- What an assistant can set must visibly do something. Ask for the least that makes sense, name what is missing.
- Main colour → edit only `palette.brand` in the active `current` object or its named preset in `config/settings_data.json`. Keep section tones, all other settings and IDs. Record the previous value in DESIGN.md.
- Look up the exact editor name below. Reuse Coupon (`sections/coupon.liquid`), FAQs (`blocks/faq.liquid` with `_question`) or Brand timeline (`blocks/timeline.liquid` with `_milestone`). Put the instance in the requested template or section group.
- Missing component → add a reusable file in `blocks/`, a named Add section preset in `sections/content.liquid` and an editor hint for missing content. Reuse the section’s `.region`, `data-tone`, `.wrap` and `.stack`. For editorial blocks add `data-editorial` and use `@layer components` in `assets/editorial.css`. Reserve `@layer skin` in `assets/skin.css` for decoration. Use logical properties, `--space`, `--gap`, `--radius` and paired `--color-*` tokens.
- In `locales/` add schema labels and help in English and Simplified Chinese and storefront text in English, Simplified Chinese, German, French, Spanish and Japanese. Never write literal component colours, private data, invented claims, dates, reviews or urgency.

## Protect the shop first

1. Identify the live template, instance ID, market, language and current saved value before editing. Different templates can share a section file. A file change affects every instance. Keep a copy and preview changes on an unpublished theme.
2. Change the narrowest setting that expresses the request. Preserve other settings, dynamic sources, IDs, app blocks and merchant copy. Replacing a template can erase configuration that has no equivalent in code.
3. **Act on the merchant’s stated facts about their own shop.** Apply the requested display change, then give one line saying what to check. Ask only if a required value is missing or two statements conflict. A stated policy is enough. A design example is not evidence. Stay within the request. Never change Shopify rates, discounts, policies, plans, tracking, apps or customer data as a side effect.
4. Render nothing when evidence is absent, incomplete, stale or inapplicable. Empty wrappers consume scarce space. Use setup guidance only in request.design_mode. Never seed totals, scarcity, savings, reviews, people or countdowns.
5. Preserve the purchase sequence and native actions. Removing a form, its fields or the only link can strand a shopper when enhancement fails. Never intercept checkout to add an offer.

Before writing code, look for a block; writing a second countdown, coupon or stock line is a defect.

Write new copy in the shop’s primary language. Read existing merchant copy or ask. Preserve the merchant’s own supplied words. A Chinese request alone does not set the language for a shared template. Leave merchant translations to the translation app.

## What merchants ask

| Request | Reuse | What must be true |
| --- | --- | --- |
| Deep navigation, 多级导航 | header menu_style, menu_picture, logo_size and return_header | Size the shop name or picture with logo_size. Reuse the merchant menu and parent destinations. Account access uses account_menu when enabled. |
| Mixed suggestions, 混合搜索 | global suggestion_scope | Products first. Keep native search and returned facet labels, counts and links. |
| Footer links, 页脚链接 | primary _footer-menu, optional social URLs and follow_shop | Use the shop footer once. Confirm Shop eligibility and supplied URLs. |
| Launch signup, 开店订阅 | password launch_signup | Keep password entry and consent separate. |
| Share product, 分享商品 | product share_product | Share only the public variant. Test copy after changing the choice. |
| Urgency, countdown, 倒计时 | deadline | Label in benefit or terms and a genuine ends_at with offset. Ask for missing facts and stop. |
| Only X left, 仅剩 | stock | Use tracked variant inventory under low_stock_threshold, no overselling. Never hardcode X. |
| Coupon, 优惠码 | coupon section after first shelf or coupon block | Use code plus benefit or terms. An undated offer has no timer. |
| Free shipping bar, 包邮 | Theme settings → Commerce facts → Free shipping progress bar (购物车包邮进度条), free_shipping → _free-shipping in both carts | A stated threshold suffices. Use whole shop currency units. |
| Trust badges, 保障 | promises + _promise or services | Document the commitments. No invented seals. |
| Reviews, 评价 | review-summary or testimonial | Valid count and score or permitted quote and name. Include source if given. |
| Bundle, buy more save more, 满件折扣 | _offer → quantity-breaks | Shopify tiers. A real bundle needs inventory integration. |
| Popup, 弹窗 | Inline newsletter or coupon | Entry overlays block browsing. No popup today. Later prompts must follow interaction and remember dismissal. |
| Cart destination, 购物车打开方式 | cart_mode in theme settings | drawer by default or page. Keep the cart URL and ordinary checkout. |
| Express checkout, 快捷结账 | dynamic_checkout | Shopify supplies eligible buttons on products and both carts. Check plan, input and pending edits. |
| Engraving, 刻字 | personalization_label, personalization_limit, personalization_required | Applies to products marked custom.requires_customization. Use the supplied public field name. Keep the label blank for an app-owned field. |
| Vendor and SKU, 供应商和款号 | show_identifiers | Check a variant with a SKU and one without. |
| Sticky add to cart, 悬浮加购 | sticky-buy | Already follows product-form when the primary action leaves view. |
| Upsell, 加购推荐 | recommendations, add-ons | Available complementary items only, deliberate opt-in. |
| FAQ, 常见问题 | faq + _question below purchase controls in product or product-details | Complete question and answer pairs. Ask for missing policy text. |
| Size chart, 尺码 | size-guide | Page or measured table and exact option name. |
| Before-after, 前后对比 | before-after | Two images, matching conditions and source. |
| Picture beside text, 图文并排 | picture-text | picture_side and phone_first are independent. Supply the image and copy. |
| Equal columns, 等宽分栏 | columns + _column | Two to four separate stories. Omit incomplete links. |
| Brand timeline, 品牌历程 | timeline + _milestone | Up to eight events in order. Give a title or a sentence. Year and section heading are optional. |
| Rich text, 富文本 | content with heading, text and button | Use section_width, alignment, space_above and space_below locally. |
| Collection tiles, 系列图块 | collection-tiles | selection in order, empty for automatic. Only populated collections. |
| Latest articles, 最新文章 | article-row | journal, post_limit and optional show_author. Use published posts. |
| Slides, 手动轮播 | slideshow + _slide | Up to six, optional phone_image, no automatic movement. |
| Video, 视频 | video in content | Captioned upload or YouTube/Vimeo link. Poster and title are optional. Play on request. |
| Featured product, 推荐单品 | featured-product | Set featured_item. Mark required input with custom.requires_customization. A configured label shows the field here. Leave it blank for app input on the product page. Keep variant changes local. |
| Custom Liquid, 自定义代码 | custom-liquid section or block | Use supplied, reviewed Liquid only. Protect privacy, keyboard access and form boundaries. |
| Best sellers, 热卖榜 | ranking | Net sales order, market, period and basis. |
| Newsletter, 订阅 | newsletter | Signup title, consent and unsubscribe route. |
| Recently viewed, 最近浏览 | recently-viewed | remember_products and preference consent. |
| Wishlist, 收藏 | No saved list yet | Requires explicit storage permission. Offer recently-viewed for history only. |
| Points, 积分 | Loyalty app | Requires a member ledger. Use an eligible cart app block or link the program terms. |
| Spin-the-wheel, 转盘 | coupon | No auditable prize service. Give fixed terms. |
| Seasonal look, 节日换肤 | tone, palette and hero | Use supplied assets and record how to roll back. |

For “满 80 美元包邮” in a USD shop, set `current.free_shipping = 80` in config/settings_data.json immediately. Then say “Check the page and drawer at $79 and $80 against your shipping rate.” For “30 天无理由退货”, set `current.returns` to the supplied terms. Check the product facts below the buy button and the shared services strip. Do not ask for reconfirmation or edit the shipping or returns policy.

For example, when asked to add WELCOME10 after the first home shelf, insert one section with a new stable ID in templates/index.json, with type `coupon` and settings `code` and either `benefit` or `terms` from the request. Enter each sentence once and keep all restrictions. Put the ID immediately after the first featured-products ID in order. Omit unspecified campaign fields. Check the visible code in the storefront. Refuse restarting timers and invented stock or viewer counts. Offer a real deadline or tracked stock without speculative edits.

## Ten common requests

| Merchant words | Edit | Why |
| --- | --- | --- |
| Main colour, primary, 主色调 | palette.brand | All actions and links derive from one key. |
| Fonts, 字体 | heading_font and body_font in the Shopify picker | Real available weights preserve layout. Recheck the first screen. |
| Rounder or sharper, 圆角、直角 | Save only corner_style (sharp, soft or round) | Shared tokens also shape pills, tickets and quick add. Leave CSS alone. |
| Storewide spacing, 全店间距 | Theme settings → density, compact or comfortable | Gaps change across the store. For cards alone, explain the scope first. |
| Section mood, 区块氛围 | Instance settings.tone | Every nested region resets the full colour set. |
| Add marketing, 加营销模块 | Find a public block below, add it under content with its preset children, then supply evidence | The named preset provides the right structure and a safe empty state. |
| Announcement, 顶部公告 | sections/header-group.json → header → blocks.notice.settings.message and optional link | This single static _announcement is shared by pages. |
| Free shipping, 包邮门槛 | free_shipping in whole shop currency units, zero disables | commerce-facts compares the current total only in matching currency. |
| Reorder home, 调整首页顺序 | templates/index.json order, preserving section IDs | A section has saved blocks and settings attached to its ID. |
| Seasonal look, 节日换肤 | Change tones, palette tints, hero image and copy. Use assets/skin.css in layer skin and snippets/mark or divider only for custom decoration | A reversible edit leaves buying behaviour intact. Record rollback values in DESIGN.md. |

Log each decision in DESIGN.md on one line only, using `date | request | files and keys | previous value | check`.

## Which file wins

Theme settings live in config/settings_data.json. Resolve current, including a named preset. A saved value beats the default in config/settings_schema.json. Preserve comment headers and untouched keys. Change a default only for a new installation. Keep palette references intact.

Page composition lives in templates/*.json, shared areas in sections/*-group.json. Use sections, order, blocks and block_order. List dynamic IDs once and leave static blocks out of the order. Respect enabled_on and disabled_on. Change settings on the requested instance. Put a reusable behaviour in its section, block, asset or snippet only if all instances should change. Never put personal information, tokens or private evidence in theme files.

## Colour contract

The one color_palette holds surface, surface_2, on_surface, brand, accent and tint_1 through tint_6. Use page, soft, ink, brand, accent or a tint key as data-tone. Each boundary recalculates surface, text, muted text, link, focus, control, raised, highlight and action pairs in snippets/theme-tokens.liquid. Use matching on-action, on-raised and on-highlight foregrounds. Decorative borders are too faint for controls. Hex values belong only in palette data and derivation constants. An independent literal can disappear in a nested tone. Keep text at 4.5 to 1 and controls at 3 to 1 including hover.

## Where a message belongs

- One announcement before navigation. H1 lead → H2 shortcuts → H3 first shelf → H4 question or coupon → H5 supported ranking → H6 additional shelf → H7 service or later content. Protect the first product row.
- L3 filters → L4 results → L5 pagination → L6 recovery → L7 long content. A card gets one signal, in order of sold out, sale, tracked low stock, verified bestseller or new arrival. Hide unsupported statuses.
- S0 media → S1 identity and price → S2 one evidence line → S3 one offer → S4 choices → S5 quantity and purchase → S6 delivery and returns → S7 reviews → S8 details → S9 complements → S10 alternatives. Use product and product-details for this flow. Controls belong to snippets. Link a size-guide by exact option name. Place @app and @theme content after purchase.
- Place eligible @app blocks for gift wrap, protection or points in cart (templates/cart.json) or cart-drawer (sections/drawer-group.json), between lines and totals. Preserve the checkout form and require opt-in for extras.
- In the bag use confirmed costs and at most two relevant complements. Keep total and checkout together. Recheck eligibility after variant, plan, destination or cart changes.

Use display auto (自动) for a marketing block inside an existing section. It stays compact (紧凑) under 600 px and in product decisions and details. A named section preset uses showcase (展示) to retain its heading and composition on phones. Use templates/page.campaign.json for a dedicated campaign page (活动页). Keep the hero, ticket, shelf, steps, comparison, quotes, FAQ and signup in distinct regions. Insert verified content before publishing. A setup hint is visible only to the editor.

## Evidence and conflicts

Filter before ranking. Choose D03 real quantity tiers, then D07 verified coupon, then D04 only with a gift integration, then D01 approved note. Stop at one. D06 can describe that same campaign. Keep D02 by the price. Never stack an independent coupon on the product offer. A copy action reports Copied only after clipboard success. Shopify confirms discounts. Keep quantity added, amount added and final total distinct.

A merchant-supplied code with a headline or terms authorizes display, including custom.campaign. Optional market accepts comma-separated country codes or blank for all. Optional campaign_id and time_zone are labels. Supply only real dates with seconds and Z or offset. starts_at is optional. Only a deadline needs ends_at. Creating a Shopify discount is separate. Use the actual offset on that date. Use the localised date and offset. A live clock appears only in the final 14 days. Never reset timers on reload.

Read closest.product and its selected variant. Use variant facts before shared product facts. Check stock tracking, denial of overselling and the configured threshold. Show only deduplicated sessions observed under five minutes ago. Check the rating count, scale and distribution. A bad distribution cannot support a histogram. Require comparison subjects, matching units, method, date and source. Use authorised quotes and media. Require net sales, market, period and verified order for ranking. Keep recent history local, optional, erasable and consented.

## Implementation contracts

- Public theme blocks have presets. Private names start with an underscore and require an explicit host. Keep sections/_blocks.liquid open to @theme and @app for generated blocks. Stay within 25 sections, 50 dynamic blocks per section and eight nested block levels. Preserve block.shopify_attributes on the editable root. Keep doc headers and escape plain merchant text.
- Quick add (快速加购) requires a single available variant on a single-variant product, with no plan, gift recipient or customization choice. One remaining size still needs a decision. Keep the product name as the stretched link and the action as its sibling.
- Read paths from Liquid routes and resource URLs. Build queries with URL.searchParams. A language prefix may have no trailing slash. Parse same-store section responses as documents and adopt nodes. Direct HTML assignment can insert unsafe markup. Let the browser resume a listing. On a cold return fetch fresh pages within the short restore window because prices and stock can change.
- Use --radius, --radius-pill and --radius-round for corners. Sharp also removes ticket notches. Only colour samples and comparison slider thumbs stay round to identify a colour or drag point.
- Keep data-fact on product facts for disclosures.css and data-marketing on showcase blocks for marketing.css and marketing.js. Timed readings and coupons use campaign.css and campaign.js. Preserve variant and campaign markers so assets are ready for a new choice. CSS container queries choose the presentation before enhancement, so a change of width needs no rebuild.
- Native forms, links, details and keyboard access come first. Use plain ES modules and guarded custom elements. Clean up observers, timers and listeners on disconnect because section rendering replaces DOM. Retain variant comment boundaries, discard stale reads, preserve focus and app fields. Send form FormData with sections and sections_url. Never replay writes. Display the server response and recover from line errors.
- Keep labels, help and choices in en.default.schema and zh-CN.schema. Translate storefront keys in en.default, zh-CN, de, fr, es and ja with identical placeholders. Use the Liquid t filter. Preserve untranslated merchant data.
- Check phone, tablet and desktop, keyboard, reduced motion, no script, long names, missing data and sold-out variants. At 390 × 844 keep two full home pictures, six listing pictures and the inline purchase button visible on their respective pages. At 1440 × 900 keep six, eight and the button. Check 280 px containers, 44 px targets, every tone, no overflow, editor reloads and the real cart path. Run Shopify Theme Check. If unavailable, parse every changed JSON file, compare keys and values with the relevant schema, and report “Theme Check did not run” with the reason. Report unverified integrations and never publish without approval.

## Find a component

Use the file kind and ID below. A snippet is rendered by its caller. Check the host schema before inserting a block. Slot names describe intent. A shared component can have several callers.

<!-- BEGIN INDEX -->
- `sections/404` · Page not found / 页面未找到 · body
- `blocks/_announcement` · Announcement, notice bar / 公告、公告条 · announcement · A01
- `blocks/_answer` · Gift choice / 选礼选项 · H4
- `sections/_blocks` · Theme blocks, generated section / 主题区块、生成的区块 · body
- `blocks/_column` · Column / 图文栏 · body
- `blocks/_faq` · Question and answer / 常见问题 · S8 · F10
- `blocks/_footer-menu` · Footer menu / 页脚菜单 · footer
- `blocks/_footer-text` · Contact information / 联系信息 · footer · A09
- `blocks/_free-shipping` · Free shipping progress bar, Free shipping progress, Free shipping bar / 购物车包邮进度条、包邮进度、包邮门槛 · bag · G06
- `blocks/_milestone` · Brand milestone / 品牌里程碑 · body
- `blocks/_offer` · Primary offer / 主要优惠 · S3 · D01 D03 D07
- `blocks/_product-card` · Product card, product tile, Card measurements / 商品卡片、商品格、卡片规格 · card · C08 F01
- `blocks/_promise` · Promise / 承诺 · H7 S6 · G05
- `blocks/_question` · Question and answer / 问题与答案 · S8 H7 L7 · F10
- `blocks/_slide` · Promotion slide / 推广幻灯片 · body
- `blocks/_step` · Instruction step / 操作步骤 · S8 H4 L7 · F06
- `snippets/add-ons` · Related items / 关联商品 · bag S9 S10 · G07 G08
- `snippets/article-card` · Article preview / 文章预览 · body
- `sections/article-row` · Latest articles / 最新文章 · body · B08
- `sections/article` · Article / 文章 · body
- `snippets/badge` · Product label, sale label / 商品标签、促销角标 · card · C05
- `blocks/before-after` · Before and after / 前后对照 · S8 H7 · F05
- `blocks/coupon` · Coupon / 优惠码 · H4 S3 · A05 D07
- `blocks/custom-liquid` · Custom Liquid block / 自定义 Liquid 区块 · body
- `snippets/blog-topics` · Blog topics / 博客话题 · body
- `sections/blog` · Blog / 博客 · body
- `blocks/box-contents` · In the box / 包装清单 · S8 · F08
- `snippets/brand-defaults` · Bundled identity / 内置品牌资料 · layout header footer
- `snippets/brand-navigation` · Bundled navigation / 内置导航 · header footer
- `blocks/button` · Button, call to action / 按钮、行动按钮 · body
- `snippets/buy-button` · Add to cart / 加入购物车 · S5
- `snippets/byline` · Publication date / 发布日期 · body
- `snippets/campaign` · Campaign window / 活动时段 · S3 H4 · D06 D07
- `snippets/cart-body` · Cart content / 购物车内容 · bag
- `sections/cart-drawer` · Cart drawer, Drawer apps / 购物车抽屉、抽屉应用 · bag
- `snippets/cart-lines` · Cart products / 购物车商品 · bag · D03 G10
- `snippets/cart-summary` · Order total / 订单合计 · bag · G02 G10
- `sections/cart` · Cart, Cart apps / 购物车、购物车应用 · bag
- `snippets/catalog` · Default shelf / 默认货架 · body
- `snippets/choices` · Variant picker / 规格选项 · S4
- `snippets/collection-tile` · Collection preview / 系列预览 · body
- `sections/collection-tiles` · Collection tiles / 系列图块 · H2 body · B03
- `sections/collection` · Collection / 商品系列 · L3 L4 L5 L6
- `sections/columns` · Equal columns / 等宽分栏 · body · B08
- `snippets/commerce-facts` · Store terms, Returns / 交易信息、退货 · H7 S6 bag · A02 G04 G05 G06
- `blocks/comparison` · Compare / 对比 · S8 H7 · E10
- `sections/contact` · Contact form / 联系表单 · body · A09
- `sections/content` · Custom content, page builder / 自定义内容、自定义排版 · body · B08
- `sections/coupon` · Coupon code / 优惠码 · H4 · A05 D07
- `sections/custom-liquid` · Custom Liquid / 自定义 Liquid · body
- `blocks/deadline` · Countdown to a real date / 真实活动倒计时 · H4 S3 · D06
- `blocks/delivery` · Delivery / 配送 · S6 · G04
- `snippets/divider` · Divider, section separator / 分隔线、分隔线 · footer
- `blocks/faq` · FAQs, Frequently asked questions / 常见问题 · S8 H7 L7 · F10
- `sections/featured-product` · Featured product / 推荐单品 · body S0 S5 · F01
- `sections/featured-products` · Featured products, product shelf / 精选商品、商品货架 · H3 H6 L6 bag
- `snippets/filters` · Filters, Clear filters / 筛选、清除筛选 · L3 · C03 C04
- `sections/footer` · Store footer, bottom links, Social profiles / 店铺页脚、底部链接、社交主页 · footer
- `snippets/gallery` · Gallery, View in your space / 图库、在你的空间中查看 · S0 · F02
- `sections/gift-finder` · Gift finder / 选礼助手 · H4 · B04 B07
- `blocks/group` · Group, row or stack / 组合、横排或纵排 · body
- `snippets/head` · Search and sharing / 搜索与分享 · layout
- `sections/header` · Store header, navigation, Customer account menu / 店铺页头、导航栏、客户账户菜单 · header
- `blocks/heading` · Heading, section title / 标题、小标题 · body
- `sections/hero` · Main banner, cover image / 主横幅、首屏大图 · H1 · B01 B02
- `snippets/icon` · Icon, symbol / 图标、符号 · header body card
- `blocks/image` · Image, photo / 图片、照片 · body
- `sections/list-collections` · Collections / 系列列表 · body
- `snippets/localization` · Country and language / 国家与语言 · header footer · A06
- `blocks/lookbook` · Shop the look / 选购场景商品 · H6 S8 · B09
- `snippets/mark` · Brand mark, logo detail / 品牌标记、品牌装饰 · header
- `snippets/measurements` · Measurement rows / 测量数据行 · S4 S8
- `snippets/message-fields` · Message fields / 留言字段 · body
- `snippets/navigation` · Main menu, Grouped menu / 主菜单、分组菜单 · header · A04 B05
- `blocks/newsletter` · Newsletter / 邮件订阅 · footer H7 · A10
- `snippets/no-results` · No matches / 无结果 · L6 · C10
- `blocks/origin` · Documented origin / 产地证明 · S6 S8 · E09
- `sections/page` · Page / 页面 · body
- `snippets/pagination` · Pagination / 分页 · L5
- `sections/password` · Password, Launch signup / 密码、开店订阅 · body
- `snippets/pickup` · Local pickup / 到店自提 · S6
- `sections/picture-text` · Picture beside text / 图文并排 · body · B08
- `snippets/placeholders` · Editor samples / 编辑器示意图 · body
- `sections/predictive-search` · Search suggestions / 搜索建议 · listing · C01
- `snippets/price` · Price, sale price / 价格、促销价 · card · D02
- `sections/product-details` · Product details / 商品详情 · S8
- `snippets/product-form` · Purchase form, Personalisation, Selling plans / 购买表单、定制文字、销售计划 · S4 S5 · D10 G01 G02
- `snippets/product-row` · Numbered product / 带序号商品 · H5 H6 S8
- `sections/product` · Product purchase, Share product / 商品购买、分享商品 · S0 S1 S2 S3 S4 S5 S6 · F01
- `blocks/promises` · Service promises / 服务承诺 · H7 S6 · G05
- `snippets/prose` · Rich text / 富文本 · body
- `snippets/purchase-offer` · Purchase offer / 购买优惠 · S3
- `snippets/purchase-view` · Product and purchase controls / 商品和购买控件 · S0 S1 S5
- `snippets/quantity-breaks` · Volume pricing / 数量折扣 · S3 · D03
- `snippets/quantity` · Quantity / 数量 · S5 bag · D03
- `snippets/quick-action` · Quick purchase / 快捷购买 · H1 card · C08 G01 B01
- `blocks/ranking` · Top five / 销量前五 · H5 · B06
- `snippets/rating` · Review score, review stars / 评分、评价星级 · S2 card · C07 E01
- `blocks/recently-viewed` · Recently viewed / 最近浏览 · L7 H7 · H01
- `snippets/recipient` · Gift recipient / 礼品卡收件人 · S4
- `sections/recommendations` · Product recommendations / 商品推荐 · S9 S10 · G07 G08
- `blocks/review-summary` · Review summary / 评价概览 · S7 · E01 E02
- `snippets/search-field` · Find products / 搜索商品 · header
- `sections/search` · Search results / 搜索结果 · L3 L4 L5 L6
- `snippets/section-layout` · Section spacing and width / 区段间距和宽度 · body
- `sections/services` · Delivery and returns / 配送与退货 · H7 · G05
- `sections/shortcuts` · Collection links / 系列快捷入口 · H2 · A04 B03 B05
- `snippets/signup` · Email signup / 邮件注册 · footer H7 · A10
- `blocks/size-guide` · Size guide / 尺码指南 · S4 S8
- `sections/slideshow` · Promotional slides / 手动轮播 · body H1
- `blocks/specs` · Specifications / 规格参数 · S8 · F09
- `blocks/steps` · How it works / 使用步骤 · S8 H4 L7 · F06
- `snippets/sticky-buy` · Mobile purchase / 手机购买栏 · S5 · G03
- `blocks/stock` · Low stock / 库存提醒 · S6 · C05
- `snippets/storefront` · Shop illustration / 店铺插画 · H1
- `snippets/story-copy` · Story and action / 图文和按钮 · body
- `snippets/swatch` · Option sample / 色样 · S4 card · F03
- `blocks/testimonial` · Customer voices / 顾客心声 · S7 H7 · E03
- `blocks/text` · Text, description / 文字、说明文案 · body
- `snippets/theme-media` · Theme artwork, default banner / 主题配图、默认横幅 · H1 body
- `snippets/theme-tokens` · Theme colours and sizing, primary colour, square corners, rounded corners, Larger text / 主题配色和尺寸、主色调、直角、圆角、放大文字 · layout
- `blocks/timeline` · Brand timeline / 品牌历程 · body
- `snippets/unit-price` · Unit price / 单位价格 · bag card S1 · C06
- `blocks/video` · Video demonstration / 视频演示 · S8 H6 · F07
- `blocks/viewers` · Current viewers / 实时浏览 · S6 · E08
<!-- END INDEX -->
