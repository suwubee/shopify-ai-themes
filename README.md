# Shopify AI Themes

[简体中文](README.zh-CN.md) · [Releases](https://github.com/suwubee/shopify-ai-themes/releases) · [Component status](docs/COMPONENT_STATUS.md) · [Editing with AI](docs/AI_EDITING.md)

Three Shopify Online Store 2.0 themes share one buying path and a vocabulary for changing it. A merchant can ask for a warmer shop, a new shelf or a real offer. The theme gives an editor or coding agent named settings, existing blocks and rules for what to show when evidence is missing.

In one English-language development store with one product, Sidekick added a titled Brand timeline, enlarged the text logo and used the built-in Coupon section when named. Canvas read the theme guides, reused FAQs and built a missing timeline. [See the real-store trials](docs/AI_EDITING.md#tried-on-a-real-store).

## Choose a storefront

**Joy** is for gift discovery. A buyable lead, occasion shortcuts, soft picture tiles and a second shelf of two large items give the page its rhythm. Choose a shortcuts menu to offer real budgets and occasions. Otherwise the pills link to available collections.

![Joy on a warm paper background with a pink lead, a lamp purchase action and six pastel product tiles](docs/images/joy.jpg)

**Market** is for comparing a large catalogue. Search sits above categories. Product pictures, prices and key specifications align across the row. The second shelf uses a small-picture list.

![Market with centred search, a category row, thumbnail shortcuts and a six-column comparison grid](docs/images/market.jpg)

**Trail** is for hiking and camping gear. Two short measurements sit above each price. The first six products form a comparison grid, followed by larger pictures in a scrolling shelf. Product pages open the specification table when measurements are available. Choose Pine, Canyon or Night hike.

![Trail in Pine with a tent at sunset, category shortcuts and six gear cards showing capacity or performance and weight](docs/images/trail.jpg)

**Campaign page** combines a ticket, products, steps, a comparison, customer voices, FAQs and signup. The [marketing contract](docs/MARKETING.md) lists what merchants need to supply.

![Joy campaign page showing a complete offer, product comparison, FAQs and signup](docs/images/campaign.jpg)

**One sentence** — “Change the main colour to forest green #21553b and keep everything else.” Compare Market’s original blue, forest green and a second edit to berry. We used the local recolour tool to change only `palette.brand` for these previews. Notice how the mug keeps its colour.

![The same product page with blue, forest green and berry controls](docs/images/brand.jpg)

Screenshots use the fictional showroom, trail and marketing fixtures. Demo inventory, ratings, illustrations and menus stay in the preview. Each theme includes three palette presets. Core can also be built as a neutral starting point.

## For merchants

1. Download a theme ZIP from [Releases](https://github.com/suwubee/shopify-ai-themes/releases): **joy-0.1.0.zip**, **market-0.1.0.zip** or **trail-0.1.0.zip**. Version 0.1.0 is a preview. Read [what has not been tested](docs/releases/v0.1.0.md#not-tested-yet) first. GitHub’s source archive contains the entire project.
2. In Shopify admin open **Online Store → Themes → Import theme → Upload zip file**. Keep your current theme. Preview the uploaded draft, choose menus and images and enter only applicable commerce facts.
3. Try “Use forest green for primary actions and keep the rest of my colours.” Ask Sidekick in a supported editing surface or change the Brand setting in the palette. The [editing guide](docs/AI_EDITING.md) explains classic editor and Canvas differences. Review changes before publishing.
4. Test a real variant, a sold-out item, shipping, language, cart and checkout handoff on a phone. An offer shown in the theme still needs an active discount in Shopify.

[59 phrases](prompts/sidekick-phrases.md) · [Recolour](prompts/recolor.md) · [Seasonal changes](prompts/season.md) · [Add a component](prompts/add-component.md)

## Find a page template

See the [storefront coverage table](docs/STOREFRONT_COVERAGE.md) for the 13 standard pages shared with Dawn and Horizon and eight alternate views. Try `?view=faq` and `?view=about` on an existing page in a draft preview. Enter verified answers and milestones in the editor. In the collection directory, choose **Collection order** to control the order across pages. Use article tags for native blog topic archives.

## Build a shopping guide

Start with a page, a collection or an article the shop already has. Each storefront includes the same three [alternate templates](https://shopify.dev/docs/storefronts/themes/architecture/templates/alternate-templates).

| Template | In the theme editor | Test in a draft preview |
| --- | --- | --- |
| `page.guide` | Pick and reorder up to six collection tiles. Choose a blog for the latest stories. | `/pages/<handle>?view=guide` |
| `collection.guide` | Keep the title and put the description on page one above the native product filters. A skip link moves focus to the results. | `/collections/<handle>?view=guide` |
| `article.shop` | Choose a collection for the four product cards. An article's `custom.featured_collection` metafield of type `collection_reference` takes priority. Without either source the shelf stays empty. | `/blogs/<blog>/<post>?view=shop` |

In **Collection links**, choose a menu or order collections directly. A populated menu takes precedence. Enable wrapping to show every link on a phone. Add the guide page, directory or blog separately. Product pages use up to six of the product's own collections by default. Choose the blog for the home page article row to enable it.

Open the unpublished theme preview first, then use a real handle in the same browser session. These examples only select the view for that request. Links to other resources continue to use their assigned templates. A collection chosen in the article template applies to every article using that template. For mixed topics, leave it blank and set the reference on each article. Check each destination in the draft before assigning any templates in Shopify.

## How it fits together

```text
Shared Liquid, settings and native forms     Component registry + schemas
                 │                                      │
      Joy, Market or Trail layout            Maps + editing instructions
                 └─────────────── build ────────────────┘
                                   │
                     Theme folder + upload ZIP
                                   │
                   Merchant settings and page order
```

| Merchant request | What to locate in a typical theme | Here |
| --- | --- | --- |
| Change the primary colour | The relevant schemes, overrides and button styles | One active palette brand key, with contrast derived for eleven tones |
| Add an offer | Eligible sections, app or custom code | Coupon with a code and either a headline or terms. A real deadline is optional |
| Change the first screen | Theme-specific templates and assets | Hero, shortcuts, shelf composition and their instance order |
| Preserve edits on upgrade | Differences from the installed version | Three-way merge into a fresh draft, with a conflict report |

Themes vary. Many already provide schemes and blocks. The difference here is the published [map by slot](docs/COMPONENT_MAP.md), [machine-readable catalogue](docs/component-map.json) and repeatable checks.

**Finding products.** The header offers three logo sizes, a grouped desktop menu with optional collection pictures, a phone drawer, navigation on upward scroll and Shopify account access. Search suggestions can include editorial pages. Listings show counts, labelled conditions, samples and complete names. The footer starts with the shop footer menu and supports eight social profiles and Follow on Shop. Password signup, larger text, product sharing and compatible 3D viewing use shared controls.

**Page layouts** include Picture beside text, Equal columns, Rich text, Collection tiles, Latest articles, manual Promotional slides, Video demonstration, Featured product and Custom Liquid. Add only the sections you need. Shared controls change spacing, width and alignment locally.

**Buying** supports a drawer or cart page, Shopify express buttons and payment terms where eligible, variant limits, purchase frequencies, gift recipients and issued gift cards. Turn on vendor and SKU details if useful. Set a personalisation label for products marked `custom.requires_customization`. See [purchase data and checks](docs/MARKETING.md).

**Marketing** includes coupons, real deadlines, promises, FAQs, brand timelines, step cards, comparisons, before-and-after sliders, shoppable scenes, testimonials, signup, video, rankings, measurements, review summaries and optional browsing history. The [status ledger](docs/COMPONENT_STATUS.md) covers 80 needs, including 39 built, 15 shared and 26 requiring future work, apps or other surfaces. It also records 12 declined designs and alternatives. See [marketing data](docs/MARKETING.md) before connecting claims.

## For theme makers

Use Node 22 or later and Git.

```sh
npm ci
npx --no-install playwright-core install chromium
npm run check
npm test
npm run build -- joy
npm run preview -- --dir dist/joy --fixture showroom
```

Open the printed local URL. Build Market with `npm run build -- market` or core with `npm run build`. For the outdoor preview, run `npm run build -- trail` followed by `npm run preview -- --dir dist/trail --fixture trail`. Output lives under dist. Start a sibling with `node tools/new-theme.mjs studio --from joy` and `npm run build -- studio`. See [architecture](ARCHITECTURE.md), [method](docs/METHOD.md), [lessons](docs/LESSONS.md), [theme recipe](prompts/new-theme.md) and [release and upgrade steps](docs/RELEASE.md).

**The third theme was built by an agent from the prompt in this repository.** Starting from `818c49f`, a fresh agent used the [new-theme prompt](prompts/new-theme.md) and project documents. In about 25 minutes it produced four theme files, including 3.4 KB of CSS, with no changes to core. It had to edit test lists and expected counts. Integration added automatic discovery, support for several measurements, layout refinements and the outdoor preview.

## For agents

Read [repository instructions](AGENTS.md) when developing. In a built theme read its own AGENTS.md and DESIGN.md. Find an existing block first. Preserve merchant copy, eligibility, app blocks and native purchase forms. [Run local evaluations](evals/README.md) to test an editing command against English and Chinese requests.

### Local editing trials

Each request ran once with a fresh agent in a built theme folder. The first trial used all 14 cases available then. The two follow-ups used selected requests, including sharp corners, stated shipping terms and returns. The last trial used all 15 cases at that commit. These single runs do not estimate a general pass rate or test Sidekick.

| Date | Agent | Commit | Theme | Passed / total |
| --- | --- | --- | --- | --- |
| 2026-12-26 | Codex, medium effort | `67cde22` | Joy | 12 / 14 |
| 2026-12-26 | Codex, medium effort | `43480fe` | Joy, selection | 2 / 2 |
| 2026-12-26 | Codex, medium effort | `43480fe` | Market, selection | 6 / 6 |
| 2026-12-26 | Codex, medium effort | `addccc1` | Joy | 15 / 15 |

## Verification and licence

Automated tests use LiquidJS and Chromium. Live shops, preset switching in the admin, third-party apps, international pricing, payments and checkout remain untested on Shopify. Other browsers need manual review. This independent project makes no Theme Store certification claim.

[Changelog](CHANGELOG.md) · [MIT](LICENSE) · [Third-party notices](NOTICE) · [Contributing](CONTRIBUTING.md)
