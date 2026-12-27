# Editing with AI

[简体中文](AI_EDITING.zh-CN.md) · [Merchant phrases](../prompts/sidekick-phrases.md)

## Choose the editing surface

**Theme editor.** Open the theme to edit, published or not, then ask [Sidekick](https://help.shopify.com/en/manual/ai-powered-tools/sidekick/help-and-guidance). According to Shopify it can change global theme settings such as colours and spacing, change section and block settings, and add, move, hide or remove sections and blocks that the theme already includes. Review the preview and press **Save**, since nothing takes effect before that. It cannot invent a missing block by itself. For that, Shopify offers [block generation](https://help.shopify.com/en/manual/online-store/themes/customizing-themes/theme-editor/sidekick), which creates a new Liquid file. Generating a block here can duplicate a capability, so ask for the existing component by its name first. For a coupon, ask “Add the Coupon section below the first shelf”, or use **Add section → Coupon** and drag it into place. Sidekick has a daily limit for each store. Do not assume this surface reads either guide or can edit arbitrary files.

**Development store trial, 2026-12-27.** In an unpublished Joy 0.1.0 draft, Sidekick changed the main colour, corners and returns and placed the existing FAQs block below the buy buttons. It declined two requests for invented urgency. Shipping progress needed a second message and card spacing needed clarification. For shared values, say “in the theme settings” and name the scope. Try “Set Storewide spacing to Compact” or “Set Free shipping progress bar to 80” for an existing storewide rate of 80 in shop currency. [See the observed results](../prompts/sidekick-phrases.md#tried-with-the-real-sidekick). This trial did not cover Canvas, live shops, payments or third-party apps.

**Finding products.** The header offers three logo sizes, a grouped desktop menu with optional collection pictures, a phone drawer, navigation on upward scroll and Shopify account access. Search suggestions can include editorial pages. Listings show counts, labelled conditions, samples and complete names. The footer starts with the shop footer menu and supports eight social profiles and Follow on Shop. Password signup, larger text, product sharing and compatible 3D viewing use shared controls.

**Canvas.** Use [Canvas](https://help.shopify.com/en/manual/online-store/themes/canvas/) on desktop when the theme shows the Canvas badge or **Duplicate in Canvas**. Check [eligibility and limits](https://help.shopify.com/en/manual/online-store/themes/canvas/requirements), including plan, Edit code permission and a spare theme slot. Keep the original. [Customizing in Canvas](https://help.shopify.com/en/manual/online-store/themes/canvas/customizing) describes automatic saves and separate publication. Ask Sidekick to add a block. Existing text and settings can also be edited directly where available.

- The copy and original evolve independently. A Canvas-edited theme opens only in Canvas, receives no theme updates and has no theme-file download in the admin. Keep an independent source archive before starting. Do not plan an export-based upgrade around that copy.
- App blocks and embeds carry over. You cannot add, remove or configure them in Canvas. Prepare those choices on a separate editor copy first.
- Canvas does not support per-market customization or direct translation of theme content. Use Translate & Adapt for translations. Test languages, currency and market eligibility separately.

**Local agent.** Give the agent an isolated built folder or a current backup, the exact instance and a narrow request. Keep a baseline. Review the diff and run `node tools/check.mjs FOLDER` and `npm run preview -- --dir FOLDER` from a checkout. The repository checker expects this project's registry and can flag third-party code. Keep shop exports and logs private.

## What the files mean

Shopify documents [AGENTS.md](https://shopify.dev/docs/storefronts/themes/agentic-workflows/agents-md) as theme-root instructions read by Sidekick in Canvas. This is a source file, separate from the public shopping-agent route. [DESIGN.md](https://shopify.dev/docs/storefronts/themes/agentic-workflows/design-md) records design intent. Canvas Sidekick reads it before styling and can update it. Both guides can travel via Shopify CLI 4.8.4+ and the Shopify GitHub integration. An agent can still miss a rule.

Shopify's [colour palette setting](https://shopify.dev/docs/storefronts/themes/architecture/settings/input-settings#color_palette) lives in the global schema. Saved changes in settings_data.json take precedence. **Our conventions** are the eleven names, semantic tones, component slots, evidence rules, one-offer order and one-line log. A guide alone does not change the storefront.

Use the [section presets](METHOD.md#arrange-content-in-the-editor) before requesting code. Choose a specific collection order, blog, product or film. Retest hidden items after a move. Shopify’s [Liquid setting](https://shopify.dev/docs/storefronts/themes/architecture/settings/input-settings#liquid) supports a restricted language. Keep reviewed code inside the Custom Liquid section or block. Never include private data. Test missing resources, keyboard access and headings. The preview supports HTML and simple title expressions such as `{{ product.title | escape }}`. Other expressions require an unpublished Shopify draft.

## Example review

Ask “Use forest green #21553b for our primary actions and keep the rest.” Expect an edit to the active palette's brand key. Check the action, focus, text and hover on light and dark regions. Ask what changed and record `date | request | files and keys | previous value | check`. For author-supplied promotions, show the real terms. An expiry needs an absolute time. A theme cannot create a discount. Write new shared copy in the primary shop language, preserving supplied wording.

Use the merchant’s stated shop facts directly, then give one line on what to check. Ask only for a missing required value or contradictory statements. “Free shipping from $80” in a USD store sets `free_shipping` to 80. Compare both carts at the threshold with checkout. A request for square corners changes `corner_style` to `sharp` in the active settings alone.

If Shopify Theme Check is unavailable, parse each changed JSON file, compare keys and values against its schema and report “Theme Check did not run” with the reason. These checks cover only part of a theme review.

Preview phone and desktop, select another variant, add once and inspect cart totals. Verify real policies, discounts and app behaviour in an unpublished shop. The [evaluation runner](../evals/README.md) checks a local command with fixtures. It cannot certify Sidekick, Canvas or a live checkout.
