# 组件地图

由 `npm run map` 生成。请修改组件登记表和 Liquid 架构。[English](COMPONENT_MAP.md) · [状态](COMPONENT_STATUS.zh-CN.md) · [JSON](component-map.json) · [80](#modules)

直接采用商家说明的本店事实，修改后给出一项核对方法。仅在必要信息缺失或相互矛盾时提问，禁止编造依据。

## 按页面和位置查找

位置表示用途。添加前先检查父级和页面限制。星号表示可用于上下文合适的任意页面。

### 全站

- **announcement · 导航前** — [公告](#block-_announcement)
- **body · 正文** — [页面未找到](#section-404) · [主题区块](#section-_blocks) · [图文栏](#block-_column) · [品牌里程碑](#block-_milestone) · [推广幻灯片](#block-_slide) · [文章预览](#snippet-article-card) · [最新文章](#section-article-row) · [文章](#section-article) · [自定义 Liquid 区块](#block-custom-liquid) · [博客话题](#snippet-blog-topics) · [博客](#section-blog) · [按钮](#block-button) · [发布日期](#snippet-byline) · [默认货架](#snippet-catalog) · [系列预览](#snippet-collection-tile) · [系列图块](#section-collection-tiles) · [等宽分栏](#section-columns) · [联系表单](#section-contact) · [自定义内容](#section-content) · [自定义 Liquid](#section-custom-liquid) · [推荐单品](#section-featured-product) · [组合](#block-group) · [标题](#block-heading) · [图标](#snippet-icon) · [图片](#block-image) · [系列列表](#section-list-collections) · [留言字段](#snippet-message-fields) · [页面](#section-page) · [密码](#section-password) · [图文并排](#section-picture-text) · [编辑器示意图](#snippet-placeholders) · [富文本](#snippet-prose) · [区段间距和宽度](#snippet-section-layout) · [手动轮播](#section-slideshow) · [图文和按钮](#snippet-story-copy) · [文字](#block-text) · [主题配图](#snippet-theme-media) · [品牌历程](#block-timeline)
- **footer · 正文之后** — [页脚菜单](#block-_footer-menu) · [联系信息](#block-_footer-text) · [内置品牌资料](#snippet-brand-defaults) · [内置导航](#snippet-brand-navigation) · [分隔线](#snippet-divider) · [店铺页脚](#section-footer) · [国家与语言](#snippet-localization) · [邮件订阅](#block-newsletter) · [邮件注册](#snippet-signup)
- **header · 导航** — [内置品牌资料](#snippet-brand-defaults) · [内置导航](#snippet-brand-navigation) · [店铺页头](#section-header) · [图标](#snippet-icon) · [国家与语言](#snippet-localization) · [品牌标记](#snippet-mark) · [主菜单](#snippet-navigation) · [搜索商品](#snippet-search-field)
- **layout · 文档头部** — [内置品牌资料](#snippet-brand-defaults) · [搜索与分享](#snippet-head) · [主题配色和尺寸](#snippet-theme-tokens)

### 首页

- **H1 · 首页主视觉** — [主横幅](#section-hero) · [快捷购买](#snippet-quick-action) · [手动轮播](#section-slideshow) · [店铺插画](#snippet-storefront) · [主题配图](#snippet-theme-media)
- **H2 · 系列快捷入口** — [系列图块](#section-collection-tiles) · [系列快捷入口](#section-shortcuts)
- **H3 · 首组商品** — [精选商品](#section-featured-products)
- **H4 · 首组商品之后** — [选礼选项](#block-_answer) · [操作步骤](#block-_step) · [优惠码](#block-coupon) · [活动时段](#snippet-campaign) · [优惠码](#section-coupon) · [真实活动倒计时](#block-deadline) · [选礼助手](#section-gift-finder) · [使用步骤](#block-steps)
- **H5 · 有依据的排名** — [带序号商品](#snippet-product-row) · [销量前五](#block-ranking)
- **H6 · 第二组商品** — [精选商品](#section-featured-products) · [选购场景商品](#block-lookbook) · [带序号商品](#snippet-product-row) · [视频演示](#block-video)
- **H7 · 服务及首页后段** — [承诺](#block-_promise) · [问题与答案](#block-_question) · [前后对照](#block-before-after) · [交易信息](#snippet-commerce-facts) · [对比](#block-comparison) · [常见问题](#block-faq) · [邮件订阅](#block-newsletter) · [服务承诺](#block-promises) · [最近浏览](#block-recently-viewed) · [配送与退货](#section-services) · [邮件注册](#snippet-signup) · [顾客心声](#block-testimonial)

### 列表页

- **card · 商品卡片** — [商品卡片](#block-_product-card) · [商品标签](#snippet-badge) · [图标](#snippet-icon) · [价格](#snippet-price) · [快捷购买](#snippet-quick-action) · [评分](#snippet-rating) · [色样](#snippet-swatch) · [单位价格](#snippet-unit-price)
- **L3 · 筛选** — [商品系列](#section-collection) · [筛选](#snippet-filters) · [搜索结果](#section-search)
- **L4 · 商品列表** — [商品系列](#section-collection) · [搜索结果](#section-search)
- **L5 · 分页** — [商品系列](#section-collection) · [分页](#snippet-pagination) · [搜索结果](#section-search)
- **L6 · 无结果引导** — [商品系列](#section-collection) · [精选商品](#section-featured-products) · [无结果](#snippet-no-results) · [搜索结果](#section-search)
- **L7 · 列表之后** — [问题与答案](#block-_question) · [操作步骤](#block-_step) · [常见问题](#block-faq) · [最近浏览](#block-recently-viewed) · [使用步骤](#block-steps)
- **listing · 浏览与搜索** — [搜索建议](#section-predictive-search)

### 商品页

- **S0 · 商品媒体** — [推荐单品](#section-featured-product) · [图库](#snippet-gallery) · [商品购买](#section-product) · [商品和购买控件](#snippet-purchase-view)
- **S1 · 商品与价格** — [商品购买](#section-product) · [商品和购买控件](#snippet-purchase-view) · [单位价格](#snippet-unit-price)
- **S2 · 证据** — [商品购买](#section-product) · [评分](#snippet-rating)
- **S3 · 唯一主优惠** — [主要优惠](#block-_offer) · [优惠码](#block-coupon) · [活动时段](#snippet-campaign) · [真实活动倒计时](#block-deadline) · [商品购买](#section-product) · [购买优惠](#snippet-purchase-offer) · [数量折扣](#snippet-quantity-breaks)
- **S4 · 选规格** — [规格选项](#snippet-choices) · [测量数据行](#snippet-measurements) · [购买表单](#snippet-product-form) · [商品购买](#section-product) · [礼品卡收件人](#snippet-recipient) · [尺码指南](#block-size-guide) · [色样](#snippet-swatch)
- **S5 · 购买** — [加入购物车](#snippet-buy-button) · [推荐单品](#section-featured-product) · [购买表单](#snippet-product-form) · [商品购买](#section-product) · [商品和购买控件](#snippet-purchase-view) · [数量](#snippet-quantity) · [手机购买栏](#snippet-sticky-buy)
- **S6 · 履约** — [承诺](#block-_promise) · [交易信息](#snippet-commerce-facts) · [配送](#block-delivery) · [产地证明](#block-origin) · [到店自提](#snippet-pickup) · [商品购买](#section-product) · [服务承诺](#block-promises) · [库存提醒](#block-stock) · [实时浏览](#block-viewers)
- **S7 · 评价** — [评价概览](#block-review-summary) · [顾客心声](#block-testimonial)
- **S8 · 购买后的详情** — [常见问题](#block-_faq) · [问题与答案](#block-_question) · [操作步骤](#block-_step) · [前后对照](#block-before-after) · [包装清单](#block-box-contents) · [对比](#block-comparison) · [常见问题](#block-faq) · [选购场景商品](#block-lookbook) · [测量数据行](#snippet-measurements) · [产地证明](#block-origin) · [商品详情](#section-product-details) · [带序号商品](#snippet-product-row) · [尺码指南](#block-size-guide) · [规格参数](#block-specs) · [使用步骤](#block-steps) · [视频演示](#block-video)
- **S9 · 搭配** — [关联商品](#snippet-add-ons) · [商品推荐](#section-recommendations)
- **S10 · 替代品** — [关联商品](#snippet-add-ons) · [商品推荐](#section-recommendations)

### 购物车

- **bag · 购物车与抽屉** — [购物车包邮进度条](#block-_free-shipping) · [关联商品](#snippet-add-ons) · [购物车内容](#snippet-cart-body) · [购物车抽屉](#section-cart-drawer) · [购物车商品](#snippet-cart-lines) · [订单合计](#snippet-cart-summary) · [购物车](#section-cart) · [交易信息](#snippet-commerce-facts) · [精选商品](#section-featured-products) · [数量](#snippet-quantity) · [单位价格](#snippet-unit-price)

### 模板限制

- `*` — [公告](#block-_announcement) · [选礼选项](#block-_answer) · [主题区块](#section-_blocks) · [图文栏](#block-_column) · [页脚菜单](#block-_footer-menu) · [联系信息](#block-_footer-text) · [购物车包邮进度条](#block-_free-shipping) · [品牌里程碑](#block-_milestone) · [商品卡片](#block-_product-card) · [承诺](#block-_promise) · [问题与答案](#block-_question) · [推广幻灯片](#block-_slide) · [操作步骤](#block-_step) · [关联商品](#snippet-add-ons) · [文章预览](#snippet-article-card) · [最新文章](#section-article-row) · [商品标签](#snippet-badge) · [前后对照](#block-before-after) · [优惠码](#block-coupon) · [自定义 Liquid 区块](#block-custom-liquid) · [内置品牌资料](#snippet-brand-defaults) · [内置导航](#snippet-brand-navigation) · [按钮](#block-button) · [加入购物车](#snippet-buy-button) · [发布日期](#snippet-byline) · [活动时段](#snippet-campaign) · [购物车内容](#snippet-cart-body) · [购物车抽屉](#section-cart-drawer) · [购物车商品](#snippet-cart-lines) · [订单合计](#snippet-cart-summary) · [默认货架](#snippet-catalog) · [规格选项](#snippet-choices) · [系列预览](#snippet-collection-tile) · [系列图块](#section-collection-tiles) · [等宽分栏](#section-columns) · [交易信息](#snippet-commerce-facts) · [对比](#block-comparison) · [联系表单](#section-contact) · [自定义内容](#section-content) · [优惠码](#section-coupon) · [自定义 Liquid](#section-custom-liquid) · [真实活动倒计时](#block-deadline) · [分隔线](#snippet-divider) · [常见问题](#block-faq) · [推荐单品](#section-featured-product) · [精选商品](#section-featured-products) · [筛选](#snippet-filters) · [店铺页脚](#section-footer) · [图库](#snippet-gallery) · [选礼助手](#section-gift-finder) · [组合](#block-group) · [搜索与分享](#snippet-head) · [店铺页头](#section-header) · [标题](#block-heading) · [图标](#snippet-icon) · [图片](#block-image) · [国家与语言](#snippet-localization) · [选购场景商品](#block-lookbook) · [品牌标记](#snippet-mark) · [测量数据行](#snippet-measurements) · [留言字段](#snippet-message-fields) · [主菜单](#snippet-navigation) · [邮件订阅](#block-newsletter) · [无结果](#snippet-no-results) · [分页](#snippet-pagination) · [到店自提](#snippet-pickup) · [图文并排](#section-picture-text) · [编辑器示意图](#snippet-placeholders) · [价格](#snippet-price) · [购买表单](#snippet-product-form) · [带序号商品](#snippet-product-row) · [服务承诺](#block-promises) · [富文本](#snippet-prose) · [购买优惠](#snippet-purchase-offer) · [商品和购买控件](#snippet-purchase-view) · [数量折扣](#snippet-quantity-breaks) · [数量](#snippet-quantity) · [快捷购买](#snippet-quick-action) · [销量前五](#block-ranking) · [评分](#snippet-rating) · [最近浏览](#block-recently-viewed) · [礼品卡收件人](#snippet-recipient) · [搜索商品](#snippet-search-field) · [区段间距和宽度](#snippet-section-layout) · [配送与退货](#section-services) · [系列快捷入口](#section-shortcuts) · [邮件注册](#snippet-signup) · [尺码指南](#block-size-guide) · [手动轮播](#section-slideshow) · [使用步骤](#block-steps) · [手机购买栏](#snippet-sticky-buy) · [店铺插画](#snippet-storefront) · [图文和按钮](#snippet-story-copy) · [色样](#snippet-swatch) · [顾客心声](#block-testimonial) · [文字](#block-text) · [主题配色和尺寸](#snippet-theme-tokens) · [品牌历程](#block-timeline) · [单位价格](#snippet-unit-price) · [视频演示](#block-video)
- `404` — [页面未找到](#section-404)
- `article` — [文章](#section-article) · [博客话题](#snippet-blog-topics)
- `blog` — [博客话题](#snippet-blog-topics) · [博客](#section-blog)
- `cart` — [购物车](#section-cart)
- `collection` — [商品系列](#section-collection)
- `index` — [主横幅](#section-hero) · [主题配图](#snippet-theme-media)
- `list-collections` — [系列列表](#section-list-collections)
- `page` — [主横幅](#section-hero) · [页面](#section-page)
- `password` — [密码](#section-password)
- `product` — [常见问题](#block-_faq) · [主要优惠](#block-_offer) · [包装清单](#block-box-contents) · [配送](#block-delivery) · [产地证明](#block-origin) · [商品详情](#section-product-details) · [商品购买](#section-product) · [商品推荐](#section-recommendations) · [评价概览](#block-review-summary) · [规格参数](#block-specs) · [库存提醒](#block-stock) · [实时浏览](#block-viewers)
- `search` — [搜索建议](#section-predictive-search) · [搜索结果](#section-search)

## 按商家的说法查找

- [按钮](#block-button) · `block/button` · Button · call to action
- [包邮进度](#block-_free-shipping) · `block/_free-shipping` · Free shipping progress bar · Free shipping progress · Free shipping bar
- [包邮门槛](#block-_free-shipping) · `block/_free-shipping` · Free shipping progress bar · Free shipping progress · Free shipping bar
- [包装清单](#block-box-contents) · `block/box-contents` · In the box
- [编辑器示意图](#snippet-placeholders) · `snippet/placeholders` · Editor samples
- [标题](#block-heading) · `block/heading` · Heading · section title
- [博客](#section-blog) · `section/blog` · Blog
- [博客话题](#snippet-blog-topics) · `snippet/blog-topics` · Blog topics
- [操作步骤](#block-_step) · `block/_step` · Instruction step
- [测量数据行](#snippet-measurements) · `snippet/measurements` · Measurement rows
- [产地证明](#block-origin) · `block/origin` · Documented origin
- [常见问题](#block-_faq) · `block/_faq` · Question and answer
- [常见问题](#block-faq) · `block/faq` · FAQs · Frequently asked questions
- [承诺](#block-_promise) · `block/_promise` · Promise
- [尺码指南](#block-size-guide) · `block/size-guide` · Size guide
- [抽屉应用](#section-cart-drawer) · `section/cart-drawer` · Cart drawer · Drawer apps
- [促销价](#snippet-price) · `snippet/price` · Price · sale price
- [促销角标](#snippet-badge) · `snippet/badge` · Product label · sale label
- [带序号商品](#snippet-product-row) · `snippet/product-row` · Numbered product
- [单位价格](#snippet-unit-price) · `snippet/unit-price` · Unit price
- [导航栏](#section-header) · `section/header` · Store header · navigation · Customer account menu
- [到店自提](#snippet-pickup) · `snippet/pickup` · Local pickup
- [等宽分栏](#section-columns) · `section/columns` · Equal columns
- [底部链接](#section-footer) · `section/footer` · Store footer · bottom links · Social profiles
- [店铺插画](#snippet-storefront) · `snippet/storefront` · Shop illustration
- [店铺页脚](#section-footer) · `section/footer` · Store footer · bottom links · Social profiles
- [店铺页头](#section-header) · `section/header` · Store header · navigation · Customer account menu
- [订单合计](#snippet-cart-summary) · `snippet/cart-summary` · Order total
- [定制文字](#snippet-product-form) · `snippet/product-form` · Purchase form · Personalisation · Selling plans
- [对比](#block-comparison) · `block/comparison` · Compare
- [发布日期](#snippet-byline) · `snippet/byline` · Publication date
- [放大文字](#snippet-theme-tokens) · `snippet/theme-tokens` · Theme colours and sizing · primary colour · square corners · rounded corners · Larger text
- [分隔线](#snippet-divider) · `snippet/divider` · Divider · section separator
- [分隔线](#snippet-divider) · `snippet/divider` · Divider · section separator
- [分享商品](#section-product) · `section/product` · Product purchase · Share product
- [分页](#snippet-pagination) · `snippet/pagination` · Pagination
- [分组菜单](#snippet-navigation) · `snippet/navigation` · Main menu · Grouped menu
- [服务承诺](#block-promises) · `block/promises` · Service promises
- [符号](#snippet-icon) · `snippet/icon` · Icon · symbol
- [富文本](#snippet-prose) · `snippet/prose` · Rich text
- [公告](#block-_announcement) · `block/_announcement` · Announcement · notice bar
- [公告条](#block-_announcement) · `block/_announcement` · Announcement · notice bar
- [购买表单](#snippet-product-form) · `snippet/product-form` · Purchase form · Personalisation · Selling plans
- [购买优惠](#snippet-purchase-offer) · `snippet/purchase-offer` · Purchase offer
- [购物车](#section-cart) · `section/cart` · Cart · Cart apps
- [购物车包邮进度条](#block-_free-shipping) · `block/_free-shipping` · Free shipping progress bar · Free shipping progress · Free shipping bar
- [购物车抽屉](#section-cart-drawer) · `section/cart-drawer` · Cart drawer · Drawer apps
- [购物车内容](#snippet-cart-body) · `snippet/cart-body` · Cart content
- [购物车商品](#snippet-cart-lines) · `snippet/cart-lines` · Cart products
- [购物车应用](#section-cart) · `section/cart` · Cart · Cart apps
- [顾客心声](#block-testimonial) · `block/testimonial` · Customer voices
- [关联商品](#snippet-add-ons) · `snippet/add-ons` · Related items
- [规格参数](#block-specs) · `block/specs` · Specifications
- [规格选项](#snippet-choices) · `snippet/choices` · Variant picker
- [国家与语言](#snippet-localization) · `snippet/localization` · Country and language
- [横排或纵排](#block-group) · `block/group` · Group · row or stack
- [活动时段](#snippet-campaign) · `snippet/campaign` · Campaign window
- [加入购物车](#snippet-buy-button) · `snippet/buy-button` · Add to cart
- [价格](#snippet-price) · `snippet/price` · Price · sale price
- [交易信息](#snippet-commerce-facts) · `snippet/commerce-facts` · Store terms · Returns
- [精选商品](#section-featured-products) · `section/featured-products` · Featured products · product shelf
- [卡片规格](#block-_product-card) · `block/_product-card` · Product card · product tile · Card measurements
- [开店订阅](#section-password) · `section/password` · Password · Launch signup
- [客户账户菜单](#section-header) · `section/header` · Store header · navigation · Customer account menu
- [库存提醒](#block-stock) · `block/stock` · Low stock
- [快捷购买](#snippet-quick-action) · `snippet/quick-action` · Quick purchase
- [礼品卡收件人](#snippet-recipient) · `snippet/recipient` · Gift recipient
- [联系表单](#section-contact) · `section/contact` · Contact form
- [联系信息](#block-_footer-text) · `block/_footer-text` · Contact information
- [留言字段](#snippet-message-fields) · `snippet/message-fields` · Message fields
- [密码](#section-password) · `section/password` · Password · Launch signup
- [默认横幅](#snippet-theme-media) · `snippet/theme-media` · Theme artwork · default banner
- [默认货架](#snippet-catalog) · `snippet/catalog` · Default shelf
- [内置导航](#snippet-brand-navigation) · `snippet/brand-navigation` · Bundled navigation
- [内置品牌资料](#snippet-brand-defaults) · `snippet/brand-defaults` · Bundled identity
- [配送](#block-delivery) · `block/delivery` · Delivery
- [配送与退货](#section-services) · `section/services` · Delivery and returns
- [品牌标记](#snippet-mark) · `snippet/mark` · Brand mark · logo detail
- [品牌里程碑](#block-_milestone) · `block/_milestone` · Brand milestone
- [品牌历程](#block-timeline) · `block/timeline` · Brand timeline
- [品牌装饰](#snippet-mark) · `snippet/mark` · Brand mark · logo detail
- [评分](#snippet-rating) · `snippet/rating` · Review score · review stars
- [评价概览](#block-review-summary) · `block/review-summary` · Review summary
- [评价星级](#snippet-rating) · `snippet/rating` · Review score · review stars
- [前后对照](#block-before-after) · `block/before-after` · Before and after
- [清除筛选](#snippet-filters) · `snippet/filters` · Filters · Clear filters
- [区段间距和宽度](#snippet-section-layout) · `snippet/section-layout` · Section spacing and width
- [色样](#snippet-swatch) · `snippet/swatch` · Option sample
- [筛选](#snippet-filters) · `snippet/filters` · Filters · Clear filters
- [商品标签](#snippet-badge) · `snippet/badge` · Product label · sale label
- [商品格](#block-_product-card) · `block/_product-card` · Product card · product tile · Card measurements
- [商品购买](#section-product) · `section/product` · Product purchase · Share product
- [商品和购买控件](#snippet-purchase-view) · `snippet/purchase-view` · Product and purchase controls
- [商品货架](#section-featured-products) · `section/featured-products` · Featured products · product shelf
- [商品卡片](#block-_product-card) · `block/_product-card` · Product card · product tile · Card measurements
- [商品推荐](#section-recommendations) · `section/recommendations` · Product recommendations
- [商品系列](#section-collection) · `section/collection` · Collection
- [商品详情](#section-product-details) · `section/product-details` · Product details
- [社交主页](#section-footer) · `section/footer` · Store footer · bottom links · Social profiles
- [生成的区块](#section-_blocks) · `section/_blocks` · Theme blocks · generated section
- [实时浏览](#block-viewers) · `block/viewers` · Current viewers
- [使用步骤](#block-steps) · `block/steps` · How it works
- [视频演示](#block-video) · `block/video` · Video demonstration
- [手动轮播](#section-slideshow) · `section/slideshow` · Promotional slides
- [手机购买栏](#snippet-sticky-buy) · `snippet/sticky-buy` · Mobile purchase
- [首屏大图](#section-hero) · `section/hero` · Main banner · cover image
- [数量](#snippet-quantity) · `snippet/quantity` · Quantity
- [数量折扣](#snippet-quantity-breaks) · `snippet/quantity-breaks` · Volume pricing
- [说明文案](#block-text) · `block/text` · Text · description
- [搜索建议](#section-predictive-search) · `section/predictive-search` · Search suggestions
- [搜索结果](#section-search) · `section/search` · Search results
- [搜索商品](#snippet-search-field) · `snippet/search-field` · Find products
- [搜索与分享](#snippet-head) · `snippet/head` · Search and sharing
- [图标](#snippet-icon) · `snippet/icon` · Icon · symbol
- [图库](#snippet-gallery) · `snippet/gallery` · Gallery · View in your space
- [图片](#block-image) · `block/image` · Image · photo
- [图文并排](#section-picture-text) · `section/picture-text` · Picture beside text
- [图文和按钮](#snippet-story-copy) · `snippet/story-copy` · Story and action
- [图文栏](#block-_column) · `block/_column` · Column
- [推广幻灯片](#block-_slide) · `block/_slide` · Promotion slide
- [推荐单品](#section-featured-product) · `section/featured-product` · Featured product
- [退货](#snippet-commerce-facts) · `snippet/commerce-facts` · Store terms · Returns
- [文章](#section-article) · `section/article` · Article
- [文章预览](#snippet-article-card) · `snippet/article-card` · Article preview
- [文字](#block-text) · `block/text` · Text · description
- [问题与答案](#block-_question) · `block/_question` · Question and answer
- [无结果](#snippet-no-results) · `snippet/no-results` · No matches
- [系列快捷入口](#section-shortcuts) · `section/shortcuts` · Collection links
- [系列列表](#section-list-collections) · `section/list-collections` · Collections
- [系列图块](#section-collection-tiles) · `section/collection-tiles` · Collection tiles
- [系列预览](#snippet-collection-tile) · `snippet/collection-tile` · Collection preview
- [销量前五](#block-ranking) · `block/ranking` · Top five
- [销售计划](#snippet-product-form) · `snippet/product-form` · Purchase form · Personalisation · Selling plans
- [小标题](#block-heading) · `block/heading` · Heading · section title
- [行动按钮](#block-button) · `block/button` · Button · call to action
- [选购场景商品](#block-lookbook) · `block/lookbook` · Shop the look
- [选礼选项](#block-_answer) · `block/_answer` · Gift choice
- [选礼助手](#section-gift-finder) · `section/gift-finder` · Gift finder
- [页脚菜单](#block-_footer-menu) · `block/_footer-menu` · Footer menu
- [页面](#section-page) · `section/page` · Page
- [页面未找到](#section-404) · `section/404` · Page not found
- [优惠码](#block-coupon) · `block/coupon` · Coupon
- [优惠码](#section-coupon) · `section/coupon` · Coupon code
- [邮件订阅](#block-newsletter) · `block/newsletter` · Newsletter
- [邮件注册](#snippet-signup) · `snippet/signup` · Email signup
- [圆角](#snippet-theme-tokens) · `snippet/theme-tokens` · Theme colours and sizing · primary colour · square corners · rounded corners · Larger text
- [在你的空间中查看](#snippet-gallery) · `snippet/gallery` · Gallery · View in your space
- [照片](#block-image) · `block/image` · Image · photo
- [真实活动倒计时](#block-deadline) · `block/deadline` · Countdown to a real date
- [直角](#snippet-theme-tokens) · `snippet/theme-tokens` · Theme colours and sizing · primary colour · square corners · rounded corners · Larger text
- [主菜单](#snippet-navigation) · `snippet/navigation` · Main menu · Grouped menu
- [主横幅](#section-hero) · `section/hero` · Main banner · cover image
- [主色调](#snippet-theme-tokens) · `snippet/theme-tokens` · Theme colours and sizing · primary colour · square corners · rounded corners · Larger text
- [主题配色和尺寸](#snippet-theme-tokens) · `snippet/theme-tokens` · Theme colours and sizing · primary colour · square corners · rounded corners · Larger text
- [主题配图](#snippet-theme-media) · `snippet/theme-media` · Theme artwork · default banner
- [主题区块](#section-_blocks) · `section/_blocks` · Theme blocks · generated section
- [主要优惠](#block-_offer) · `block/_offer` · Primary offer
- [自定义 Liquid](#section-custom-liquid) · `section/custom-liquid` · Custom Liquid
- [自定义 Liquid 区块](#block-custom-liquid) · `block/custom-liquid` · Custom Liquid block
- [自定义内容](#section-content) · `section/content` · Custom content · page builder
- [自定义排版](#section-content) · `section/content` · Custom content · page builder
- [组合](#block-group) · `block/group` · Group · row or stack
- [最近浏览](#block-recently-viewed) · `block/recently-viewed` · Recently viewed
- [最新文章](#section-article-row) · `section/article-row` · Latest articles

<a id="modules"></a>

## 营销需求覆盖

| 编号 | 需求 | 状态 | 组件或依赖 | 依据 |
| --- | --- | --- | --- | --- |
| A01 | 单条公告 | 已实现 | [公告](#block-_announcement) | 当前市场只说一件事，没内容就收起。 |
| A02 | 包邮条件 | 复用 | [交易信息](#snippet-commerce-facts) | 直接采用商家提供的店铺币种门槛，注明已给出的限制。 |
| A03 | 限期活动入口 | 待开发 | 菜单项、系列、截止时刻与备用链接 | 指向有效系列，设定截止时间，到期恢复原菜单。 |
| A04 | 节日礼物导航 | 复用 | [主菜单](#snippet-navigation) · [系列快捷入口](#section-shortcuts) | 按场合选有货系列，节后换回常规分类。 |
| A05 | 首单优惠 | 复用 | [优惠码](#block-coupon) · [优惠码](#section-coupon) | 讲清资格和优惠码，确认新客身份后才能写“你可用”。 |
| A06 | 地区服务 | 已实现 | [国家与语言](#snippet-localization) | 提供可选地区和语言，另查实际配送范围。 |
| A07 | 渠道欢迎语 | 应用 | 验证过的活动归因和落地页文案 | 核对活动来源与落地商品，保留原品名和价格。 |
| A08 | 会员权益入口 | 应用 | 登录会员等级和有效权益 | 用有效权益条款，个人待遇由会员系统确认。 |
| A09 | 帮助与客服 | 复用 | [联系信息](#block-_footer-text) · [联系表单](#section-contact) | 列真实渠道和服务时间，离线时可留言。 |
| A10 | 邮件订阅 | 已实现 | [邮件订阅](#block-newsletter) · [邮件注册](#snippet-signup) | 写清内容和退订方式，主动订阅，另由邮件服务发送。 |
| B01 | 可购主推 | 已实现 | [主横幅](#section-hero) · [快捷购买](#snippet-quick-action) | 主推一件有货商品或一个系列，规格明确才可直接加购。 |
| B02 | 场景图文 | 复用 | [主横幅](#section-hero) | 用获准的实景图对应实际商品，与主推共用按钮。 |
| B03 | 分类捷径 | 已实现 | [系列图块](#section-collection-tiles) · [系列快捷入口](#section-shortcuts) | 优先使用指定菜单或系列。商品页自动读取真实所属系列，可添加系列总览入口。 |
| B04 | 按用途选购 | 复用 | [选礼助手](#section-gift-finder) | 每种用途对应一个系列或筛选条件，先放三个常用项。 |
| B05 | 按预算选购 | 复用 | [主菜单](#snippet-navigation) · [系列快捷入口](#section-shortcuts) ·  | 按当地可售价格筛选，实测边界，分清“低于”和“不超过”。 |
| B06 | 热卖前五 | 已实现 | [销量前五](#block-ranking) | 按同一市场、同一时段的净销量排序，不足五件就少列。 |
| B07 | 选购问答 | 已实现 | [选礼助手](#section-gift-finder) | 最多给三个有去处的答案，可以跳过和返回。 |
| B08 | 选购指南 | 复用 | [最新文章](#section-article-row) · [等宽分栏](#section-columns) · [自定义内容](#section-content) · [图文并排](#section-picture-text) | 用审核过的选购建议，保留商品直达链接。 |
| B09 | 按场景搭配购 | 已实现 | [选购场景商品](#block-lookbook) | 热点对应商品和各自售价，只加顾客勾选的项目。 |
| B10 | 新到货架 | 待开发 | 首次可售日期及展示周期 | 按首次上架时间、上新期限和库存展示，过期撤标。 |
| C01 | 搜索建议 | 已实现 | [搜索建议](#section-predictive-search) | 先展示商品，可继续展示搜索词、系列、文章和页面。建议失败仍能提交原词。 |
| C02 | 热门搜索词 | 应用 | 已审核的匿名词频和统计周期 | 只用经审核的匿名汇总，回退到分类时改用分类标题。 |
| C03 | 分类筛选 | 已实现 | [筛选](#snippet-filters) | 使用平台返回的数量、样本和移除链接。清除筛选时保留搜索词和排序。 |
| C04 | 一键筛选 | 复用 | [筛选](#snippet-filters) | 每次加一个可撤销条件，清除时保留搜索词。 |
| C05 | 状态角标 | 已实现 | [商品标签](#snippet-badge) · [库存提醒](#block-stock) | 看当前商品的真实状态，只放一个角标，避开主体。 |
| C06 | 单位价与件数 | 已实现 | [单位价格](#snippet-unit-price) | 核实件数和计量单位，无法比较就不列单位价。 |
| C07 | 卡片评分 | 复用 | [评分](#snippet-rating) | 同一商品的评分、量表和条数齐全才显示。 |
| C08 | 快速加购 | 已实现 | [商品卡片](#block-_product-card) · [快捷购买](#snippet-quick-action) | 仅有一个规格且无需其他输入才直接加购，其他情况先选款。 |
| C09 | 比较栏 | 待开发 | 相同分类、规格数据与单位换算 | 手机先比两款，同类同单位，可移除。 |
| C10 | 无结果引导 | 已实现 | [无结果](#snippet-no-results) | 保留原词，提供重置入口，备选商品单列。 |
| D01 | 优惠摘要 | 已实现 | [主要优惠](#block-_offer) | 说清适用款、条件和在哪一步结算。 |
| D02 | 比较价和节省额 | 已实现 | [价格](#snippet-price) | 用同款、同币种且确有依据的较高比较价。 |
| D03 | 数量阶梯 | 已实现 | [主要优惠](#block-_offer) · [购物车商品](#snippet-cart-lines) · [数量折扣](#snippet-quantity-breaks) · [数量](#snippet-quantity) | 按已有档位列件数、单价和总价，核对购买计划与累计口径。 |
| D04 | 买赠 | 应用 | 赠品规格库存和已验证折扣规则 | 核对赠品款式、库存、资格、领取步骤和退货条件。 |
| D05 | 最低价商品优惠 | 应用 | 合格商品行和 Shopify 折扣分摊 | 列清范围，只有最低价一件享受优惠，减免看实际分摊。 |
| D06 | 活动截止 | 已实现 | [活动时段](#snippet-campaign) · [真实活动倒计时](#block-deadline) | 填写标题及带时区偏移的真实截止时刻，到期收起。 |
| D07 | 复制优惠码 | 已实现 | [主要优惠](#block-_offer) · [优惠码](#block-coupon) · [活动时段](#snippet-campaign) · [优惠码](#section-coupon) | 展示优惠码及优惠标题或适用条件，只反馈是否复制成功。 |
| D08 | 固定套装 | 应用 | 组合规格、组件比例及库存同步 | 读取可售套装，逐项核对组成、数量、售价和库存。 |
| D09 | 自选套装 | 应用 | 可选规格、数量、校验与定价服务 | 套装服务提供可选规格和数量，选齐并校验后再提交。 |
| D10 | 定期配送 | 复用 | [购买表单](#snippet-product-form) ·  | 列计划、周期、续费价和取消方式，支持单买就保留单买。 |
| E01 | 评分摘要 | 已实现 | [评分](#snippet-rating) · [评价概览](#block-review-summary) | 只用本商品评分和条数，有评价正文才加链接。 |
| E02 | 星级分布 | 已实现 | [评价概览](#block-review-summary) | 五档与总数、均分对得上才画图，冲突时只留可信摘要。 |
| E03 | 图文评价 | 应用 | [顾客心声](#block-testimonial) · 含商品、日期及图片授权的已审核评价 | 评价要有使用许可、规格和日期，保留负面意见。 |
| E04 | 买家图墙 | 应用 | 可撤销授权及关联商品的图片 | 授权照片对应到商品，撤回授权就下架。 |
| E05 | 评价要点 | 应用 | 评价样本、平衡摘要及原文链接 | 能追到原评论、时段和样本，优缺点一起说。 |
| E06 | 商家回复 | 应用 | 按已审核评价 ID 关联公开回复 | 公开回复跟原评价对应，去掉私人信息。 |
| E07 | 实际销量 | 应用 | 按商品、时段、国家扣除退货后的净件数 | 交代商品范围、市场、净销量单位和统计时段。 |
| E08 | 实时浏览 | 已实现 | [实时浏览](#block-viewers) | 按商品读取去重活跃数据，过期或为零就收起。 |
| E09 | 产地与认证 | 已实现 | [产地证明](#block-origin) ·  | 逐项核对凭证和有效范围，分开写包装与商品本身。 |
| E10 | 品牌比较 | 已实现 | [对比](#block-comparison) | 写明比较对象、统一口径、来源和日期，没证据的行删去。 |
| F01 | 关键规格 | 复用 | [商品卡片](#block-_product-card) · [推荐单品](#section-featured-product) · [商品购买](#section-product) | 首项填最关键的实测规格。对比和简洁卡片在一行内最多展示三项带单位的短数值。 |
| F02 | 实物尺度图 | 复用 | [图库](#snippet-gallery) | 用尺寸已知的参照物，另用文字标明尺寸。 |
| F03 | 色卡与试色 | 已实现 | [色样](#snippet-swatch) | 色样、选中的颜色名称和款式照片同步。 |
| F04 | 适配检查 | 待开发 | 型号、协议及例外表 | 查型号、协议和例外清单，缺资料就写未知。 |
| F05 | 前后效果对照 | 已实现 | [前后对照](#block-before-after) | 核对拍摄条件、来源、日期及使用时长。 |
| F06 | 使用步骤 | 已实现 | [使用步骤](#block-steps) | 步骤和注意事项须经审核，静音也能看懂。 |
| F07 | 短视频演示 | 已实现 | [视频演示](#block-video) | 使用获准且带字幕的视频，封面可选，点击才播放。 |
| F08 | 包装清单 | 已实现 | [包装清单](#block-box-contents) | 逐项列发货内容和件数，标明另售道具。 |
| F09 | 规格对照表 | 已实现 | [规格参数](#block-specs) | 同一属性用同一单位，缺项写未提供。 |
| F10 | 常见问题 | 已实现 | [常见问题](#block-_faq) · [常见问题](#block-faq) | 据有效政策回答，影响购买的限制提前说明。 |
| G01 | 主加购按钮 | 已实现 | [购买表单](#snippet-product-form) · [快捷购买](#snippet-quick-action) | 按所选款式和数量提交一次，收到确认才报成功。 |
| G02 | 快捷结账 | 复用 | [订单合计](#snippet-cart-summary) · [购买表单](#snippet-product-form) | 选择完整才展示可用支付入口，主次分明。 |
| G03 | 吸底购买栏 | 已实现 | [手机购买栏](#snippet-sticky-buy) | 与原按钮共用表单，避开原按钮、键盘和页脚。 |
| G04 | 预计送达 | 复用 | [交易信息](#snippet-commerce-facts) · [配送](#block-delivery) ·  | 采用商家说明的配送时效或链接配送政策。计算送达日期需物流服务提供数据。 |
| G05 | 服务与退换 | 已实现 | [交易信息](#snippet-commerce-facts) · [服务承诺](#block-promises) · [配送与退货](#section-services) | 商品页和服务栏共用商家给出的退货和配送条款，服务栏最多显示四项。 |
| G06 | 包邮进度 | 已实现 | [购物车包邮进度条](#block-_free-shipping) · [交易信息](#snippet-commerce-facts) | 按商家给出的金额设置 free_shipping。两处购物车均按店铺币种的当前合计计算。 |
| G07 | 搭配加购 | 已实现 | [关联商品](#snippet-add-ons) · [商品推荐](#section-recommendations) | 只推车内没有、适配且有货的一两件，顾客主动加购。 |
| G08 | 同类替代 | 已实现 | [关联商品](#snippet-add-ons) · [商品推荐](#section-recommendations) | 说明有货替代款的差异，购物车里不推替代。 |
| G09 | 附加服务 | 应用 | 服务规格、商品行关联及移除规则 | 礼品包装或保障服务须写清价格和条件，顾客主动选择后才添加，可移除。 |
| G10 | 减免明细 | 已实现 | [购物车商品](#snippet-cart-lines) · [订单合计](#snippet-cart-summary) | 按确认结果列行级和整车减免、币种和合计，避免重复扣减。 |
| H01 | 最近浏览 | 已实现 | [最近浏览](#block-recently-viewed) ·  | 只用获准保留的记录，提供清空入口。 |
| H02 | 收藏清单 | 待开发 | 商品 ID、本地许可、清除与恢复控件 | 经允许保存商品标识，缺货时保留原选择。 |
| H03 | 到货通知 | 应用 | 规格补货事件、订阅与退订服务 | 针对指定款式和渠道单独征得通知许可。 |
| H04 | 降价提醒 | 应用 | 规格价格历史、授权与发送频率 | 按真实价格变化通知，先授权，可取消，限频次。 |
| H05 | 补货提醒 | 结账后 | 订单日期、使用周期与可取消定时服务 | 提醒服务依购买日期、消耗周期和授权发送，不扣款。 |
| H06 | 积分预估 | 应用 | 会员账本及合格小计接口 | 会员服务提供规则和合格金额，注明预估。 |
| H07 | 购后搭配 | 结账后 | 感谢页扩展位置和独立可购链接 | 通过扩展提供单独确认的选择，不能悄悄改原订单。 |
| H08 | 再次购买 | 结账后 | 已登录订单与当前规格 | 核对历史规格和当前价格、库存，变价或缺货先说明。 |
| H09 | 推荐奖励 | 结账后 | 推荐 ID、核实转化和奖励账本 | 由推荐服务核对奖励条款与资格，顾客主动分享。 |
| H10 | 评价邀请 | 结账后 | 送达事件、许可及中立邀请 | 评价或邮件服务按送达事件和许可邀请，任何评分都接受。 |

## 组件约定

<a id="section-404"></a>

### 页面未找到

[`sections/404.liquid`](../core/theme/sections/404.liquid) · 为失效地址提供下一步入口

- **页面与位置** — `404` · body
- **父级** — `404`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select)
- **数据** — `section.settings.tone` · `routes.root_url` · `collections.all` · `routes.all_products_collection_url`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="block-_announcement"></a>

### 公告

[`blocks/_announcement.liquid`](../core/theme/blocks/_announcement.liquid) · 显示一条商家公告

- **页面与位置** — `*` · announcement
- **父级** — `header`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 导航上方公告 `message` (text) · 公告链接 `link` (url)
- **数据** — `block.settings.tone` · `block.settings.message` · `block.settings.link`
- **前提** — 消息
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — A01
- **AI 可做** — 缩短已核实的消息
- **仅在以下情况询问** — 公告原文或必要链接缺失或相互矛盾
- **禁止** — 虚构期限或优惠

<a id="block-_answer"></a>

### 选礼选项

[`blocks/_answer.liquid`](../core/theme/blocks/_answer.liquid) · 将选项连到有商品的系列

- **页面与位置** — `*` · H4
- **父级** — `gift-finder`
- **子级** — —
- **设置** — 选礼选项文字 `label` (text) · 选礼选项对应系列 `collection` (collection)
- **预设** — 选礼助手选项
- **数据** — `block.settings.label` · `block.settings.collection`
- **前提** — 有商品的系列，使用系列名称或自定义标签
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-_blocks"></a>

### 主题区块

[`sections/_blocks.liquid`](../core/theme/sections/_blocks.liquid) · 容纳生成的区块和应用

- **页面与位置** — `*` · body
- **父级** — `*`
- **子级** — `@theme` · `@app`
- **设置** — 分区或区块配色 `tone` (select) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 主题区块组合
- **数据** — `section.settings.tone`
- **前提** — 启用的内容
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 组合主题区块
- **仅在以下情况询问** — 指定应用区块或位置缺失或相互矛盾
- **禁止** — 限制生成区块的位置

<a id="block-_column"></a>

### 图文栏

[`blocks/_column.liquid`](../core/theme/blocks/_column.liquid) · 在一栏中添加图片、标题、文字或链接

- **页面与位置** — `*` · body
- **父级** — `columns`
- **子级** — —
- **设置** — 展示图片 `image` (image_picker) · 分区标题文字 `title` (text) · 正文内容 `text` (richtext) · 按钮文字 `label` (text) · 按钮链接 `link` (url)
- **预设** — 图文栏
- **数据** — `block.settings.image` · `block.settings.title` · `block.settings.text` · `block.settings.label` · `block.settings.link`
- **前提** — 图片、标题、正文或带文字的链接
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="block-_faq"></a>

### 常见问题

[`blocks/_faq.liquid`](../core/theme/blocks/_faq.liquid) · 回答商品问题

- **页面与位置** — `product` · S8
- **父级** — `product-details`
- **子级** — —
- **设置** — 常见问题标题 `question` (text) · 常见问题答案 `answer` (richtext)
- **预设** — 商品详情单条问答
- **数据** — `block.settings.question` · `block.settings.answer`
- **前提** — 问题 · 答案
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — F10
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="block-_footer-menu"></a>

### 页脚菜单

[`blocks/_footer-menu.liquid`](../core/theme/blocks/_footer-menu.liquid) · 显示一组带标题的链接

- **页面与位置** — `*` · footer
- **父级** — `footer`
- **子级** — —
- **设置** — 页脚菜单标题 `heading` (text) · 页脚链接 `menu` (link_list)
- **数据** — `block.settings.heading` · `block.settings.menu` · `linklists.footer`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 重复自动政策链接 · 直接将后台菜单名称用作店面标题

<a id="block-_footer-text"></a>

### 联系信息

[`blocks/_footer-text.liquid`](../core/theme/blocks/_footer-text.liquid) · 说明营业时间或联系方式

- **页面与位置** — `*` · footer
- **父级** — `footer`
- **子级** — —
- **设置** — 展示标题 `heading` (text) · 页脚联系信息 `text` (richtext)
- **数据** — `block.settings.heading` · `block.settings.text`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — A09
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 猜测联系方式

<a id="block-_free-shipping"></a>

### 购物车包邮进度条

[`blocks/_free-shipping.liquid`](../core/theme/blocks/_free-shipping.liquid) · 用购物车合计对照商家给出的门槛

- **页面与位置** — `*` · bag
- **父级** — `cart` · `cart-drawer`
- **子级** — —
- **设置** — —
- **数据** — `cart.total_price` · `commerce-facts` · `settings.free_shipping`
- **前提** — 非空购物车 · 店铺货币 · 门槛
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — G06
- **AI 可做** — 调整布局 · 按商家提供的店铺币种整数门槛设置 free_shipping，两处购物车共用
- **仅在以下情况询问** — 店铺币种的包邮门槛缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="block-_milestone"></a>

### 品牌里程碑

[`blocks/_milestone.liquid`](../core/theme/blocks/_milestone.liquid) · 展示品牌事件，年份可选

- **页面与位置** — `*` · body
- **父级** — `timeline`
- **子级** — —
- **设置** — 年份 `year` (text) · 里程碑标题 `title` (text) · 一句说明 `sentence` (text)
- **预设** — 品牌里程碑
- **数据** — `block.settings.year` · `block.settings.title` · `block.settings.sentence`
- **前提** — 标题或一句说明
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — —
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 虚构年份或事件

<a id="block-_offer"></a>

### 主要优惠

[`blocks/_offer.liquid`](../core/theme/blocks/_offer.liquid) · 选出一项可核实的优惠

- **页面与位置** — `product` · S3
- **父级** — `product`
- **子级** — —
- **设置** — 商品页优惠说明 `note` (text)
- **数据** — `block.settings.note` · `closest.product` · `variant.quantity_price_breaks` · `block.settings.note` · `product.metafields.custom.campaign`
- **前提** — 可售款式，以及阶梯价、适用活动或说明中的一项
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 其他主优惠
- **模块与优先级** — D01 · D03 · D07 · D03 → D07 → D01
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 优惠条款缺失或相互矛盾
- **禁止** — 虚构节省金额

<a id="block-_product-card"></a>

### 商品卡片

[`blocks/_product-card.liquid`](../core/theme/blocks/_product-card.liquid) · 按阅读顺序对齐图片、标题、价格和带文字的购买按钮

- **页面与位置** — `*` · card
- **父级** — `featured-products` · `collection` · `search`
- **子级** — —
- **设置** — —
- **数据** — `closest.product` · `settings.show_ratings` · `settings.show_badges` · `settings.card_hover` · `settings.card_swatches` · `product.metafields.custom.requires_customization` · `closest.product.variants_count` · `settings.card_layout` · `closest.product.metafields.custom.key_spec` · `settings.spec_count` · `settings.large_cards`
- **前提** — 商品
- **紧凑布局参考** — 320 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — C08 · F01
- **AI 可做** — 调整间距或标签可见性
- **仅在以下情况询问** — 商品链接缺失或相互矛盾
- **禁止** — 重复促销标签 · 将购买按钮叠放在商品图片上

<a id="block-_promise"></a>

### 承诺

[`blocks/_promise.liquid`](../core/theme/blocks/_promise.liquid) · 说明一项承诺及适用范围

- **页面与位置** — `*` · H7 · S6
- **父级** — `promises`
- **子级** — —
- **设置** — 承诺标题 `heading` (text) · 服务承诺内容 `promise` (text)
- **预设** — 单项服务承诺
- **数据** — `block.settings.heading` · `block.settings.promise`
- **前提** — 标题或服务条款
- **紧凑布局参考** — 62 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — G05
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 发布不完整的证据

<a id="block-_question"></a>

### 问题与答案

[`blocks/_question.liquid`](../core/theme/blocks/_question.liquid) · 提供问题和核实过的答案

- **页面与位置** — `*` · S8 · H7 · L7
- **父级** — `faq`
- **子级** — —
- **设置** — 常见问题标题 `question` (text) · 常见问题答案 `answer` (richtext)
- **预设** — 常见问题与答案
- **数据** — `block.settings.question` · `block.settings.answer`
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — F10
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 发布不完整的证据

<a id="block-_slide"></a>

### 推广幻灯片

[`blocks/_slide.liquid`](../core/theme/blocks/_slide.liquid) · 在轮播内显示一张图片、标题和可选按钮

- **页面与位置** — `*` · body
- **父级** — `slideshow`
- **子级** — —
- **设置** — 展示图片 `image` (image_picker) · 手机图片 `phone_image` (image_picker) · 分区标题文字 `title` (text) · 按钮文字 `label` (text) · 按钮链接 `link` (url)
- **预设** — 推广幻灯片
- **数据** — `block.settings.image` · `block.settings.phone_image` · `block.settings.title` · `block.settings.label` · `block.settings.link`
- **前提** — 图片、标题或带文字的链接
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="block-_step"></a>

### 操作步骤

[`blocks/_step.liquid`](../core/theme/blocks/_step.liquid) · 说明一个经过审核的步骤

- **页面与位置** — `*` · S8 · H4 · L7
- **父级** — `steps`
- **子级** — —
- **设置** — 展示标题 `heading` (text) · 步骤说明 `instruction` (textarea) · 展示图片 `image` (image_picker)
- **预设** — 单个操作步骤
- **数据** — `block.settings.heading` · `block.settings.instruction` · `block.settings.image`
- **前提** — 标题或操作说明
- **紧凑布局参考** — 47 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — F06
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 发布不完整的证据

<a id="snippet-add-ons"></a>

### 关联商品

[`snippets/add-ons.liquid`](../core/theme/snippets/add-ons.liquid) · 在购买控件之外推荐搭配商品

- **页面与位置** — `*` · bag · S9 · S10
- **父级** — `cart-body` · `recommendations`
- **子级** — —
- **设置** — —
- **数据** — `recommendations.products`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — G07 · G08
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-article-card"></a>

### 文章预览

[`snippets/article-card.liquid`](../core/theme/snippets/article-card.liquid) · 以日期和摘要链接到已发布文章

- **页面与位置** — `*` · body
- **父级** — `blog` · `article-row`
- **子级** — —
- **设置** — —
- **数据** — `post.image` · `post.excerpt_or_content`
- **前提** — 启用的内容
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-article-row"></a>

### 最新文章

[`sections/article-row.liquid`](../core/theme/sections/article-row.liquid) · 在这里展示选定博客的最新文章并链接到博客首页

- **页面与位置** — `*` · body
- **父级** — `*`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 本行博客 `journal` (blog) · 本行文章数 `post_limit` (range) · 显示作者 `show_author` (checkbox) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 最新文章
- **数据** — `section.settings.tone` · `section.settings.journal` · `section.settings.post_limit` · `section.settings.show_author` · `section.settings.space_above` · `section.settings.space_below` · `section.settings.section_width` · `section.settings.alignment`
- **前提** — 启用的内容
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — B08
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-article"></a>

### 文章

[`sections/article.liquid`](../core/theme/sections/article.liquid) · 展示文章和后续入口

- **页面与位置** — `article` · body
- **父级** — `article`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 显示作者 `show_author` (checkbox) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **数据** — `section.settings.tone` · `article.content` · `section.settings.show_author` · `blog.moderated?` · `article.published_at` · `blog.previous_article` · `blog.next_article` · `blog.url` · `blog.title` · `article.image` · `article.tags` · `current_tags`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-badge"></a>

### 商品标签

[`snippets/badge.liquid`](../core/theme/snippets/badge.liquid) · 仅显示一项有依据的状态，价格一致时可显示向下取整的优惠百分比

- **页面与位置** — `*` · card
- **父级** — `_product-card`
- **子级** — —
- **设置** — —
- **数据** — `product.available` · `product.compare_at_price` · `product.variants.first.inventory_quantity` · `settings.low_stock_threshold` · `product.variants.first.inventory_management` · `product.variants.first.inventory_policy`
- **前提** — 售罄、折扣或已跟踪的低库存
- **紧凑布局参考** — 22 px
- **空状态** — 隐藏
- **冲突** — 另一张卡片标签
- **模块与优先级** — C05 · sold out → sale → low stock
- **AI 可做** — 调整标签形状
- **仅在以下情况询问** — 低库存门槛缺失或相互矛盾
- **禁止** — 无库存依据宣称稀缺 · 向上取整优惠比例或用不同规格的价格推算折扣

<a id="block-before-after"></a>

### 前后对照

[`blocks/before-after.liquid`](../core/theme/blocks/before-after.liquid) · 比较相同条件下拍摄的照片，注明日期和来源

- **页面与位置** — `*` · S8 · H7
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 使用前图片 `before` (image_picker) · 使用后图片 `after` (image_picker) · 前后对照说明 `conditions` (text) · 来源链接 `source` (url) · 区块展示方式 `display` (select) · 展示标题 `heading` (text)
- **预设** — 前后对照滑块
- **数据** — `block.settings.before` · `block.settings.after` · `block.settings.conditions` · `block.settings.source` · `block.settings.tone` · `block.settings.display` · `block.settings.heading`
- **紧凑布局参考** — 47 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — F05
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 发布不完整的证据

<a id="block-coupon"></a>

### 优惠码

[`blocks/coupon.liquid`](../core/theme/blocks/coupon.liquid) · 展示有效优惠码及优惠标题或适用条件

- **页面与位置** — `*` · H4 · S3
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 优惠标题 `benefit` (text) · 活动编号 `campaign_id` (text) · 优惠适用国家 `market` (text) · 优惠开始时间 `starts_at` (text) · 优惠码截止时间 `ends_at` (text) · 截止时间旁的时区 `time_zone` (text) · 优惠适用条件 `terms` (text) · 可复制的优惠码 `code` (text) · 区块展示方式 `display` (select)
- **预设** — 优惠码
- **数据** — `block.settings.campaign_id` · `block.settings.market` · `block.settings.starts_at` · `block.settings.ends_at` · `block.settings.time_zone` · `block.settings.terms` · `block.settings.code` · `block.settings.tone` · `block.settings.display` · `block.settings.benefit`
- **前提** — 优惠码加优惠标题或适用条件
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 其他主优惠
- **模块与优先级** — A05 · D07
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 缺少优惠码或优惠说明，或信息相互矛盾
- **禁止** — 把复制说成已使用

<a id="block-custom-liquid"></a>

### 自定义 Liquid 区块

[`blocks/custom-liquid.liquid`](../core/theme/blocks/custom-liquid.liquid) · 在此区域与应用区块并列显示可信的 Liquid

- **页面与位置** — `*` · body
- **父级** — `content` · `_blocks` · `page` · `product` · `featured-product` · `product-details` · `cart` · `cart-drawer` · `footer` · `group`
- **子级** — —
- **设置** — 自定义 Liquid 代码 `custom_liquid` (liquid)
- **预设** — 自定义 Liquid 区块
- **数据** — `block.settings.custom_liquid`
- **前提** — 启用的内容
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 插入未经审核的代码或个人信息

<a id="snippet-blog-topics"></a>

### 博客话题

[`snippets/blog-topics.liquid`](../core/theme/snippets/blog-topics.liquid) · 链接至同一博客内按标签筛选的文章

- **页面与位置** — `blog` · `article` · body
- **父级** — `article` · `blog`
- **子级** — —
- **设置** — —
- **数据** — `journal.url` · `journal.title` · `journal.all_tags` · `story.tags` · `current_tags`
- **前提** — 启用的内容
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-blog"></a>

### 博客

[`sections/blog.liquid`](../core/theme/sections/blog.liquid) · 展示日志和阅读入口

- **页面与位置** — `blog` · body
- **父级** — `blog`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 显示作者 `show_author` (checkbox) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **数据** — `section.settings.tone` · `blog.articles` · `section.settings.show_author` · `blog.all_tags` · `current_tags`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="block-box-contents"></a>

### 包装清单

[`blocks/box-contents.liquid`](../core/theme/blocks/box-contents.liquid) · 按商品列出随附物品、数量及不含项

- **页面与位置** — `product` · S8
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 展示标题 `heading` (text)
- **预设** — 商品包装清单
- **数据** — `block.settings.tone` · `closest.product` · `custom.box_contents` · `block.settings.heading`
- **前提** — 商品或变体的包装清单
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — F08
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 编造、推算或挪用其他商品的数据

<a id="snippet-brand-defaults"></a>

### 内置品牌资料

[`snippets/brand-defaults.liquid`](../core/theme/snippets/brand-defaults.liquid) · 提供默认品牌标识和分享图

- **页面与位置** — `*` · layout · header · footer
- **父级** — `head` · `header` · `footer`
- **子级** — —
- **设置** — —
- **数据** — —
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 品牌素材缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-brand-navigation"></a>

### 内置导航

[`snippets/brand-navigation.liquid`](../core/theme/snippets/brand-navigation.liquid) · 提供可选导航和服务链接

- **页面与位置** — `*` · header · footer
- **父级** — `header` · `footer`
- **子级** — —
- **设置** — —
- **数据** — —
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 省略上级链接

<a id="block-button"></a>

### 按钮

[`blocks/button.liquid`](../core/theme/blocks/button.liquid) · 链接到指定目标

- **页面与位置** — `*` · body
- **父级** — `content` · `_blocks` · `group`
- **子级** — —
- **设置** — 按钮文字 `label` (text) · 按钮链接 `link` (url)
- **预设** — 跳转按钮
- **数据** — `block.settings.label` · `block.settings.link`
- **前提** — 标签 · 链接
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 明确操作名称
- **仅在以下情况询问** — 目标链接缺失或相互矛盾
- **禁止** — 显示没有目的地的操作

<a id="snippet-buy-button"></a>

### 加入购物车

[`snippets/buy-button.liquid`](../core/theme/snippets/buy-button.liquid) · 每次只提交一份商品表单

- **页面与位置** — `*` · S5
- **父级** — `product-form`
- **子级** — —
- **设置** — —
- **数据** — `variant.price`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-byline"></a>

### 发布日期

[`snippets/byline.liquid`](../core/theme/snippets/byline.liquid) · 显示文章发布日期和可选作者

- **页面与位置** — `*` · body
- **父级** — `article` · `article-card`
- **子级** — —
- **设置** — —
- **数据** — `post.published_at` · `post.author`
- **前提** — 启用的内容
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-campaign"></a>

### 活动时段

[`snippets/campaign.liquid`](../core/theme/snippets/campaign.liquid) · 按市场和绝对时间判断优惠码与截止时间是否有效

- **页面与位置** — `*` · S3 · H4
- **父级** — `coupon` · `deadline` · `_offer` · `purchase-offer`
- **子级** — —
- **设置** — —
- **数据** — `campaign_id` · `starts_at` · `ends_at` · `market` · `time_zone` · `terms` · `code` · `benefit`
- **前提** — 优惠标题或适用条件，另需优惠码或明确截止时刻
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — D06 · D07
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 缺少优惠说明、优惠码或截止时间，或信息相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-cart-body"></a>

### 购物车内容

[`snippets/cart-body.liquid`](../core/theme/snippets/cart-body.liquid) · 购物车两种视图共用同一份数据

- **页面与位置** — `*` · bag
- **父级** — `cart` · `cart-drawer`
- **子级** — —
- **设置** — —
- **数据** — `cart.items` · `settings.cart_note` · `cart.item_count` · `cart.total_price`
- **空状态** — 显示空购物车和继续购物链接，隐藏应用
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局 · 在商品行和合计之间放入兼容的 @app 区块
- **仅在以下情况询问** — 指定应用区块或位置缺失或相互矛盾
- **禁止** — 捏造宣传内容 · 预选附加服务或把应用表单嵌入结账表单

<a id="section-cart-drawer"></a>

### 购物车抽屉

[`sections/cart-drawer.liquid`](../core/theme/sections/cart-drawer.liquid) · 不离开当前页面即可查看购物车

- **页面与位置** — `*` · bag
- **父级** — `aside-group`
- **子级** — `_free-shipping` · `@app` · `custom-liquid`
- **设置** — 分区或区块配色 `tone` (select)
- **数据** — `section.settings.tone` · `cart.items` · `settings.cart_mode`
- **空状态** — 显示空购物车和继续购物链接，隐藏应用
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局 · 在商品行和合计之间放入兼容的 @app 区块
- **仅在以下情况询问** — 指定应用区块或位置缺失或相互矛盾
- **禁止** — 捏造宣传内容 · 预选附加服务或把应用表单嵌入结账表单

<a id="snippet-cart-lines"></a>

### 购物车商品

[`snippets/cart-lines.liquid`](../core/theme/snippets/cart-lines.liquid) · 逐行列出选项名称、计划、折后单价和优惠

- **页面与位置** — `*` · bag
- **父级** — `cart-body`
- **子级** — —
- **设置** — —
- **数据** — `cart.items` · `line.final_price` · `line.options_with_values`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — D03 · G10
- **AI 可做** — 调整标题大小
- **仅在以下情况询问** — 需显示的商品行属性缺失或相互矛盾
- **禁止** — 仅按规格编号识别购物车行 · 捏造折扣

<a id="snippet-cart-summary"></a>

### 订单合计

[`snippets/cart-summary.liquid`](../core/theme/snippets/cart-summary.liquid) · 显示预计总额、已含费用、政策和可用的快捷结账

- **页面与位置** — `*` · bag
- **父级** — `cart-body`
- **子级** — —
- **设置** — —
- **数据** — `cart.total_price` · `settings.dynamic_checkout` · `content_for_additional_checkout_buttons` · `cart.requires_shipping` · `cart.taxes_included` · `cart.duties_included`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — G02 · G10
- **AI 可做** — 调整总价排版
- **仅在以下情况询问** — 结账条款缺失或相互矛盾
- **禁止** — 重算结账折扣 · 隐藏结账

<a id="section-cart"></a>

### 购物车

[`sections/cart.liquid`](../core/theme/sections/cart.liquid) · 更新商品行并结账

- **页面与位置** — `cart` · bag
- **父级** — `cart`
- **子级** — `_free-shipping` · `@app` · `custom-liquid`
- **设置** — 分区或区块配色 `tone` (select)
- **数据** — `section.settings.tone` · `cart.items`
- **空状态** — 显示空购物车和继续购物链接，隐藏应用
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局 · 在商品行和合计之间放入兼容的 @app 区块
- **仅在以下情况询问** — 指定应用区块或位置缺失或相互矛盾
- **禁止** — 捏造宣传内容 · 预选附加服务或把应用表单嵌入结账表单

<a id="snippet-catalog"></a>

### 默认货架

[`snippets/catalog.liquid`](../core/theme/snippets/catalog.liquid) · 优先展示首页选品，其次展示商品充足的系列

- **页面与位置** — `*` · body
- **父级** — `featured-products` · `hero`
- **子级** — —
- **设置** — —
- **数据** — `collections`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-choices"></a>

### 规格选项

[`snippets/choices.liquid`](../core/theme/snippets/choices.liquid) · 链接到一个商品组合规格

- **页面与位置** — `*` · S4
- **父级** — `purchase-view`
- **子级** — —
- **设置** — —
- **数据** — `product.options_with_values` · `product_option_value.product_url`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 隐藏售罄组合

<a id="snippet-collection-tile"></a>

### 系列预览

[`snippets/collection-tile.liquid`](../core/theme/snippets/collection-tile.liquid) · 链接到有商品的系列

- **页面与位置** — `*` · body
- **父级** — `list-collections` · `search` · `collection-tiles`
- **子级** — —
- **设置** — —
- **数据** — `group.products_count` · `group.image` · `group.featured_image`
- **前提** — 非空系列
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — collection image → first product image → placeholder
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-collection-tiles"></a>

### 系列图块

[`sections/collection-tiles.liquid`](../core/theme/sections/collection-tiles.liquid) · 按所选顺序展示有商品的系列，或自动展示最多六个

- **页面与位置** — `*` · H2 · body
- **父级** — `*`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 分区标题文字 `title` (text) · 按图块顺序选择系列 `selection` (collection_list) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 系列图块
- **数据** — `section.settings.tone` · `section.settings.title` · `section.settings.selection` · `section.settings.space_above` · `section.settings.space_below` · `section.settings.section_width` · `section.settings.alignment`
- **前提** — 非空系列
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — B03
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-collection"></a>

### 商品系列

[`sections/collection.liquid`](../core/theme/sections/collection.liquid) · 展示系列并提供后续入口

- **页面与位置** — `collection` · L3 · L4 · L5 · L6
- **父级** — `collection`
- **子级** — `_product-card`
- **设置** — 分区或区块配色 `tone` (select) · 商品前显示系列说明 `guide_first` (checkbox) · 全部商品页标题 `catalog_label` (text) · 系列标题图片 `show_collection_image` (checkbox) · 商品网格间距 `listing_space` (select)
- **数据** — `section.settings.tone` · `collection.products` · `section.settings.show_collection_image` · `section.settings.listing_space` · `collection.products_count` · `section.settings.catalog_label` · `collection.all_products_count` · `section.settings.guide_first` · `current_page`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-columns"></a>

### 等宽分栏

[`sections/columns.liquid`](../core/theme/sections/columns.liquid) · 并排展示两至四栏内容，手机上纵向排列

- **页面与位置** — `*` · body
- **父级** — `*`
- **子级** — `_column`
- **设置** — 分区或区块配色 `tone` (select) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 等宽分栏
- **数据** — `section.settings.tone` · `section.settings.space_above` · `section.settings.space_below` · `section.settings.section_width` · `section.settings.alignment`
- **前提** — 启用的内容
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — B08
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-commerce-facts"></a>

### 交易信息

[`snippets/commerce-facts.liquid`](../core/theme/snippets/commerce-facts.liquid) · 合并已发布的服务条款及政策链接，各项信息共用对应的店铺设置

- **页面与位置** — `*` · H7 · S6 · bag
- **父级** — `_free-shipping` · `delivery` · `product` · `services` · `purchase-view`
- **子级** — —
- **设置** — —
- **数据** — `settings.delivery_time` · `settings.returns` · `settings.free_shipping` · `shop.currency` · `shop.shipping_policy.url` · `shop.refund_policy.url`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — A02 · G04 · G05 · G06
- **AI 可做** — 改变布局 · 直接设置商家给出的 free_shipping、returns 或 delivery_time，再说明一项核对方法
- **仅在以下情况询问** — 指定的配送、包邮或退货信息缺失或相互矛盾
- **禁止** — 猜测市场汇率 · 编造店铺政策

<a id="block-comparison"></a>

### 对比

[`blocks/comparison.liquid`](../core/theme/blocks/comparison.liquid) · 写明两方、依据、日期和来源，逐行对照

- **页面与位置** — `*` · S8 · H7
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 对比主商品 `subject` (text) · 对照商品 `other` (text) · 对比或排行依据 `basis` (text) · 对比日期 `as_of` (text) · 来源链接 `source` (url) · 表格内容 `rows` (textarea) · 区块展示方式 `display` (select) · 展示标题 `heading` (text)
- **预设** — 商品对比表
- **数据** — `block.settings.subject` · `block.settings.other` · `block.settings.basis` · `block.settings.as_of` · `block.settings.source` · `block.settings.rows` · `block.settings.tone` · `block.settings.display` · `block.settings.heading`
- **前提** — 两个对象、同一口径、日期、来源及完整数据行
- **紧凑布局参考** — 47 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — E10
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 比较不同数量或无据声称优越

<a id="section-contact"></a>

### 联系表单

[`sections/contact.liquid`](../core/theme/sections/contact.liquid) · 提交顾客咨询

- **页面与位置** — `*` · body
- **父级** — `*`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 联系表单
- **数据** — `section.settings.tone`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — A09
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-content"></a>

### 自定义内容

[`sections/content.liquid`](../core/theme/sections/content.liquid) · 组合商家内容和应用

- **页面与位置** — `*` · body
- **父级** — `*`
- **子级** — `@theme` · `@app`
- **设置** — 分区或区块配色 `tone` (select) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 自定义内容分区 · 富文本 · 活动截止时间与倒计时 · 服务承诺栏 · 常见问题 · 品牌历程 · 使用步骤 · 商品对比表 · 前后对照滑块 · 场景图选购 · 顾客证言 · 邮件订阅表单 · 视频演示 · 销量前五榜单 · 商品规格参数表 · 商品包装清单 · 商品评价概览 · 商品尺码指南 · 商品配送说明 · 商品页低库存余量 · 商品产地与凭证 · 商品实时浏览人数 · 最近浏览的商品
- **数据** — `section.settings.tone`
- **前提** — 启用的内容
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — B08
- **AI 可做** — 排列主题区块
- **仅在以下情况询问** — 指定应用区块或位置缺失或相互矛盾
- **禁止** — 改动应用内部实现

<a id="section-coupon"></a>

### 优惠码

[`sections/coupon.liquid`](../core/theme/sections/coupon.liquid) · 在活动页或首页首组商品后复制已核实的优惠码

- **页面与位置** — `*` · H4
- **父级** — `*`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 优惠标题 `benefit` (text) · 活动编号 `campaign_id` (text) · 优惠适用国家 `market` (text) · 优惠开始时间 `starts_at` (text) · 优惠码截止时间 `ends_at` (text) · 截止时间旁的时区 `time_zone` (text) · 优惠适用条件 `terms` (text) · 可复制的优惠码 `code` (text) · 区块展示方式 `display` (select) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 优惠码
- **数据** — `section.settings.tone` · `section.settings.campaign_id` · `section.settings.market` · `section.settings.starts_at` · `section.settings.ends_at` · `section.settings.time_zone` · `section.settings.terms` · `section.settings.code` · `section.settings.display` · `section.settings.benefit`
- **前提** — 优惠码加优惠标题或适用条件
- **紧凑布局参考** — 46 px
- **空状态** — 隐藏
- **冲突** — 其他主优惠
- **模块与优先级** — A05 · D07
- **AI 可做** — 在不改变含义的前提下精简条款
- **仅在以下情况询问** — 缺少优惠码或优惠说明，或信息相互矛盾
- **禁止** — 编造优惠或紧迫感

<a id="section-custom-liquid"></a>

### 自定义 Liquid

[`sections/custom-liquid.liquid`](../core/theme/sections/custom-liquid.liquid) · 在本页独立区段中显示可信代码

- **页面与位置** — `*` · body
- **父级** — `*`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 自定义 Liquid 代码 `custom_liquid` (liquid) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 自定义 Liquid 区块
- **数据** — `section.settings.tone` · `section.settings.custom_liquid` · `section.settings.space_above` · `section.settings.space_below` · `section.settings.section_width` · `section.settings.alignment`
- **前提** — 启用的内容
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 插入未经审核的代码或个人信息

<a id="block-deadline"></a>

### 真实活动倒计时

[`blocks/deadline.liquid`](../core/theme/blocks/deadline.liquid) · 标题和带时区偏移量的未来截止时刻

- **页面与位置** — `*` · H4 · S3
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 倒计时标题 `benefit` (text) · 活动编号 `campaign_id` (text) · 优惠适用国家 `market` (text) · 优惠开始时间 `starts_at` (text) · 倒计时截止时间 `ends_at` (text) · 截止时间旁的时区 `time_zone` (text) · 优惠适用条件 `terms` (text) · 活动倒计时 `clock` (checkbox) · 区块展示方式 `display` (select) · 倒计时按钮链接 `destination` (url) · 倒计时按钮文字 `action_text` (text)
- **预设** — 活动截止时间与倒计时
- **数据** — `block.settings.campaign_id` · `block.settings.market` · `block.settings.starts_at` · `block.settings.ends_at` · `block.settings.time_zone` · `block.settings.terms` · `block.settings.clock` · `block.settings.tone` · `block.settings.display` · `block.settings.benefit` · `block.settings.destination` · `block.settings.action_text`
- **紧凑布局参考** — 32 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 其他主优惠
- **模块与优先级** — D06
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 标题或含时差的真实截止时间缺失或相互矛盾
- **禁止** — 为每位访客重置期限

<a id="block-delivery"></a>

### 配送

[`blocks/delivery.liquid`](../core/theme/blocks/delivery.liquid) · 显示送达时间或配送政策

- **页面与位置** — `product` · S6
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select)
- **预设** — 商品配送说明
- **数据** — `block.settings.tone` · `closest.product` · `commerce-facts` · `shop.shipping_policy`
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — G04
- **AI 可做** — 在本位置调整布局和标签 · 直接采用商家提供的服务条款
- **仅在以下情况询问** — 指定服务条款缺失或相互矛盾
- **禁止** — 编造、推算或挪用其他商品的数据

<a id="snippet-divider"></a>

### 分隔线

[`snippets/divider.liquid`](../core/theme/snippets/divider.liquid) · 在视觉上分隔页脚

- **页面与位置** — `*` · footer
- **父级** — `footer`
- **子级** — —
- **设置** — —
- **数据** — —
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 绘制装饰分隔线
- **仅在以下情况询问** — 品牌图案缺失或相互矛盾
- **禁止** — 添加控件或文案

<a id="block-faq"></a>

### 常见问题

[`blocks/faq.liquid`](../core/theme/blocks/faq.liquid) · 展示问题及完整答案

- **页面与位置** — `*` · S8 · H7 · L7
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — `_question`
- **设置** — 分区或区块配色 `tone` (select) · 展示标题 `heading` (text) · 区块展示方式 `display` (select)
- **预设** — 常见问题
- **数据** — `block.settings.heading` · `block.settings.tone` · `block.settings.display`
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — F10
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 发布不完整的证据

<a id="section-featured-product"></a>

### 推荐单品

[`sections/featured-product.liquid`](../core/theme/sections/featured-product.liquid) · 在此展示一件商品的相册和购买选项，下方可以添加应用

- **页面与位置** — `*` · body · S0 · S5
- **父级** — `*`
- **子级** — `@app` · `custom-liquid`
- **设置** — 分区或区块配色 `tone` (select) · 要展示的商品 `featured_item` (product) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 推荐单品
- **数据** — `section.settings.tone` · `section.settings.featured_item` · `section.settings.space_above` · `section.settings.space_below` · `section.settings.section_width` · `section.settings.alignment`
- **前提** — 商品
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — F01
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 移除购买控件

<a id="section-featured-products"></a>

### 精选商品

[`sections/featured-products.liquid`](../core/theme/sections/featured-products.liquid) · 按系列顺序陈列商品

- **页面与位置** — `*` · H3 · H6 · L6 · bag
- **父级** — `*`
- **子级** — `_product-card`
- **设置** — 分区或区块配色 `tone` (select) · 展示标题 `heading` (text) · 货架商品系列 `collection` (collection) · 仅展示指定系列 `curated_only` (checkbox) · 货架商品数 `product_limit` (range) · 货架跳过商品数 `start_after` (range) · 仅空购物车或无搜索结果时显示 `empty_only` (checkbox) · 横向滚动商品货架 `rail` (checkbox) · 商品货架布局 `shelf_layout` (select) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 精选商品货架
- **数据** — `section.settings.tone` · `section.settings.heading` · `section.settings.collection` · `section.settings.product_limit` · `collections.all` · `section.settings.start_after` · `section.settings.rail` · `section.settings.empty_only` · `section.settings.shelf_layout` · `section.settings.curated_only` · `article.metafields.custom.featured_collection`
- **前提** — 非空系列
- **紧凑布局参考** — 325 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整商品数与标题
- **仅在以下情况询问** — 商品系列缺失或相互矛盾
- **禁止** — 无证据宣称热销

<a id="snippet-filters"></a>

### 筛选

[`snippets/filters.liquid`](../core/theme/snippets/filters.liquid) · 缩小当前结果范围

- **页面与位置** — `*` · L3
- **父级** — `collection` · `search`
- **子级** — —
- **设置** — —
- **数据** — `results.filters` · `results.sort_by` · `filter_value.swatch` · `filter_value.image` · `template.suffix`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — C03 · C04
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-footer"></a>

### 店铺页脚

[`sections/footer.liquid`](../core/theme/sections/footer.liquid) · 提供店铺信息入口

- **页面与位置** — `*` · footer
- **父级** — `footer-group`
- **子级** — `_footer-menu` · `_footer-text` · `@app` · `custom-liquid`
- **设置** — 分区或区块配色 `tone` (select) · 页脚邮件订阅 `newsletter` (checkbox) · 页脚 Instagram 链接 `instagram` (url) · 页脚 Facebook 链接 `facebook` (url) · 页脚 Youtube 链接 `youtube` (url) · 页脚 TikTok 链接 `tiktok` (url) · 页脚 X 链接 `x` (url) · 页脚 Pinterest 链接 `pinterest` (url) · 页脚 LinkedIn 链接 `linkedin` (url) · 页脚 WhatsApp 链接 `whatsapp` (url) · 在 Shop 上关注 `follow_shop` (checkbox) · 页脚布局 `footer_layout` (select)
- **数据** — `section.settings.tone` · `section.settings.newsletter` · `section.settings.instagram` · `section.settings.facebook` · `section.settings.youtube` · `shop.name` · `shop.enabled_payment_types` · `shop.policies` · `section.settings.footer_layout` · `section.settings.tiktok` · `section.settings.x` · `section.settings.pinterest` · `section.settings.linkedin` · `section.settings.whatsapp` · `section.settings.follow_shop` · `shop.features.follow_on_shop?` · `collections.all` · `collections` · `routes.collections_url`
- **紧凑布局参考** — 260 px
- **空状态** — 版权信息
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整链接间距
- **仅在以下情况询问** — 菜单缺失或相互矛盾
- **禁止** — 编造政策链接 · 隐藏隐私选项或在版权行下方重复显示政策

<a id="snippet-gallery"></a>

### 图库

[`snippets/gallery.liquid`](../core/theme/snippets/gallery.liquid) · 查看规格媒体并放大照片

- **页面与位置** — `*` · S0
- **父级** — `product` · `purchase-view`
- **子级** — —
- **设置** — —
- **数据** — `product.media` · `variant.featured_media` · `product.media`
- **空状态** — 无图提示
- **冲突** — —
- **模块与优先级** — F02
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容 · 让缩略图或其他照片优先于当前所选的商品主图加载

<a id="section-gift-finder"></a>

### 选礼助手

[`sections/gift-finder.liquid`](../core/theme/sections/gift-finder.liquid) · 在首组商品后按需求引导浏览系列

- **页面与位置** — `*` · H4
- **父级** — `*`
- **子级** — `_answer`
- **设置** — 分区或区块配色 `tone` (select) · 选礼问题 `question` (text) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 选礼助手
- **数据** — `section.settings.tone` · `section.settings.question`
- **前提** — 问题 · 1 至 3 个带标签的非空系列
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏
- **冲突** — 重复导购
- **模块与优先级** — B04 · B07 · merchant order
- **AI 可做** — 缩短问题
- **仅在以下情况询问** — 系列对应关系缺失或相互矛盾
- **禁止** — 虚构目的地

<a id="block-group"></a>

### 组合

[`blocks/group.liquid`](../core/theme/blocks/group.liquid) · 排列相关内容

- **页面与位置** — `*` · body
- **父级** — `content` · `_blocks` · `group`
- **子级** — `@theme`
- **设置** — 区块排列方向 `direction` (select)
- **预设** — 区块组合
- **数据** — `block.settings.direction`
- **前提** — 启用的子级
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整排列
- **仅在以下情况询问** — 待移除的区块缺失或相互矛盾
- **禁止** — 改变子内容含义

<a id="snippet-head"></a>

### 搜索与分享

[`snippets/head.liquid`](../core/theme/snippets/head.liquid) · 发布元数据和结构化信息

- **页面与位置** — `*` · layout
- **父级** — `password` · `theme`
- **子级** — —
- **设置** — —
- **数据** — `settings.favicon` · `page_title` · `page_description` · `collection.url` · `request.origin` · `page_image` · `product.selected_or_first_available_variant` · `article.image`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-header"></a>

### 店铺页头

[`sections/header.liquid`](../core/theme/sections/header.liquid) · 查找商品并打开购物车

- **页面与位置** — `*` · header
- **父级** — `header-group`
- **子级** — `_announcement`
- **设置** — 分区或区块配色 `tone` (select) · 导航菜单 `menu` (link_list) · 桌面菜单 `menu_style` (select) · 显示系列图片 `menu_picture` (checkbox) · 向上滚动时显示页头 `return_header` (checkbox) · 客户账户菜单 `account_menu` (link_list) · 页头标志 `logo` (image_picker) · 标志大小 `logo_size` (select) · 桌面页头搜索 `search_style` (select) · 桌面页头布局 `arrangement` (select) · 购物袋图标旁的文字 `cart_label` (checkbox)
- **数据** — `section.settings.tone` · `section.settings.menu` · `section.settings.logo` · `collections.all` · `shop.name` · `cart.item_count` · `section.settings.search_style` · `shop.customer_accounts_enabled` · `localization.available_languages` · `localization.available_countries` · `shop.brand.logo` · `section.settings.arrangement` · `section.settings.cart_label` · `section.settings.account_menu` · `section.settings.logo_size` · `section.settings.menu_style` · `section.settings.menu_picture` · `section.settings.return_header` · `collections`
- **紧凑布局参考** — 60 px
- **空状态** — 店名与导航
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 选择页头色调 · 用 logo_size 调整文字店名或标志图片的大小
- **仅在以下情况询问** — 菜单或指定的图片缺失或有冲突
- **禁止** — 隐藏购物车入口

<a id="block-heading"></a>

### 标题

[`blocks/heading.liquid`](../core/theme/blocks/heading.liquid) · 引出主题

- **页面与位置** — `*` · body
- **父级** — `content` · `_blocks` · `group`
- **子级** — —
- **设置** — 分区标题文字 `title` (text)
- **预设** — 内容标题
- **数据** — `block.settings.title`
- **前提** — 标题
- **紧凑布局参考** — 36 px
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 缩短标题
- **仅在以下情况询问** — 声明原文缺失或相互矛盾
- **禁止** — 跳过标题层级

<a id="section-hero"></a>

### 主横幅

[`sections/hero.liquid`](../core/theme/sections/hero.liquid) · 用一个行动入口介绍系列

- **页面与位置** — `index` · `page` · H1
- **父级** — `index` · `page`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 展示标题 `heading` (text) · 横幅图片 `image` (image_picker) · 横幅商品系列 `collection` (collection) · 主横幅展示内容 `lead_style` (select) · 横幅主推商品 `lead_product` (product) · 横幅第二行标题 `second_line` (text) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 主横幅
- **数据** — `collections.all` · `section.settings.tone` · `section.settings.heading` · `section.settings.image` · `section.settings.collection` · `page.title` · `section.settings.lead_style` · `section.settings.lead_product` · `section.settings.second_line`
- **紧凑布局参考** — 311 px
- **空状态** — 欢迎信息
- **冲突** — —
- **模块与优先级** — B01 · B02
- **AI 可做** — 缩短主标题并设置色调
- **仅在以下情况询问** — 商品系列缺失或相互矛盾
- **禁止** — 在照片上直接叠字而不保护对比度

<a id="snippet-icon"></a>

### 图标

[`snippets/icon.liquid`](../core/theme/snippets/icon.liquid) · 在无障碍标签旁绘制图标

- **页面与位置** — `*` · header · body · card
- **父级** — `_product-card` · `_promise` · `add-ons` · `cart-body` · `cart-lines` · `choices` · `collection-tile` · `commerce-facts` · `delivery` · `featured-products` · `filters` · `footer` · `gallery` · `header` · `hero` · `localization` · `navigation` · `origin` · `predictive-search` · `product-form` · `rating` · `search-field` · `signup` · `stock` · `article`
- **子级** — —
- **设置** — —
- **数据** — —
- **紧凑布局参考** — 22 px
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整线宽
- **仅在以下情况询问** — 图标含义缺失或相互矛盾
- **禁止** — 仅用图标替代无障碍标签

<a id="block-image"></a>

### 图片

[`blocks/image.liquid`](../core/theme/blocks/image.liquid) · 显示商家图片

- **页面与位置** — `*` · body
- **父级** — `content` · `_blocks` · `group`
- **子级** — —
- **设置** — 展示图片 `image` (image_picker)
- **预设** — 内容图片
- **数据** — `block.settings.image`
- **前提** — 图片
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整响应式尺寸
- **仅在以下情况询问** — 图片缺失或相互矛盾
- **禁止** — 裁去商品信息

<a id="section-list-collections"></a>

### 系列列表

[`sections/list-collections.liquid`](../core/theme/sections/list-collections.liquid) · 展示各系列及后续入口

- **页面与位置** — `list-collections` · body
- **父级** — `list-collections`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 系列顺序 `directory_order` (select)
- **数据** — `section.settings.tone` · `collections` · `section.settings.directory_order` · `collection.all_products_count` · `collection.published_at`
- **空状态** — 保留下一页或全部商品入口
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-localization"></a>

### 国家与语言

[`snippets/localization.liquid`](../core/theme/snippets/localization.liquid) · 提交语言或市场切换

- **页面与位置** — `*` · header · footer
- **父级** — `header` · `footer`
- **子级** — —
- **设置** — —
- **数据** — `localization.available_countries` · `localization.available_languages`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — A06
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 提供不支持的市场

<a id="block-lookbook"></a>

### 选购场景商品

[`blocks/lookbook.liquid`](../core/theme/blocks/lookbook.liquid) · 在场景中标出最多五件商品

- **页面与位置** — `*` · H6 · S8
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 场景选购图片 `scene` (image_picker) · 标记 1 的商品 `item_1` (product) · 标记 1 距左侧 `x1` (range) · 标记 1 距顶部 `y1` (range) · 标记 2 的商品 `item_2` (product) · 标记 2 距左侧 `x2` (range) · 标记 2 距顶部 `y2` (range) · 标记 3 的商品 `item_3` (product) · 标记 3 距左侧 `x3` (range) · 标记 3 距顶部 `y3` (range) · 标记 4 的商品 `item_4` (product) · 标记 4 距左侧 `x4` (range) · 标记 4 距顶部 `y4` (range) · 标记 5 的商品 `item_5` (product) · 标记 5 距左侧 `x5` (range) · 标记 5 距顶部 `y5` (range) · 区块展示方式 `display` (select) · 展示标题 `heading` (text)
- **预设** — 场景图选购
- **数据** — `block.settings.scene` · `block.settings.item_1` · `block.settings.x1` · `block.settings.y1` · `block.settings.item_2` · `block.settings.x2` · `block.settings.y2` · `block.settings.item_3` · `block.settings.x3` · `block.settings.y3` · `block.settings.item_4` · `block.settings.x4` · `block.settings.y4` · `block.settings.item_5` · `block.settings.x5` · `block.settings.y5` · `block.settings.tone` · `block.settings.display` · `block.settings.heading`
- **前提** — 已获授权的场景 · 至少一个可售商品
- **紧凑布局参考** — 142 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — B09
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 预选商品或暗示组合价

<a id="snippet-mark"></a>

### 品牌标记

[`snippets/mark.liquid`](../core/theme/snippets/mark.liquid) · 添加店铺装饰标记

- **页面与位置** — `*` · header
- **父级** — `header` · `footer` · `featured-products`
- **子级** — —
- **设置** — —
- **数据** — —
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 绘制原创装饰标记
- **仅在以下情况询问** — 品牌素材缺失或相互矛盾
- **禁止** — 修改链接或增加宣传内容

<a id="snippet-measurements"></a>

### 测量数据行

[`snippets/measurements.liquid`](../core/theme/snippets/measurements.liquid) · 仅显示完整且可比的行

- **页面与位置** — `*` · S4 · S8
- **父级** — `comparison` · `size-guide`
- **子级** — —
- **设置** — —
- **数据** — `rows`
- **前提** — 表格行
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-message-fields"></a>

### 留言字段

[`snippets/message-fields.liquid`](../core/theme/snippets/message-fields.liquid) · 在相应留言字段旁显示错误

- **页面与位置** — `*` · body
- **父级** — `article` · `contact`
- **子级** — —
- **设置** — —
- **数据** — `form.errors`
- **空状态** — 无错误时隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-navigation"></a>

### 主菜单

[`snippets/navigation.liquid`](../core/theme/snippets/navigation.liquid) · 展示三级链接

- **页面与位置** — `*` · header
- **父级** — `header`
- **子级** — —
- **设置** — —
- **数据** — `menu.links` · `link.object.featured_image` · `routes.collections_url`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — A04 · B05
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 省略上级链接

<a id="block-newsletter"></a>

### 邮件订阅

[`blocks/newsletter.liquid`](../core/theme/blocks/newsletter.liquid) · 说明订阅邮件内容

- **页面与位置** — `*` · footer · H7
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 订阅表单标题 `signup` (text) · 区块展示方式 `display` (select)
- **预设** — 邮件订阅表单
- **数据** — `block.settings.signup` · `block.settings.tone` · `block.settings.display`
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — A10
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 假定已同意或发送邮件

<a id="snippet-no-results"></a>

### 无结果

[`snippets/no-results.liquid`](../core/theme/snippets/no-results.liquid) · 无结果时提供其他去处

- **页面与位置** — `*` · L6
- **父级** — `blog` · `collection` · `list-collections` · `search`
- **子级** — —
- **设置** — —
- **数据** — `routes.root_url`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — C10
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="block-origin"></a>

### 产地证明

[`blocks/origin.liquid`](../core/theme/blocks/origin.liquid) · 展示凭证覆盖的对象和核验日期

- **页面与位置** — `product` · S6 · S8
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select)
- **预设** — 商品产地与凭证
- **数据** — `block.settings.tone` · `closest.product` · `custom.origin_proof`
- **紧凑布局参考** — 29 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — E09
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 编造、推算或挪用其他商品的数据

<a id="section-page"></a>

### 页面

[`sections/page.liquid`](../core/theme/sections/page.liquid) · 展示页面和后续入口

- **页面与位置** — `page` · body
- **父级** — `page`
- **子级** — `@theme` · `@app`
- **设置** — 分区或区块配色 `tone` (select) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **数据** — `section.settings.tone` · `page.content`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-pagination"></a>

### 分页

[`snippets/pagination.liquid`](../core/theme/snippets/pagination.liquid) · 在结果页之间跳转

- **页面与位置** — `*` · L5
- **父级** — `article` · `blog` · `collection` · `list-collections` · `search`
- **子级** — —
- **设置** — —
- **数据** — `paginate`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-password"></a>

### 密码

[`sections/password.liquid`](../core/theme/sections/password.liquid) · 展示开店预告、可选邮件订阅和密码入口

- **页面与位置** — `password` · body
- **父级** — `password`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 开店邮件订阅 `launch_signup` (checkbox)
- **数据** — `section.settings.tone` · `shop.password_message` · `section.settings.launch_signup`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-pickup"></a>

### 到店自提

[`snippets/pickup.liquid`](../core/theme/snippets/pickup.liquid) · 报告当前规格自提情况

- **页面与位置** — `*` · S6
- **父级** — `product` · `purchase-view`
- **子级** — —
- **设置** — —
- **数据** — `variant.store_availabilities`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 未确认库存即承诺自提

<a id="section-picture-text"></a>

### 图文并排

[`sections/picture-text.liquid`](../core/theme/sections/picture-text.liquid) · 在页面上并排展示图片、简短介绍和可选按钮

- **页面与位置** — `*` · body
- **父级** — `*`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 展示图片 `image` (image_picker) · 桌面图片位置 `picture_side` (select) · 手机首项 `phone_first` (select) · 图片比例 `framing` (select) · 分区标题文字 `title` (text) · 正文内容 `text` (richtext) · 按钮文字 `label` (text) · 按钮链接 `link` (url) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 图文并排
- **数据** — `section.settings.tone` · `section.settings.image` · `section.settings.picture_side` · `section.settings.phone_first` · `section.settings.framing` · `section.settings.title` · `section.settings.text` · `section.settings.label` · `section.settings.link` · `section.settings.space_above` · `section.settings.space_below` · `section.settings.section_width` · `section.settings.alignment`
- **前提** — 启用的内容
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — B08
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-placeholders"></a>

### 编辑器示意图

[`snippets/placeholders.liquid`](../core/theme/snippets/placeholders.liquid) · 在编辑器内说明商品卡片为何为空

- **页面与位置** — `*` · body
- **父级** — `_product-card`
- **子级** — —
- **设置** — —
- **数据** — `request.design_mode`
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 向访客显示示例商品

<a id="section-predictive-search"></a>

### 搜索建议

[`sections/predictive-search.liquid`](../core/theme/sections/predictive-search.liquid) · 依次推荐商品、搜索词、系列、文章和页面

- **页面与位置** — `search` · listing
- **父级** — `search`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select)
- **数据** — `section.settings.tone` · `predictive_search.resources.products` · `settings.suggestion_scope` · `predictive_search.resources`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — C01
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-price"></a>

### 价格

[`snippets/price.liquid`](../core/theme/snippets/price.liquid) · 显示最低价和可比原价

- **页面与位置** — `*` · card
- **父级** — `_product-card` · `add-ons` · `buy-button` · `predictive-search` · `product` · `product-row` · `purchase-view`
- **子级** — —
- **设置** — —
- **数据** — `product.price` · `product.compare_at_price` · `product.price_varies` · `product.selected_or_first_available_variant`
- **前提** — 商品价格
- **紧凑布局参考** — 23 px
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — D02
- **AI 可做** — 调整强调方式
- **仅在以下情况询问** — 价格依据缺失或相互矛盾
- **禁止** — 虚构原价

<a id="section-product-details"></a>

### 商品详情

[`sections/product-details.liquid`](../core/theme/sections/product-details.liquid) · 展开规格与常见问题

- **页面与位置** — `product` · S8
- **父级** — `product`
- **子级** — `_faq` · `@theme` · `@app`
- **设置** — 分区或区块配色 `tone` (select) · 展开商品描述 `expanded` (checkbox) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 商品详情与说明
- **数据** — `section.settings.tone` · `section.settings.expanded` · `product.description`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-product-form"></a>

### 购买表单

[`snippets/product-form.liquid`](../core/theme/snippets/product-form.liquid) · 购买前确认计划、收件人和定制文字

- **页面与位置** — `*` · S4 · S5
- **父级** — `product` · `purchase-view`
- **子级** — —
- **设置** — —
- **数据** — `settings.dynamic_checkout` · `variant.selling_plan_allocations` · `product.metafields.custom.requires_customization.value` · `settings.personalization_label` · `settings.personalization_limit` · `settings.personalization_required`
- **前提** — 商品
- **空状态** — 不可用组合禁用购买
- **冲突** — —
- **模块与优先级** — D10 · G01 · G02
- **AI 可做** — 缩短标签
- **仅在以下情况询问** — 销售计划缺失或相互矛盾
- **禁止** — 启用不可售规格 · 未经同意替换续费计划 · 通过快捷操作跳过必填文字

<a id="snippet-product-row"></a>

### 带序号商品

[`snippets/product-row.liquid`](../core/theme/snippets/product-row.liquid) · 链接到单独定价的商品

- **页面与位置** — `*` · H5 · H6 · S8
- **父级** — `lookbook` · `ranking`
- **子级** — —
- **设置** — —
- **数据** — `item`
- **前提** — 商品
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-product"></a>

### 商品购买

[`sections/product.liquid`](../core/theme/sections/product.liquid) · 让选择、价格和购买操作相邻

- **页面与位置** — `product` · S0 · S1 · S2 · S3 · S4 · S5 · S6
- **父级** — `product`
- **子级** — `_offer` · `@theme` · `@app`
- **设置** — 分区或区块配色 `tone` (select) · 分享商品 `share_product` (checkbox)
- **数据** — `section.settings.tone` · `product.selected_or_first_available_variant` · `product.metafields.custom.key_spec.value` · `section.settings.share_product`
- **前提** — 商品
- **空状态** — 保留不可用规格
- **冲突** — —
- **模块与优先级** — F01 · identity → evidence → offer → options → purchase → facts → extensions
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 移除购买控件

<a id="block-promises"></a>

### 服务承诺

[`blocks/promises.liquid`](../core/theme/blocks/promises.liquid) · 展示适用于当前市场的服务承诺

- **页面与位置** — `*` · H7 · S6
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — `_promise`
- **设置** — 分区或区块配色 `tone` (select) · 展示标题 `heading` (text) · 区块展示方式 `display` (select)
- **预设** — 服务承诺栏
- **数据** — `block.settings.heading` · `block.settings.tone` · `block.settings.display`
- **紧凑布局参考** — 62 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — G05
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 发布不完整的证据

<a id="snippet-prose"></a>

### 富文本

[`snippets/prose.liquid`](../core/theme/snippets/prose.liquid) · 保留商家内容与标题层级

- **页面与位置** — `*` · body
- **父级** — `_faq` · `_question` · `article` · `collection` · `page` · `password` · `product-details` · `size-guide` · `text`
- **子级** — —
- **设置** — —
- **数据** — `content`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-purchase-offer"></a>

### 购买优惠

[`snippets/purchase-offer.liquid`](../core/theme/snippets/purchase-offer.liquid) · 在选项前显示一项符合条件的优惠

- **页面与位置** — `*` · S3
- **父级** — `_offer` · `featured-product`
- **子级** — —
- **设置** — —
- **数据** — `variant.quantity_price_breaks` · `item.metafields.custom.campaign.value`
- **前提** — 启用的内容
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-purchase-view"></a>

### 商品和购买控件

[`snippets/purchase-view.liquid`](../core/theme/snippets/purchase-view.liquid) · 将所选规格价格与标题置于购买区上方，服务条款放在购买区下方

- **页面与位置** — `*` · S0 · S1 · S5
- **父级** — `product` · `featured-product`
- **子级** — —
- **设置** — —
- **数据** — `product.selected_or_first_available_variant` · `product.metafields.custom.key_spec.value` · `cart.taxes_included` · `cart.duties_included` · `settings.show_identifiers` · `product.vendor` · `variant.sku`
- **前提** — 启用的内容
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-quantity-breaks"></a>

### 数量折扣

[`snippets/quantity-breaks.liquid`](../core/theme/snippets/quantity-breaks.liquid) · 读取规格的数量阶梯价

- **页面与位置** — `*` · S3
- **父级** — `_offer` · `purchase-offer`
- **子级** — —
- **设置** — —
- **数据** — `variant.quantity_price_breaks`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — D03
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-quantity"></a>

### 数量

[`snippets/quantity.liquid`](../core/theme/snippets/quantity.liquid) · 计入车内同款数量，说明限购规则

- **页面与位置** — `*` · S5 · bag
- **父级** — `cart-lines` · `product-form`
- **子级** — —
- **设置** — —
- **数据** — `variant.quantity_rule` · `cart.items`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — D03
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-quick-action"></a>

### 快捷购买

[`snippets/quick-action.liquid`](../core/theme/snippets/quick-action.liquid) · 符合条件时直接加购，否则引导买家选择商品规格

- **页面与位置** — `*` · H1 · card
- **父级** — `hero` · `_product-card`
- **子级** — —
- **设置** — —
- **数据** — `item` · `item.variants.first`
- **前提** — 商品
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — C08 · G01 · B01
- **AI 可做** — 调整间距或标签可见性
- **仅在以下情况询问** — 商品链接缺失或相互矛盾
- **禁止** — 重复促销标签 · 跳过必选规格、销售计划或数量限制

<a id="block-ranking"></a>

### 销量前五

[`blocks/ranking.liquid`](../core/theme/blocks/ranking.liquid) · 按核实的净销量排列系列并说明国家、口径和周期

- **页面与位置** — `*` · H5
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 销量榜商品系列 `ranked` (collection) · 榜单适用国家 `market` (text) · 对比或排行依据 `basis` (text) · 排行统计周期 `period` (text) · 区块展示方式 `display` (select) · 展示标题 `heading` (text)
- **预设** — 销量前五榜单
- **数据** — `block.settings.ranked` · `block.settings.market` · `block.settings.basis` · `block.settings.period` · `block.settings.tone` · `block.settings.display` · `block.settings.heading`
- **紧凑布局参考** — 130 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — B06
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 把编辑精选当销量排名

<a id="snippet-rating"></a>

### 评分

[`snippets/rating.liquid`](../core/theme/snippets/rating.liquid) · 同时展示评分和数量

- **页面与位置** — `*` · S2 · card
- **父级** — `_product-card` · `product` · `review-summary` · `purchase-view`
- **子级** — —
- **设置** — —
- **数据** — `product.metafields.reviews.rating.value` · `product.metafields.reviews.rating_count.value`
- **前提** — 评分 · 正数评价量
- **紧凑布局参考** — 19 px
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — C07 · E01
- **AI 可做** — 调整评分可见性
- **仅在以下情况询问** — 评分来源缺失或相互矛盾
- **禁止** — 捏造评分或数量

<a id="block-recently-viewed"></a>

### 最近浏览

[`blocks/recently-viewed.liquid`](../core/theme/blocks/recently-viewed.liquid) · 仅在获准后保存本机浏览记录

- **页面与位置** — `*` · L7 · H7
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 区块展示方式 `display` (select) · 展示标题 `heading` (text)
- **预设** — 最近浏览的商品
- **数据** — `block.settings.tone` · `settings.remember_products` · `block.settings.display` · `block.settings.heading` · `product.featured_image`
- **前提** — 许可与本地浏览记录
- **紧凑布局参考** — 46 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — H01
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 上传历史或绕过同意

<a id="snippet-recipient"></a>

### 礼品卡收件人

[`snippets/recipient.liquid`](../core/theme/snippets/recipient.liquid) · 获取礼品卡发送信息

- **页面与位置** — `*` · S4
- **父级** — `product-form`
- **子级** — —
- **设置** — —
- **数据** — `product.gift_card?`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 编造收件人资料或在取消勾选后发送

<a id="section-recommendations"></a>

### 商品推荐

[`sections/recommendations.liquid`](../core/theme/sections/recommendations.liquid) · 展示相关或搭配商品

- **页面与位置** — `product` · S9 · S10
- **父级** — `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 推荐商品类型 `intent` (select)
- **预设** — 商品页推荐商品
- **数据** — `section.settings.tone` · `section.settings.intent`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — G07 · G08
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 用随机商品补足推荐

<a id="block-review-summary"></a>

### 评价概览

[`blocks/review-summary.liquid`](../core/theme/blocks/review-summary.liquid) · 核对同一商品的评分和数量

- **页面与位置** — `product` · S7
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 区块展示方式 `display` (select) · 展示标题 `heading` (text)
- **预设** — 商品评价概览
- **数据** — `block.settings.tone` · `closest.product` · `reviews.rating` · `reviews.rating_count` · `custom.rating_histogram` · `block.settings.display` · `block.settings.heading`
- **前提** — 同一对象的评分与正数评价量
- **紧凑布局参考** — 98 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — E01 · E02
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 编造、推算或挪用其他商品的数据

<a id="snippet-search-field"></a>

### 搜索商品

[`snippets/search-field.liquid`](../core/theme/snippets/search-field.liquid) · 提交搜索词或打开匹配结果

- **页面与位置** — `*` · header
- **父级** — `header` · `search` · `404`
- **子级** — —
- **设置** — —
- **数据** — `search.terms` · `settings.suggestion_scope`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-search"></a>

### 搜索结果

[`sections/search.liquid`](../core/theme/sections/search.liquid) · 展示搜索结果及后续入口

- **页面与位置** — `search` · L3 · L4 · L5 · L6
- **父级** — `search`
- **子级** — `_product-card`
- **设置** — 分区或区块配色 `tone` (select) · 商品网格间距 `listing_space` (select)
- **数据** — `section.settings.tone` · `search.results` · `section.settings.listing_space` · `search.results_count` · `search.results.object_type` · `article.excerpt_or_content` · `page.content`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-section-layout"></a>

### 区段间距和宽度

[`snippets/section-layout.liquid`](../core/theme/snippets/section-layout.liquid) · 仅在修改后应用局部间距、宽度和对齐

- **页面与位置** — `*` · body
- **父级** — `_blocks` · `article-row` · `article` · `blog` · `collection-tiles` · `columns` · `contact` · `content` · `coupon` · `custom-liquid` · `featured-product` · `featured-products` · `gift-finder` · `hero` · `page` · `picture-text` · `product-details` · `services` · `shortcuts` · `slideshow`
- **子级** — —
- **设置** — —
- **数据** — —
- **前提** — 启用的内容
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-services"></a>

### 配送与退货

[`sections/services.liquid`](../core/theme/sections/services.liquid) · 复用商家说明的店铺条款

- **页面与位置** — `*` · H7
- **父级** — `*`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 客服时间 `support` (text) · 保修说明 `warranty` (text) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 配送与退货服务栏
- **数据** — `section.settings.tone` · `section.settings.support` · `section.settings.warranty` · `commerce-facts`
- **前提** — 商家提供至少一项条款
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — G05
- **AI 可做** — 调整布局 · 直接采用商家提供的服务条款
- **仅在以下情况询问** — 指定服务条款缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="section-shortcuts"></a>

### 系列快捷入口

[`sections/shortcuts.liquid`](../core/theme/sections/shortcuts.liquid) · 展示菜单、自选系列或商品所属系列，可附加系列目录和博客入口

- **页面与位置** — `*` · H2
- **父级** — `*`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 仅未搜索或无结果时显示 `empty_only` (checkbox) · 快捷入口样式 `link_style` (select) · 快捷入口菜单 `destinations` (link_list) · 按链接顺序选择系列 `selection` (collection_list) · 仅使用指定入口 `selected_only` (checkbox) · 显示全部系列入口 `show_directory` (checkbox) · 指南页面 `guide_page` (page) · 本行博客 `journal` (blog) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 系列快捷入口
- **数据** — `section.settings.tone` · `collections` · `section.settings.empty_only` · `section.settings.link_style` · `section.settings.destinations` · `section.settings.guide_page` · `section.settings.selection` · `section.settings.selected_only` · `section.settings.journal` · `section.settings.show_directory` · `routes.collections_url` · `product.collections` · `request.path`
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — A04 · B03 · B05
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-signup"></a>

### 邮件注册

[`snippets/signup.liquid`](../core/theme/snippets/signup.liquid) · 征得明确邮件订阅许可

- **页面与位置** — `*` · footer · H7
- **父级** — `newsletter` · `footer` · `password`
- **子级** — —
- **设置** — —
- **数据** — `title`
- **前提** — 标题
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — A10
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="block-size-guide"></a>

### 尺码指南

[`blocks/size-guide.liquid`](../core/theme/blocks/size-guide.liquid) · 选择尺码页或填写表头和数据

- **页面与位置** — `*` · S4 · S8
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 尺码指南页面 `guide` (page) · 尺码指南关联选项 `option_name` (text) · 表格内容 `rows` (textarea) · 展示标题 `heading` (text)
- **预设** — 商品尺码指南
- **数据** — `block.settings.guide` · `block.settings.option_name` · `block.settings.rows` · `block.settings.tone` · `block.settings.heading`
- **前提** — 页面或完整表格
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — —
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 编造、推算或挪用其他商品的数据

<a id="section-slideshow"></a>

### 手动轮播

[`sections/slideshow.liquid`](../core/theme/sections/slideshow.liquid) · 展示最多六张推广图，顾客用按钮或滑动切换，不自动播放

- **页面与位置** — `*` · body · H1
- **父级** — `*`
- **子级** — `_slide`
- **设置** — 分区或区块配色 `tone` (select) · 图片比例 `framing` (select) · 上方留白 `space_above` (select) · 下方留白 `space_below` (select) · 内容宽度 `section_width` (select) · 文字对齐 `alignment` (select)
- **预设** — 手动轮播
- **数据** — `section.settings.tone` · `section.settings.framing` · `section.settings.space_above` · `section.settings.space_below` · `section.settings.section_width` · `section.settings.alignment`
- **前提** — 启用的内容
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="block-specs"></a>

### 规格参数

[`blocks/specs.liquid`](../core/theme/blocks/specs.liquid) · 显示规格值，单位和测量方法可选

- **页面与位置** — `product` · S8
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 展开商品参数 `expanded` (checkbox) · 展示标题 `heading` (text)
- **预设** — 商品规格参数表
- **数据** — `block.settings.tone` · `closest.product` · `custom.specifications` · `block.settings.expanded` · `block.settings.heading`
- **前提** — 名称和值
- **紧凑布局参考** — 44 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — F09
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 编造、推算或挪用其他商品的数据

<a id="block-steps"></a>

### 使用步骤

[`blocks/steps.liquid`](../core/theme/blocks/steps.liquid) · 按顺序说明流程

- **页面与位置** — `*` · S8 · H4 · L7
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — `_step`
- **设置** — 分区或区块配色 `tone` (select) · 展示标题 `heading` (text) · 区块展示方式 `display` (select)
- **预设** — 使用步骤
- **数据** — `block.settings.heading` · `block.settings.tone` · `block.settings.display`
- **紧凑布局参考** — 47 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — F06
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 发布不完整的证据

<a id="snippet-sticky-buy"></a>

### 手机购买栏

[`snippets/sticky-buy.liquid`](../core/theme/snippets/sticky-buy.liquid) · 确保购买入口可达

- **页面与位置** — `*` · S5
- **父级** — `product-form`
- **子级** — —
- **设置** — —
- **数据** — `product.featured_image`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — G03
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="block-stock"></a>

### 库存提醒

[`blocks/stock.liquid`](../core/theme/blocks/stock.liquid) · 按跟踪库存和门槛显示少量库存

- **页面与位置** — `product` · S6
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select)
- **预设** — 商品页低库存余量
- **数据** — `block.settings.tone` · `closest.product` · `variant.inventory_quantity` · `variant.inventory_policy` · `variant.inventory_management` · `settings.low_stock_threshold`
- **前提** — 跟踪库存、数量大于零且不超过设置的门槛、不超卖
- **紧凑布局参考** — 48 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — C05
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 编造、推算或挪用其他商品的数据

<a id="snippet-storefront"></a>

### 店铺插画

[`snippets/storefront.liquid`](../core/theme/snippets/storefront.liquid) · 开店前欢迎访客

- **页面与位置** — `*` · H1
- **父级** — `hero` · `password` · `picture-text`
- **子级** — —
- **设置** — —
- **数据** — —
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-story-copy"></a>

### 图文和按钮

[`snippets/story-copy.liquid`](../core/theme/snippets/story-copy.liquid) · 显示商家文案及完整链接

- **页面与位置** — `*` · body
- **父级** — `picture-text` · `_column` · `_slide`
- **子级** — —
- **设置** — —
- **数据** — —
- **前提** — 启用的内容
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-swatch"></a>

### 色样

[`snippets/swatch.liquid`](../core/theme/snippets/swatch.liquid) · 显示给定的颜色或图案

- **页面与位置** — `*` · S4 · card
- **父级** — `_product-card` · `choices`
- **子级** — —
- **设置** — —
- **数据** — `choice.swatch`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — F03
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 按名字猜颜色

<a id="block-testimonial"></a>

### 顾客心声

[`blocks/testimonial.liquid`](../core/theme/blocks/testimonial.liquid) · 获授权的引语与公开署名，来源可选

- **页面与位置** — `*` · S7 · H7
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 顾客原话 `quote` (textarea) · 引文下方署名 `author` (text) · 顾客证言来源 `source` (url) · 区块展示方式 `display` (select)
- **预设** — 顾客证言
- **数据** — `block.settings.quote` · `block.settings.author` · `block.settings.source` · `block.settings.tone` · `block.settings.display`
- **紧凑布局参考** — 47 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — E03
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 获授权的引语或公开署名缺失或相互矛盾
- **禁止** — 虚构顾客或删去批评

<a id="block-text"></a>

### 文字

[`blocks/text.liquid`](../core/theme/blocks/text.liquid) · 用富文本说明

- **页面与位置** — `*` · body
- **父级** — `content` · `_blocks` · `group`
- **子级** — —
- **设置** — 正文内容 `text` (richtext)
- **预设** — 正文段落
- **数据** — `block.settings.text`
- **前提** — 富文本
- **紧凑布局参考** — 24 px
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 改善可读性
- **仅在以下情况询问** — 店铺条款缺失或相互矛盾
- **禁止** — 虚构保修

<a id="snippet-theme-media"></a>

### 主题配图

[`snippets/theme-media.liquid`](../core/theme/snippets/theme-media.liquid) · 为横幅或图文分区提供可选的主题配图

- **页面与位置** — `index` · H1 · body
- **父级** — `hero` · `picture-text`
- **子级** — —
- **设置** — —
- **数据** — `placement` · `link` · `priority` · `loading` · `count`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 品牌素材缺失或相互矛盾
- **禁止** — 捏造宣传内容

<a id="snippet-theme-tokens"></a>

### 主题配色和尺寸

[`snippets/theme-tokens.liquid`](../core/theme/snippets/theme-tokens.liquid) · 推导无障碍配色和布局变量

- **页面与位置** — `*` · layout
- **父级** — `password` · `theme`
- **子级** — —
- **设置** — —
- **数据** — `settings.palette` · `settings.body_font` · `settings.heading_font` · `settings.motion` · `settings.density` · `settings.page_width` · `settings.corner_style` · `settings.button_style` · `settings.picture_fit` · `settings.picture_background` · `settings.larger_text`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — —
- **AI 可做** — 通过调色板修改主色 · 只改 corner_style 即可调整全店圆角
- **仅在以下情况询问** — 指定设置或数值缺失或相互矛盾
- **禁止** — 降低对比度要求 · 用独立样式覆盖全局圆角设置

<a id="block-timeline"></a>

### 品牌历程

[`blocks/timeline.liquid`](../core/theme/blocks/timeline.liquid) · 按商家指定顺序展示最多八个品牌里程碑

- **页面与位置** — `*` · body
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — `_milestone`
- **设置** — 展示标题 `heading` (text)
- **预设** — 品牌历程
- **数据** — `block.settings.heading`
- **前提** — 至少一项有标题或说明
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — —
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 虚构年份或事件

<a id="snippet-unit-price"></a>

### 单位价格

[`snippets/unit-price.liquid`](../core/theme/snippets/unit-price.liquid) · 比较等量商品

- **页面与位置** — `*` · bag · card · S1
- **父级** — `cart-lines` · `price`
- **子级** — —
- **设置** — —
- **数据** — `item.unit_price_measurement`
- **空状态** — 隐藏
- **冲突** — —
- **模块与优先级** — C06
- **AI 可做** — 调整布局
- **仅在以下情况询问** — 必要店铺设置缺失或相互矛盾
- **禁止** — 猜测单位

<a id="block-video"></a>

### 视频演示

[`blocks/video.liquid`](../core/theme/blocks/video.liquid) · 展示带字幕的演示视频

- **页面与位置** — `*` · S8 · H6
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select) · 视频和封面 `film` (video) · YouTube 或 Vimeo 链接 `external_film` (video_url) · 视频封面 `poster` (image_picker) · 视频标题 `heading` (text) · 区块展示方式 `display` (select)
- **预设** — 视频演示
- **数据** — `block.settings.film` · `block.settings.heading` · `block.settings.tone` · `block.settings.display` · `block.settings.poster` · `block.settings.external_film`
- **前提** — 带字幕的上传视频或 YouTube 或 Vimeo 链接
- **紧凑布局参考** — 47 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — F07
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 自动播放有声视频

<a id="block-viewers"></a>

### 实时浏览

[`blocks/viewers.liquid`](../core/theme/blocks/viewers.liquid) · 展示最近五分钟内测得的去重会话数

- **页面与位置** — `product` · S6
- **父级** — `content` · `_blocks` · `group` · `product-details` · `product`
- **子级** — —
- **设置** — 分区或区块配色 `tone` (select)
- **预设** — 商品实时浏览人数
- **数据** — `block.settings.tone` · `closest.product` · `custom.live_viewers` · `custom.viewers_updated_at`
- **前提** — 五分钟以内的正数去重会话读数
- **紧凑布局参考** — 29 px
- **空状态** — 隐藏，仅在编辑器提示
- **冲突** — 同一位置重复信息
- **模块与优先级** — E08
- **AI 可做** — 在本位置调整布局和标签
- **仅在以下情况询问** — 必要内容或依据缺失或相互矛盾
- **禁止** — 编造、推算或挪用其他商品的数据
