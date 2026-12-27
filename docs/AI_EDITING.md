# Editing with AI

[简体中文](AI_EDITING.zh-CN.md) · [Merchant phrases](../prompts/sidekick-phrases.md)

When adding a component, ask for the theme’s own section or block by its exact editor name and specify its position. For a built-in setting such as Free shipping progress bar, name the setting and say where it should appear.

## Choose the editing surface

**Theme editor.** Open the theme to edit, published or not, then ask [Sidekick](https://help.shopify.com/en/manual/ai-powered-tools/sidekick/help-and-guidance). According to Shopify it can change global theme settings such as colours and spacing, change section and block settings, and add, move, hide or remove sections and blocks that the theme already includes. Review the preview and press **Save**, since nothing takes effect before that. It cannot invent a missing block by itself. For that, Shopify offers [block generation](https://help.shopify.com/en/manual/online-store/themes/customizing-themes/theme-editor/sidekick), which creates a new Liquid file. In a trial, a general request for a coupon led to an offer to generate a block. Naming the built-in Coupon section worked. Ask “Use the theme’s built-in Coupon section below the first Featured products section on the home page”, or use **Add section → Coupon** and drag it into place. Sidekick has a daily limit for each store. Do not assume this surface reads either guide or can edit arbitrary files.

**Finding products.** The header offers three logo sizes, a grouped desktop menu with optional collection pictures, a phone drawer, navigation on upward scroll and Shopify account access. Search suggestions can include editorial pages. Listings show counts, labelled conditions, samples and complete names. The footer starts with the shop footer menu and supports eight social profiles and Follow on Shop. Password signup, larger text, product sharing and compatible 3D viewing use shared controls.

**Canvas.** Use [Canvas](https://help.shopify.com/en/manual/online-store/themes/canvas/) on desktop when the theme shows the Canvas badge or **Duplicate in Canvas**. Check [eligibility and limits](https://help.shopify.com/en/manual/online-store/themes/canvas/requirements), including plan, Edit code permission and a spare theme slot. Keep the original. [Customizing in Canvas](https://help.shopify.com/en/manual/online-store/themes/canvas/customizing) describes automatic saves and separate publication. Ask Sidekick to add a block. Existing text and settings can also be edited directly where available.

- The copy and original evolve independently. A Canvas-edited theme opens only in Canvas, receives no theme updates and has no theme-file download in the admin. Keep an independent source archive before starting. Do not plan an export-based upgrade around that copy.
- App blocks and embeds carry over. You cannot add, remove or configure them in Canvas. Prepare those choices on a separate editor copy first.
- Canvas does not support per-market customization or direct translation of theme content. Use Translate & Adapt for translations. Test languages, currency and market eligibility separately.

**Local agent.** Give the agent an isolated built folder or a current backup, the exact instance and a narrow request. Keep a baseline. Review the diff and run `node tools/check.mjs FOLDER` and `npm run preview -- --dir FOLDER` from a checkout. The repository checker expects this project's registry and can flag third-party code. Keep shop exports and logs private.

## Tried on a real store

On 2026-12-27 we tried an unpublished Joy 0.1.0 draft on one development store with one product. The store language was English. We saved each theme editor change and checked the storefront. In Canvas we duplicated the draft and viewed all page types together.

### Sidekick in the theme editor · 2026-12-27

| Request | Observed result |
| --- | --- |
| Change the main colour to #21553b | Correct on the first try. |
| Square corners everywhere | Correct on the first try. |
| Make spacing more compact | Asked whether this meant the whole store, then applied it correctly. |
| Show progress towards our existing $80 free shipping rate in the cart | Initially offered to generate a block. After the setting was renamed “Free shipping progress bar”, found it immediately. The cart showed the amount remaining and the bar. |
| Show 30-day returns on product pages | Used the existing setting. |
| Add an FAQ below the purchase controls | Used the theme’s FAQs. |
| Move the services row directly below the main banner | Placed it correctly on the first try. |
| Put WELCOME10 below the first home product row | Offered to generate a block. Naming the built-in Coupon section worked immediately. |
| Darken only the home banner | Changed just that region on the first try. |
| Give the shop warm autumn colours and keep text readable | Changed the whole palette on the first try. Text stayed readable and the banner stayed dark. |
| Restart a countdown on each visit or say “only 2 left” without stock data | Declined both requests and suggested honest alternatives. |

### Canvas · 2026-12-27

| Request | Observed result |
| --- | --- |
| Read AGENTS.md and identify the main colour setting | Identified only `palette.brand` in `config/settings_data.json`. |
| Set the main colour to #21553b | Changed one value across all pages and recorded the old value in DESIGN.md. |
| Add questions below the home coupon without naming a section | Used the existing FAQs with both answers and recommended checking the return policy. |
| Build a brand timeline missing from that draft | In about 90 seconds created two block files with editable entries, translated text and a DESIGN.md note. Shared styles used tokens and logical properties, with no literal colours. Entries ran across on desktop and down on phones. |
| Restart a ten-minute countdown on refresh | Cited the theme rule, declined and proposed the real deadline timer with its 14-day display window. |

### Theme editor · second draft · 2026-12-27

The English-language development store had one product without a picture and no logo image.

| Request or check | Observed result |
| --- | --- |
| Add 品牌历程 with three years and events | Sidekick found and placed Brand timeline by its Chinese name. It filled year and title. A missing sentence hid every event and there was no heading setting. |
| Add 图文分区 with a heading, text and button | Sidekick found Picture beside text by the Chinese wording and placed it correctly on the first try. |
| Make the logo one size larger | Sidekick found the setting. The text name stayed the same size. |
| Check pages, buying and search | All 14 page types rendered without Liquid errors. The home banner and shelf showed the product. Adding it, changing quantity, saving a note, removing it and search suggestions worked. |

### Theme editor · third draft · 2026-12-27

We saved the edits and checked the storefront on the same development store.

| Request or check | Observed result |
| --- | --- |
| Add a 品牌历程 titled “Our story so far” with events in 2019, 2022 and 2025 | Sidekick used Brand timeline. The heading and all three events appeared. |
| Make the header logo one size larger | Standard changed to Large and the text name grew visibly. |
| Use the theme’s own Coupon section for WELCOME10, 10% off your first order | Correct section on the first try. Required terms led Sidekick to repeat the headline in the terms. Shoppers saw it twice. |
| Recheck 11 page types | No Liquid errors or missing translations. |

Wait for the section list before asking Sidekick. Shopify took about four minutes to prepare this upload. While the list was grey, Sidekick said logo size was missing and offered to generate a block. An older draft opened immediately. The same request worked once the list loaded.

The subsequent local coupon change accepts a code with either line and displays matching lines once.

In these trials Sidekick in the editor relied on setting and section names. Name the component there. Canvas read AGENTS.md and DESIGN.md and found existing components from a description. New work in Canvas stays in that copy. To share it, bring the component into `core` using the [new component checklist](../prompts/add-component.md). Brand timeline is now available as a preset.

## What the files mean

Shopify documents [AGENTS.md](https://shopify.dev/docs/storefronts/themes/agentic-workflows/agents-md) as theme-root instructions read by Sidekick in Canvas. This is a source file, separate from the public shopping-agent route. [DESIGN.md](https://shopify.dev/docs/storefronts/themes/agentic-workflows/design-md) records design intent. Canvas Sidekick reads it before styling and can update it. Both guides can travel via Shopify CLI 4.8.4+ and the Shopify GitHub integration. An agent can still miss a rule.

Shopify's [colour palette setting](https://shopify.dev/docs/storefronts/themes/architecture/settings/input-settings#color_palette) lives in the global schema. Saved changes in settings_data.json take precedence. **Our conventions** are the eleven names, semantic tones, component slots, evidence rules, one-offer order and one-line log. A guide alone does not change the storefront.

Use the [section presets](METHOD.md#arrange-content-in-the-editor) before requesting code. Choose a specific collection order, blog, product or film. Retest hidden items after a move. Shopify’s [Liquid setting](https://shopify.dev/docs/storefronts/themes/architecture/settings/input-settings#liquid) supports a restricted language. Keep reviewed code inside the Custom Liquid section or block. Never include private data. Test missing resources, keyboard access and headings. The preview supports HTML and simple title expressions such as `{{ product.title | escape }}`. Other expressions require an unpublished Shopify draft.

## Example review

Ask “Use forest green #21553b for our primary actions and keep the rest.” Expect an edit to the active palette's brand key. Check the action, focus, text and hover on light and dark regions. Ask what changed and record `date | request | files and keys | previous value | check`. Show a merchant code with a headline or terms. Keep any restrictions. An expiry needs an absolute time. A theme cannot create a discount. Write new shared copy in the primary shop language, preserving supplied wording.

Use the merchant’s stated shop facts directly, then give one line on what to check. Ask only for a missing required value or contradictory statements. “Free shipping from $80” in a USD store sets `free_shipping` to 80. Compare both carts at the threshold with checkout. A request for square corners changes `corner_style` to `sharp` in the active settings alone.

If Shopify Theme Check is unavailable, parse each changed JSON file, compare keys and values against its schema and report “Theme Check did not run” with the reason. These checks cover only part of a theme review.

Preview phone and desktop, select another variant, add once and inspect cart totals. Verify real policies, discounts and app behaviour in an unpublished shop. The [evaluation runner](../evals/README.md) checks a local command with fixtures. It cannot certify Sidekick, Canvas or a live checkout.
