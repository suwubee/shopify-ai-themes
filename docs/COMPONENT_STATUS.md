# Component status

80 · built 39 · shared 15 · later 5 · app 16 · outside 5 · Declined designs 12

Generated from the registry. Defaults describe core placements. Data requirements still apply. Optional placements are suggestions.

## 1. In the theme (54)

| ID | Need | Component | Place | Default | Supply |
|---|---|---|---|---|---|
| A01 | Single announcement | _announcement | Announcement | Yes | Announcement text |
| A02 | Free shipping terms | commerce-facts | Announcement / bag | Yes | Stated storewide shipping threshold |
| A04 | Seasonal gift navigation | navigation, shortcuts | Header / H2 | No | Occasion menu links |
| A05 | First order benefit | coupon | H4 / bag | No | First order code with a headline or terms |
| A06 | Regional service | localization | Header / footer | Yes | Enable multiple languages or countries |
| A09 | Help and contact | contact, _footer-text | S6 / footer | Yes | Contact page or footer contact details |
| A10 | Newsletter signup | newsletter, signup | Footer / password | Yes | Enable footer or launch signup, or supply a signup title |
| B01 | Shoppable lead | hero, quick-action | H1 | Yes | Catalog or a selected product |
| B02 | Split scene | hero | H1 / feature | Yes | Lead picture and collection |
| B03 | Category shortcuts | shortcuts, collection-tiles | H2 / directory / guide / product | Yes | Menu, populated collections or product memberships. Optional page, directory and blog. |
| B04 | Shop by task | gift-finder | H2 | No | Task and collection links |
| B05 | Shop by budget | navigation, shortcuts | H2 | No | Menu links to actual price filters |
| B06 | Top five | ranking | H5 | No | Sales-ordered collection, country, period and basis |
| B07 | Guided question | gift-finder | H4 | No | Question and answers with destinations |
| B08 | Buying guide | content, picture-text, columns, article-row | After H4 / L7 | No | Reviewed guide content |
| B09 | Shop the scene | lookbook | Feature / after S8 | No | Scene and available tagged items |
| C01 | Search suggestions | predictive-search | Header / search | Yes | Search term and available resources |
| C03 | Category filters | filters | L3 | Yes | Storefront filters and optional samples |
| C04 | Quick filter | filters | L3 / H2 | Yes | Enabled single filter |
| C05 | Status badge | badge, stock | Card image | Yes | Availability, valid markdown or tracked low stock |
| C06 | Unit and pack price | unit-price | Card price | Yes | Unit measurement and price |
| C07 | Card rating | rating | Card title | Yes | Rating and count |
| C08 | Quick add | _product-card, quick-action | Card action | Yes | A single-variant product, available with no extra choices |
| C10 | Empty results | no-results | L6 | Yes | Empty result set |
| D01 | Offer summary | _offer | S3 | Yes | Offer note if no higher priority deal |
| D02 | Reference price and savings | price | S1 / card | Yes | Higher compare-at price |
| D03 | Quantity tiers | quantity-breaks, _offer, quantity, cart-lines | S3 | Yes | Variant rules and breaks, eligible one-time units in the cart |
| D06 | Deadline | deadline, campaign | Inside S3 / H4 | No | Label and end with UTC offset |
| D07 | Copy coupon | coupon, campaign, _offer | H4 / S3 | Yes | Code plus a headline or terms. The default product offer also reads custom.campaign |
| D10 | Recurring delivery | product-form | S4 before buy | Yes | Variant allocations, frequencies and provider renewal terms |
| E01 | Rating summary | rating, review-summary | S2 | Yes | Product rating and count |
| E02 | Star distribution | review-summary | S7 top | No | Five counts matching total and mean |
| E08 | Current viewers | viewers | S6 | No | Fresh deduplicated viewer count and time |
| E09 | Origin and certification | origin | S6 / S8 | No | Origin, subject, review date and proof link |
| E10 | Brand comparison | comparison | Late home / S8 | No | Subjects, comparable rows, method, date and source |
| F01 | Key specification | product, _product-card, featured-product | S2 / card | Yes | custom.key_spec as text or an ordered list. Set spec_count for cards. |
| F02 | Scale reference | gallery | S0 | Yes | Product media showing scale |
| F03 | Swatches | swatch | S4 / card | Yes | Option value swatches |
| F05 | Before and after | before-after | S8 | No | Two images, matching conditions and source |
| F06 | Instructions | steps | S8 | No | Instructions in _step children |
| F07 | Short demonstration | video | S0 / S8 | No | Captioned upload or YouTube or Vimeo link |
| F08 | In the box | box-contents | S8 / near S1 | No | custom.box_contents |
| F09 | Specification table | specs | S8 / C09 | No | custom.specifications rows. Market and Trail include the table on products. |
| F10 | Common questions | faq, _faq | S8 / late home | No | Question and answer pairs |
| G01 | Add to cart | product-form, quick-action | S5 / H1 | Yes | Sellable variant with completed choices and any required personalisation |
| G02 | Accelerated checkout | product-form, cart-summary | After S5 / bag | Yes | Express checkout enabled and Shopify controls available on the product, cart page or drawer |
| G03 | Sticky purchase | sticky-buy | Mobile S5 mirror | Yes | Buyable selection and main action out of view |
| G04 | Delivery estimate | delivery, commerce-facts | S6 | Yes | Delivery window or policy |
| G05 | Service and returns | promises, services, commerce-facts | S6 / H7 | Yes | Stated terms, such as a returns window in returns |
| G06 | Shipping progress | _free-shipping, commerce-facts | Before bag total | Yes | Positive threshold in whole shop currency units |
| G07 | Complementary items | recommendations, add-ons | S9 / below cart lines | Yes | Available complementary products |
| G08 | Alternatives | recommendations, add-ons | S10 / sold out | Yes | Available related items |
| G10 | Discount breakdown | cart-summary, cart-lines | Bag summary | Yes | Confirmed line prices, allocations and order total in the active currency |
| H01 | Recently viewed | recently-viewed | After L5 / late home | No | Enable history, grant preference consent and visit products |

## 2. Not in the theme yet (26)

Most broadly useful first within each group. S, M and L estimate theme work only, excluding services. The cart page and drawer already accept eligible app blocks. The app supplies the service. Other hooks indicate possible placements.

### theme-later (5)

| ID | Need | Why | Requires | Provider | Hook | Effort |
|---|---|---|---|---|---|---|
| H02 | Wishlist | Saved items need a separate consent and removal flow. | Product IDs, local permission, clear and restore controls | theme later | L4 _product-card + page | L |
| C09 | Compare tray | Specs differ across categories. | Comparable category, custom.specifications, unit conversion | theme later | L4 _product-card + specs | L |
| F04 | Compatibility check | Guessing compatibility can cause wrong orders. | Model IDs, protocols and exception matrix | metaobject | S4 custom.compatibility | M |
| B10 | New arrivals | Creation time does not prove first availability. | First sellable date and display window | metaobject | H6 featured-products + custom.first_available_at | S |
| A03 | Campaign link | Expiry must restore the original menu destination. | Menu item, collection, end instant and fallback link | theme later | Header navigation | S |

### app-candidate (16)

| ID | Need | Why | Requires | Provider | Hook | Effort |
|---|---|---|---|---|---|---|
| H03 | Back in stock | A theme cannot send a later alert. | Variant restock event, opt-in and unsubscribe service | mail service | S6 product @app | M |
| E03 | Written and photo reviews | Review submission and moderation require storage. | Moderated reviews with product, date and photo rights | app | S7 product-details @app | M |
| D08 | Fixed bundle | Component stock must stay synchronized. | Bundle variant, component ratios and inventory sync | app | S8 product @app | M |
| D04 | Gift with purchase | Gift eligibility must hold at checkout. | Gift variant inventory and validated discount rule | app | S6 product @app | M |
| H06 | Points estimate | Members need a real balance and earning rules. | Member ledger and eligible subtotal API | app | cart / cart-drawer @app (between lines and totals) | S |
| C02 | Popular searches | The theme has no aggregate search log. | Reviewed anonymous term counts and reporting period | app | Header search-field | S |
| D09 | Mix and match | The server must reject invalid sets. | Allowed variants, counts, validation and pricing service | app | S6 product @app | L |
| D05 | Cheapest item deal | A browser cannot allocate a binding discount. | Eligible line set and Shopify discount allocations | app | S3 _offer + bag cart-lines | M |
| A08 | Member benefits | Membership cannot be inferred from a visit. | Signed-in member tier and current terms | app | Footer @app | S |
| E07 | Units sold | Gross orders overstate final sales. | Net units after returns by product, period and country | metaobject | S2 custom.net_sales | S |
| E04 | Customer gallery | Customers can withdraw photo permission. | Revocable licenses and product-linked images | app | S7 product-details @app | M |
| G09 | Optional service | Service charges must follow the parent line. | Service variant, line linkage and removal rules | app | cart / cart-drawer @app (between lines and totals) | M |
| H04 | Price alert | Price watching needs background events. | Variant price history, consent and delivery frequency | mail service | S6 product @app | M |
| E06 | Merchant reply | Replies need authenticated authors. | Public reply keyed by moderated review ID | app | S7 product-details @app | S |
| E05 | Review themes | Summaries need representative evidence. | Review sample, balanced summaries and source links | app | S7 product-details @app | M |
| A07 | Campaign greeting | URL parameters do not prove entitlement. | Validated campaign attribution and approved landing copy | app | H1 hero | S |

### outside (5)

| ID | Need | Why | Requires | Provider | Hook | Effort |
|---|---|---|---|---|---|---|
| H08 | Buy again | Order history lives in accounts. | Authenticated orders and current variants | customer account extension | Account order detail extension | S |
| H07 | Post-purchase pairing | The order is already confirmed. | Thank-you target and separate eligible product links | checkout extension | Thank you extension | S |
| H10 | Review invitation | Delivery happens after the storefront session. | Delivery event, consent and unbiased invitation | mail service | Fulfilment webhook → mail | S |
| H05 | Replenishment reminder | Repeat reminders require scheduling. | Order date, usage interval and opt-out scheduler | mail service | Account opt-in → mail | S |
| H09 | Referral reward | Referral credit needs attribution and fraud checks. | Referral IDs, verified conversions and credit ledger | customer account extension | Account referral extension | M |

## 3. Declined designs

| Design | Merchant words | Why | Alternative |
|---|---|---|---|
| Resetting timer | evergreen urgency / 每次十分钟 | Reloading misstates expiry. | deadline with one absolute end |
| Invented stock or viewer counts | only two left, watching now / 仅剩两件、正在浏览 | Random values mislead shoppers. | stock or viewers with live evidence |
| Random sale alerts | someone bought / 刚刚下单 | An imaginary order is false proof. | ranking with net sales |
| Fabricated reviews or badges | five stars / 五星好评 | An unearned rating or badge misrepresents experience. | review-summary or a permitted testimonial |
| Preselected or automatic extras | preselect add-on, add a gift automatically / 预选附加项、自动加赠 | A charge requires a choice. | add-ons with explicit selection |
| Hidden renewal | hide recurring fee / 隐藏续费 | Buyers need the billing interval. | product-form with plan terms |
| Entry overlay | welcome popup / 首屏弹窗 | It covers products before a shopper can browse. | Inline newsletter or coupon. A dismissible prompt after interaction with remembered dismissal could follow later. (theme-later) |
| Prize wheel | spin to win / 幸运大转盘 | The theme cannot audit odds or issue awards. | coupon with fixed terms |
| Sound on entry | autoplay sound / 自动外放 | Unexpected audio removes control. | video poster with play control |
| Badge pile | show every badge / 角标叠加 | Stacking hides the product and its strongest signal. | badge priority |
| Fictitious markdown | inflate compare-at / 抬高划线价 | It invents savings. | price with verified reference |
| Unverified trust seal | trust stamp / 权威认证 | A seal implies an independent check. | origin with proof or promises with real terms |
