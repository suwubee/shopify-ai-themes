# Marketing components

[简体中文](MARKETING.zh-CN.md) · [Design method](METHOD.md) · [Lessons](LESSONS.md)

Act on the merchant’s stated facts about their shop. Apply the requested display change, then say in one line what to check. Ask only if a required value is missing or two statements conflict. For a stated 30-day return window, set `returns` and check the product page and services strip. Keep the supplied terms intact.

The slots, priorities, evidence checks and proposed fields below are **our conventions**. Links to Shopify describe platform behaviour. The catalogue covers 80 ways to serve a need. Check [the registry](../core/registry/) and the component schema before promising that a particular theme already supports one.

## Place the message

Write down the question, page, parent, source, eligibility, expiry, height and empty state. Add a button only if it has a result. A country of origin needs no click. A rating can link to the reviews when there are reviews to read.

- Keep one announcement above navigation. On home, lead with H1, shortcuts H2 and a real shelf H3. Put a coupon or question at H4, ranking at H5, a second shelf at H6 and service terms at H7.
- On listings, keep filters in L3, products in L4, pagination in L5, recovery in L6 and long content in L7. Give a card a single promotional signal.
- On product pages, follow media S0, identity and price S1, evidence S2, offer S3, choices S4 and purchase S5 with fulfilment S6, reviews S7, details S8, complements S9 and alternatives S10. Use the cart or drawer (“bag”) to confirm costs. Never place an upsell between total and checkout.

These are positions in a design. A single section can cover several. For a new integration, check the allowed host and remeasure the [first screen](METHOD.md) with the longest terms. [Shopify app blocks](https://shopify.dev/docs/storefronts/themes/architecture/blocks/app-blocks) require host support. Reserve space for them only where their output helps the current decision.

The cart page and drawer each accept `@app` between lines and totals in a nonempty cart. The page uses a JSON template. The drawer uses an `aside` [section group](https://shopify.dev/docs/storefronts/themes/architecture/section-groups). Both are dynamic. Shopify excludes statically rendered sections. Check the app's [template and group restrictions](https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration) for each placement. Keep app forms separate from checkout. Test opt-in, removal and reinitialisation after section refresh. An installed app supplies protection, gift wrap or points.

Use only merchant-supplied dates and events for Brand timeline. The preset leaves years empty. Use Collection tiles for ordered categories and Picture beside text, Equal columns or Latest articles for a buying guide. Use manual Promotional slides for distinct destinations. Keep one action per slide. The Video demonstration preset accepts an authorised, captioned upload or a YouTube or Vimeo link. The title and poster are optional. No provider frame loads before the shopper opens it.

Featured product reuses the purchase flow and automatic offers. Gift cards link to the product page. Products marked `custom.requires_customization` use the configured text field here. Leave its label blank to direct shoppers to the product page for mandatory app input. Apps and reviewed Custom Liquid can sit below the controls. Never use custom code to bypass purchase terms or evidence requirements.

### Purchase choices and checkout

Set `cart_mode` to `drawer` (default) or `page`. The normal cart route works in either mode. `dynamic_checkout` controls eligible express buttons on products and both cart surfaces. Shopify supplies installment terms and payment methods. Leave checkout available when no method qualifies. Wait for note and quantity confirmation before handing off.

Use `show_identifiers` for the vendor and selected SKU. For a product marked `custom.requires_customization`, set a public `personalization_label`, the `personalization_limit` (1–100, default 40) and optionally `personalization_required`. Leave the label blank when an app owns the field. Do not use a private key, brackets or a reserved gift property as a label. Test two messages on one variant. Enforce mandatory input on other sales channels and direct API requests separately.

Count the variant across lines for order limits. Count one-time units for volume prices. The amount on Add to cart prices the additional units, while Shopify can also reprice existing units. Review the confirmed cart. Show the provider’s frequency, description and later price when supplied. Check renewal and cancellation terms in the subscription service before launch.

### Pick the first eligible message

Filter out incomplete, expired, irrelevant and conflicting records **before** sorting. Check the selected variant, availability, customer eligibility, plan, market and currency again after any change. Remove all markup, spacing and dead links when no record survives.

1. For one purchase decision use **D03 quantity tiers → D07 valid code → D04 available gift → D01 verified note**. Stop at the first supported option. Several tiers describe one offer. D06 is part of its parent. D02 belongs with the price. A special campaign can replace the S3 choice with a different single deal.
2. For one card use **sold out → sale → tracked low stock → verified bestseller → verified new arrival**. If there is a badge, skip a separate volume chip. Never advertise a whole range based on a different variant's markdown.
3. For cart costs use the confirmed response. If an estimate disagrees, withdraw it and investigate. Keep checkout available.

The base [offer block](../core/theme/blocks/_offer.liquid) checks D03, then D07 for products without plan choices, then D01. The [coupon section](../core/theme/sections/coupon.liquid) is separate. The [card badge](../core/theme/snippets/badge.liquid) covers the first three statuses. With consistent selling and compare-at prices it rounds savings down to a whole percent. A reduction below one percent keeps the label alone. Adding an editor setting alone cannot enable a missing offer.

## Evidence rules

| Claim | Minimum evidence and failure behaviour |
| --- | --- |
| Urgency | Require a label and a real future end with seconds and UTC offset. Start is optional and inclusive. Hide at expiry, including in an open tab. Never restart on reload. |
| Stock | Check [variant availability, tracking and inventory policy](https://shopify.dev/docs/api/liquid/objects/variant). For low stock require a positive tracked count at or below an approved threshold and no continued selling after depletion. Never invent scarcity or imply a cart hold. |
| Viewers | Require deduplicated active sessions for this product, an observation time and a defined freshness interval. Label the measured unit. Hide zero, stale, future or missing readings. Never seed or randomise them. |
| Sales and rankings | Record product scope, market, window, unit, cancellations and returns. Rank by the same net measure throughout. A curated list can be called “Selected products”. Never relabel it as sales. |
| Reviews | Use a real score, scale and positive count for the same object. Verify that five buckets sum to the count and their weighted mean rounds to the displayed score. If only the breakdown fails, retain the independently trusted summary. Keep critical reviews and source links. |
| Discounts | For savings compare like quantities of the same variant, plan, market, currency and period. Confirm eligibility, exclusions, combination rules and treatment of existing items. Omit an unsupported saving. |
| Coupon | Require a real code and either a headline or terms. Keep all restrictions. A copy button says **“Copied”**, never **“Applied”**. Wait for clipboard success. If denied, leave the code visible and selectable. A separate submission can request a code through the [Cart API](https://shopify.dev/docs/api/ajax/reference/cart). A request alone proves no saving. |
| Comparisons and certificates | Name the **subjects, basis and date**. Keep source, method, unit and scope with each claim. Match conditions in before-and-after pictures. Label a package certificate as covering the package. Omit any unsupported claim. |

**Check the arithmetic with a sample cart.** Suppose a verified price schedule quotes USD 48.00 for one unit and USD 38.40 each for three. Three cost USD 115.20. If one is already in the cart at USD 48.00 and the rule reprices all three, choosing a target of three adds **two** units and increases the total by **USD 67.20**. Savings against three at the regular price are **USD 28.80**. Label quantity added, amount added, final total and saving separately. This example assumes the rule counts items already in the cart.

The [shipping display](../core/theme/snippets/commerce-facts.liquid) compares the current cart total after discounts with `free_shipping` in whole shop currency units. For “free shipping at $80” in a USD shop, save 80 immediately. Then give one check, for example “Compare the cart page and drawer at $79 and $80 against checkout.” The bar hides for other currencies, an empty cart or a zero threshold. If the merchant specifies exclusions or a different calculation, the simple bar cannot express them. Use the policy link or a matching rate service. A theme edit leaves Shopify rates unchanged.

## Decide who supplies the data

| Family | Inputs to collect |
| --- | --- |
| A · Site messages | Market, valid destinations, terms, campaign window, service hours, language choices and the consent process. Use [localization](https://shopify.dev/docs/api/liquid/objects/localization) for available choices. |
| B · Discovery | Menus, nonempty collections, available products, rights to imagery, destination mappings, dates and a separate ranking source. |
| C · Search and lists | Query, [suggestions](https://shopify.dev/docs/api/ajax/reference/predictive-search), [filters](https://shopify.dev/docs/storefronts/themes/navigation-search/filtering/storefront-filtering), counts, sort, current prices, variants, units and review aggregates. Keep anonymous trends separate from search results. |
| D · Offers | [Variant prices and quantity breaks](https://shopify.dev/docs/api/liquid/objects/variant), rule ID, eligible items, tiers, currency, gift stock, plan terms and dates. |
| E · Evidence | Review owner, scale, sample, source, permission, aggregation method, market, time window and expiry. |
| F · Product knowledge | Measured specifications, units, package contents, model exceptions, licensed media and reviewed instructions. |
| G · Purchase and fulfilment | Selection, [cart totals](https://shopify.dev/docs/api/liquid/objects/cart), [line allocations](https://shopify.dev/docs/api/liquid/objects/line_item), destination, policy and [recommendation relationships](https://shopify.dev/docs/api/ajax/reference/product-recommendations). |
| H · Retention | Permitted history, customer choice, event time, scope of consent, cancellation route and a service responsible for delivery or rewards. |

Keep layout, tone and editorial choices in settings. Keep product facts with the product and differences with the variant. Use existing catalogue fields and applicable [standard definitions](https://shopify.dev/docs/apps/build/metafields/list-of-standard-definitions) first. Store reusable structured records once and reference them. Keep personal history, consent logs, private evidence and credentials out of public theme data.

### Metafield plan

The first six rows are Shopify standard definitions. The remaining `custom` keys are proposals using [Shopify types](https://shopify.dev/docs/apps/build/metafields/list-of-data-types). Check existing definitions, owner and storefront access before wiring them up. Define the referenced records too. Creating a field does not connect it to a template. The base reads [product ratings](../core/theme/snippets/rating.liquid) and [the product's key specification](../core/theme/sections/product.liquid).

| Namespace and key | Shopify type | Owner | Use |
| --- | --- | --- | --- |
| `reviews.rating` | `rating` | Product or variant | Score and scale for this owner. |
| `reviews.rating_count` | `number_integer` | Product or variant | Count from the same population as the score. |
| `descriptors.subtitle` | `single_line_text_field` | Product or variant | Brief product summary. |
| `descriptors.care_guide` | `multi_line_text_field` | Product or variant | Apparel care instructions. |
| `shopify--discovery--product_recommendation.complementary_products` | `list.product_reference` | Product | Curated additions (G07). |
| `shopify--discovery--product_recommendation.related_products` | `list.product_reference` | Product | Curated alternatives (G08). |
| `custom.key_spec` | `single_line_text_field` or `list.single_line_text_field` | Product | Short measurements shared by all variants. The first appears on the product page. Compare and Summary cards use `spec_count` (1–3, default 1) in list order. Include units. Long text is truncated on cards. |
| `custom.specifications` | `list.metaobject_reference` | Product or variant | Ordered rows with a label and value, plus a unit and measurement method when applicable. |
| `custom.box_contents` | `multi_line_text_field` | Product or variant | Shipped items, counts and exclusions. |
| `custom.gift_scene` | `file_reference` | Product | Approved scene image. Restrict to images. |
| `custom.gift_packaging` | `single_line_text_field` | Product or variant | What wrapping is included or sold separately. |
| `custom.requires_customization` | `boolean` | Product | Block quick add when personal input is needed. |
| `custom.compatibility` | `list.metaobject_reference` | Variant | Supported models, protocols, exceptions and evidence. |
| `custom.rating_histogram` | `list.number_integer` | Same as score | Five nonnegative counts, five stars down to one. |
| `custom.review_summary` | `metaobject_reference` | Product | Balanced text, period, sample and source links. |
| `custom.sales_window` | `metaobject_reference` | Product or collection | Market, period, net units, basis and expiry. |
| `custom.live_viewers` | `number_integer` | Product | Deduplicated active sessions, valid only with a fresh timestamp. |
| `custom.viewers_updated_at` | `date_time` | Product | Last observation from the same update. Reject future timestamps. |
| `custom.origin_proof` | `metaobject_reference` | Product or variant | Documented origin, covered item, reference and review date. |
| `custom.certifications` | `list.metaobject_reference` | Product or variant | Subject, issuer, scope, evidence and validity. |
| `custom.comparisons` | `list.metaobject_reference` | Product | Subjects, method, units, source and date for each row. |
| `custom.campaign` | `metaobject_reference` | Product or collection | Code plus a headline or terms, with optional scope and dates. |
| `custom.quantity_offers` | `json` | Variant | Optional display mirror with rule ID, scope, tiers, currency and expiry. Empty list opts out. |
| `custom.shipping_terms` | `list.metaobject_reference` | Shop | Per market and method, include currency, eligible subtotal basis, threshold and policy link. |

### Fields consumed by the blocks

For specifications, box contents and origin, the selected variant takes precedence over shared product facts. Define these fields on the referenced metaobjects.

- Each `custom.specifications` row needs `label` and `value`. Add `unit` and `method` where relevant. All four use `single_line_text_field`.
- `custom.origin_proof` needs `origin` and `subject` (single-line text), `reference` (`url`) and `reviewed_at` (`date`). Name the covered item.
- For a coupon, including product `custom.campaign`, the merchant supplies `code` and either `benefit` or `terms` (single-line text). For coupons and deadlines, show identical lines once after trimming and keep distinct terms. Optional single-line fields are `campaign_id`, `time_zone` and `market` (comma-separated country codes, blank for all). Optional `starts_at` and `ends_at` use `date_time`. Apply only to eligible variants. A deadline uses `benefit` or `terms` as its label and requires `ends_at`. Manual dates include an offset, for example `2028-06-01T09:00:00+08:00`.
- Pair `custom.live_viewers` with `custom.viewers_updated_at` on the product. Only positive observations less than 300 seconds old qualify. Read rating, count and distribution from the same product.
- Viewing history defaults off and also requires Shopify preference consent. Store titles, paths and thumbnail URLs in the browser for this language and country, with a clear action. Keep prices and stock out of this history. Services can include verified support hours and warranty coverage. Delivery, returns and the shipping threshold remain global commerce facts.

A coupon without an end has no urgency. Show any supplied absolute end, check the offset across daylight saving and enforce eligibility in Shopify. Show the date in the storefront language with its UTC offset. A running deadline shows digits only during the last 14 days. Without scripts the date stays visible until the next request. For a testimonial use a permitted quote and public name. Include the original link if provided.

Update related readings together. If the source cannot guarantee a coherent snapshot, use one structured record. A shop policy can come from the merchant. Live readings still need a real data source. Never restart a timer for each visitor or invent stock, views or sales.

## What the theme cannot do on its own

- **Compute or grant the actual discount.** Show supplied prices and illustrative arithmetic. Configure [automatic or code discounts](https://shopify.dev/docs/apps/build/discounts) or use a discount app with a [Discount Function](https://shopify.dev/docs/api/functions/latest/discount). The cart and checkout determine the actual reduction.
- **Reserve stock.** An add button requests a cart change. A reservation needs an authorised inventory or order service, for example one using [inventory state changes](https://shopify.dev/docs/api/admin-graphql/latest/mutations/inventoryMoveQuantities). Never put administrative credentials in a theme.
- **Send mail or schedule notifications.** A theme can present [contact and customer forms](https://shopify.dev/docs/api/liquid/tags/form) and collect [email consent](https://shopify.dev/docs/storefronts/themes/customer-engagement/email-consent). The receiving service handles delivery. Use a notification, email automation or review app for later messages.
- **Run recurring billing or coordinate bundle inventory.** Use a subscription app with [selling plans](https://shopify.dev/docs/storefronts/themes/pricing-payments/subscriptions/add-subscriptions-to-your-theme) or a [bundle integration](https://shopify.dev/docs/apps/build/product-merchandising/bundles). Keep renewal terms visible. Use [accelerated checkout controls](https://shopify.dev/docs/storefronts/themes/pricing-payments/accelerated-checkout) only with a complete selection.
- **Own post-purchase or account workflows.** Use supported [checkout and Thank you extensions](https://shopify.dev/docs/api/checkout-ui-extensions/latest) or [customer account extensions](https://shopify.dev/docs/api/customer-account-ui-extensions/latest) for those surfaces. Verify availability before promising placement.

## All 80 modules

**Theme** means the display or action can be built in the theme with ordinary catalogue data, merchant settings and storefront features. **Data** means additional verified records, customer state or an app are needed. **Outside** means the principal action belongs to a service or another surface. A theme can still link to it. The route describes the work in the row. For instance, collecting a signup and sending a newsletter have different owners.

| ID | Module | Slot | Route | How to serve it |
| --- | --- | --- | --- | --- |
| A01 | Single announcement | Announcement | Theme | One verified message for this market. Remove when empty. |
| A02 | Free shipping terms | Announcement / bag | Theme | Use the stated threshold in shop currency. Include any stated limits. |
| A03 | Campaign link | Header / L4 | Theme | Use an active collection and fixed end. Restore ordinary navigation on expiry. |
| A04 | Seasonal gift navigation | Header / H2 | Theme | Link stocked ranges by occasion. Fall back to evergreen categories. |
| A05 | First order benefit | H4 / bag | Data | State eligibility and code. Only personalise with verified customer status. |
| A06 | Regional service | Header / footer | Theme | Offer available countries and languages. Check delivery coverage separately. |
| A07 | Campaign greeting | Landing title | Data | Match a trusted campaign to the landing item. Preserve title and price. |
| A08 | Member benefits | Footer / account link | Data | Use active loyalty terms and membership status for personal benefits. |
| A09 | Help and contact | S6 / footer | Theme | Give a working channel and hours. Offer a message form when offline. |
| A10 | Newsletter signup | Footer / password | Theme | Show purpose and unsubscribe route. Collect a voluntary signup. Delivery is separate. |
| B01 | Shoppable lead | H1 | Theme | Link one available product or range. Direct add needs a fully specified item. |
| B02 | Split scene | H1 / feature | Theme | Pair a licensed scene with the pictured item. Share the lead action. |
| B03 | Category shortcuts | H2 / directory / guide / product | Theme | Prefer menu links or chosen collections. On product pages, use real memberships and provide a directory link. |
| B04 | Shop by task | H2 | Theme | Map each task to a relevant collection or filter. Start with three. |
| B05 | Shop by budget | H2 | Theme | Link current local prices. Test whether the upper bound is included. |
| B06 | Top five | H5 | Data | Rank net units for one market and period. Show fewer if needed. |
| B07 | Guided question | H4 | Theme | Map up to three answers to destinations. Allow skip and back. |
| B08 | Buying guide | After H4 / L7 | Theme | Use reviewed advice and direct links to the relevant products. |
| B09 | Shop the scene | Feature / after S8 | Data | Map hotspots to items and separate prices. Add only chosen items. |
| B10 | New arrivals | H6 | Data | Use first availability, a defined window and current stock. Retire old labels. |
| C01 | Search suggestions | Header / search | Theme | Show products first, then optional queries, collections, articles and pages. Keep full search on failure. |
| C02 | Popular searches | Search focus | Data | Use reviewed anonymous aggregates. Label fallback categories honestly. |
| C03 | Category filters | L3 | Theme | Use returned counts, samples and removal URLs. Clear filters while preserving the term and order. |
| C04 | Quick filter | L3 / H2 | Theme | Use one reversible condition. Preserve the query when clearing it. |
| C05 | Status badge | Card image | Theme | Choose one supported signal for the displayed item. Keep the subject visible. |
| C06 | Unit and pack price | Card price | Theme | Use pack count and measured unit. Omit an unsupported unit comparison. |
| C07 | Card rating | Card title | Data | Read a valid product score, scale and count together. |
| C08 | Quick add | Card action | Theme | Require exactly one variant and no outstanding input. Otherwise open choices. |
| C09 | Compare tray | L4 bottom | Data | Keep two comparable items on mobile. Normalise units and allow removal. |
| C10 | Empty results | L6 | Theme | Keep the query, offer a reset and mark alternatives separately. |
| D01 | Offer summary | S3 | Theme | Name the eligible item, condition and where savings are settled. |
| D02 | Reference price and savings | S1 / card | Theme | Use a higher verified price for the same variant and currency. |
| D03 | Quantity tiers | S3 | Theme | Show supplied break quantities, unit prices and totals. Check the plan and cart basis. |
| D04 | Gift with purchase | S3 | Data | Verify gift variant, stock, qualifying rule, selection steps and return terms. |
| D05 | Cheapest item deal | S3 | Data | Identify the eligible set and affected unit. Use actual allocations for savings. |
| D06 | Deadline | Inside S3 / H4 | Theme | Give a label and real end with offset. Hide at expiry. |
| D07 | Copy coupon | H4 / S3 | Theme | Show the code with a headline or terms. Report clipboard success only. |
| D08 | Fixed bundle | Purchase area / S8 | Data | Read a sellable bundle with component quantities, price and availability. |
| D09 | Mix and match | Configurator before S5 | Data | Use a bundle service for allowed variants, counts and validation. |
| D10 | Recurring delivery | S4 before buy | Data | Show plan, interval, renewal price and cancellation. Keep one-time buying when offered. |
| E01 | Rating summary | S2 | Data | Use product rating and count. Link only to existing reviews. |
| E02 | Star distribution | S7 top | Data | Reconcile five buckets with the total and mean. Keep only a reliable summary on mismatch. |
| E03 | Written and photo reviews | S7 | Data | Use authorised reviews with variant and date. Retain criticism. |
| E04 | Customer gallery | S7 / after H3 | Data | Map licensed photos to items. Remove withdrawn images. |
| E05 | Review themes | S7 | Data | Link to source reviews, period and sample. Include drawbacks. |
| E06 | Merchant reply | Under review in S7 | Data | Pair a public reply with its review. Remove private details. |
| E07 | Units sold | S2 / H5 | Data | State item scope, market, net units and period. |
| E08 | Current viewers | S6 | Data | Use fresh deduplicated activity for this item. Hide stale or zero counts. |
| E09 | Origin and certification | S6 / S8 | Data | Identify the covered item and valid proof. Separate packaging from contents. |
| E10 | Brand comparison | Late home / S8 | Data | Give subjects, common basis, source and date. Remove unverified rows. |
| F01 | Key specification | S2 / card | Data | Put the decisive measurement first. Compare and Summary cards show up to three short values with units on one line. |
| F02 | Scale reference | S0 | Theme | Use a calibrated reference and repeat the dimensions in text. |
| F03 | Swatches | S4 / card | Theme | Pair the selected colour name, swatch and correct variant image. |
| F04 | Compatibility check | Before S4 | Data | Match model, protocol and exceptions. Return unknown if incomplete. |
| F05 | Before and after | S8 | Data | Match conditions and record source, dates and elapsed use. |
| F06 | Instructions | S8 | Theme | Use reviewed steps and cautions. Allow reading without sound. |
| F07 | Short demonstration | S0 / S8 | Theme | Use authorised captioned video. A poster is optional. Play on request. |
| F08 | In the box | S8 / near S1 | Data | List shipped components and counts. Flag props sold separately. |
| F09 | Specification table | S8 / C09 | Data | Align attributes and units. Mark missing values as unknown. |
| F10 | Common questions | S8 / late home | Theme | Use current policy answers. Repeat purchase restrictions before submission. |
| G01 | Add to cart | S5 / H1 | Theme | Submit the selected variant and quantity once. Confirm from the response. |
| G02 | Accelerated checkout | After S5 / bag | Theme | Use available payment controls with complete choices. Keep the main action clear. |
| G03 | Sticky purchase | Mobile S5 mirror | Theme | Share the form and yield to the original button, keyboard and footer. |
| G04 | Delivery estimate | S6 | Data | Use the stated delivery window or link the policy. A calculated arrival date needs a carrier quote. |
| G05 | Service and returns | S6 / H7 | Theme | Use stated returns and delivery terms on product pages and in services. Show up to four service facts. |
| G06 | Shipping progress | Before bag total | Theme | Set free_shipping from the stated amount. Compare the current total in shop currency in both carts. |
| G07 | Complementary items | S9 / below cart lines | Data | Show one or two compatible, available extras absent from the cart. Opt in. |
| G08 | Alternatives | S10 / sold out | Data | Explain the difference from an available substitute. Keep it out of the cart. |
| G09 | Optional service | Between bag lines and totals | Data | Offer gift wrap or protection with price and terms. Require opt-in and allow removal. |
| G10 | Discount breakdown | Bag summary | Theme | Show confirmed line and cart discounts once with currency and total. |
| H01 | Recently viewed | After L5 / late home | Data | Use permitted history with a clear action to erase it. |
| H02 | Wishlist | Card / saved list | Data | Persist item IDs with permission. Retain sold-out choices. |
| H03 | Back in stock | Beside sold-out S4 | Data | Collect separate consent for a specific variant and notification channel. |
| H04 | Price alert | Saved list | Data | Bind consent to a real price change. Limit frequency and allow cancellation. |
| H05 | Replenishment reminder | Account / after purchase | Outside | A reminder service uses purchase date, expected use and permission. No charge. |
| H06 | Points estimate | Between bag lines and totals | Data | Read member rules and eligible amount. Label estimates clearly. |
| H07 | Post-purchase pairing | Thank you / order status | Outside | An extension offers a separate choice without silently changing the order. |
| H08 | Buy again | Account orders | Outside | Resolve historical variants against current prices and stock before confirmation. |
| H09 | Referral reward | Confirmation / account | Outside | A referral service checks terms and eligibility. Sharing is voluntary. |
| H10 | Review invitation | After fulfilment | Outside | A review or mail service uses delivery events and consent. Invite any rating. |

### Review before enabling

Test valid, missing, contradictory, expired and long data. Change one option, remove a qualifying item, switch currency and deny clipboard access. Check one instant before expiry and exactly at expiry. Turn JavaScript off and leave terms readable. Verify the product page, card, drawer and cart agree. Keep fixture claims out of shipped defaults. Record which outcomes still require a merchant, app or authorised checkout test.
